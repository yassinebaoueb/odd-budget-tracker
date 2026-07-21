# -*- coding: utf-8 -*-
"""
ODD Budget Tracker — Budget File Cleaning Pipeline

Main entry point for cleaning uploaded budget files (expenses CSV or revenue XLSX).
Runs the full 6-stage pipeline and outputs clean JSON to stdout.

Usage:
    python scripts/clean_budget.py <file_path> [--type expense|revenue]

Stages:
    1. Detect file format (encoding, delimiter, decimal, budget type)
    2. Parse raw data (CSV or XLSX)
    3. Map columns to unified schema
    4. Clean & normalize data
    5. Validate rows
    6. Output clean JSON
"""

import sys
import os
import io
import json
import argparse
import unicodedata
from pathlib import Path

# Force UTF-8 stdout on Windows (avoid charmap encoding errors with Arabic text)
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")

import pandas as pd
import numpy as np


# ============================================================
# CONSTANTS
# ============================================================

# Column mapping: unified name → (expense column names, revenue column names)
COLUMN_MAP = {
    "municipality_code":    (["Code_Municipalite_INS"], ["Code_Municipalite_INS"]),
    "municipality_name_ar": (["Nom_Municipalite_Ar"],   ["Nom_Municipalite_Ar"]),
    "governorate_code":     (["Code_Gouvernorat"],      ["Code_Gouvernorat"]),
    "governorate_name_ar":  (["Nom_Gouvernorat_Ar"],    ["Nom_Gouvernorat_Ar"]),
    "year":                 (["annee_depense"],          ["annee_recette"]),
    "budget_code":          (["idarticledep"],           ["idarticlerec"]),
    "budget_title":         (["lib_article_dep_ar"],     ["lib_article_rec_ar"]),
    "amount_planned":       (["depenses_prevision"],     ["recettes_previsions"]),
    "amount_realized":      (["depenses_realisation"],   ["recettes_realisations"]),
}

# Required columns that MUST be present after mapping
REQUIRED_COLUMNS = [
    "municipality_code", "municipality_name_ar",
    "governorate_code", "governorate_name_ar",
    "year", "budget_code", "budget_title",
    "amount_planned", "amount_realized",
]

# Validation thresholds
YEAR_MIN = 2000
YEAR_MAX = 2035
AMOUNT_WARNING_THRESHOLD = 50_000_000  # 50M TND


# ============================================================
# STAGE 1: FILE DETECTION
# ============================================================

def detect_file_profile(file_path: str) -> dict:
    """Detect file format, encoding, delimiter, decimal separator, and budget type."""
    path = Path(file_path)
    profile = {
        "format": None,
        "encoding": "utf-8",
        "delimiter": ",",
        "decimal_separator": ".",
        "budget_type": None,
        "header_row_index": 0,
        "file_name": path.name,
        "file_size_bytes": path.stat().st_size,
    }

    # Extension detection
    ext = path.suffix.lower()
    if ext == ".csv":
        profile["format"] = "csv"
    elif ext in (".xlsx", ".xls"):
        profile["format"] = "xlsx"
    else:
        raise ValueError(f"Unsupported file extension: {ext}. Expected .csv, .xlsx, or .xls")

    # For CSV: detect encoding, delimiter, decimal
    if profile["format"] == "csv":
        with open(file_path, "rb") as f:
            raw = f.read(4096)

        # BOM detection
        if raw[:3] == b"\xef\xbb\xbf":
            profile["encoding"] = "utf-8-sig"
        else:
            profile["encoding"] = "utf-8"

        # Decode first chunk to analyze
        try:
            text = raw.decode(profile["encoding"])
        except UnicodeDecodeError:
            profile["encoding"] = "latin-1"
            text = raw.decode("latin-1")

        first_line = text.split("\n")[0]

        # Delimiter detection: count ; vs , vs \t
        semicolons = first_line.count(";")
        commas = first_line.count(",")
        tabs = first_line.count("\t")
        if semicolons > commas and semicolons > tabs:
            profile["delimiter"] = ";"
        elif tabs > commas:
            profile["delimiter"] = "\t"
        else:
            profile["delimiter"] = ","

        # Decimal separator detection (check data rows, not header)
        lines = text.split("\n")
        if len(lines) > 1:
            data_line = lines[1]
            fields = data_line.split(profile["delimiter"])
            # Check last 2 fields (amount columns) for comma-decimals
            for field in fields[-2:]:
                field = field.strip()
                if field and "," in field and not ";" in field:
                    # Pattern like "81440,424" → French decimal
                    import re
                    if re.match(r"^\d+,\d+$", field):
                        profile["decimal_separator"] = ","
                        break

    # For XLSX: detect header row
    if profile["format"] == "xlsx":
        # Read first 5 rows to find headers
        df_probe = pd.read_excel(file_path, sheet_name=0, header=None, nrows=5)
        for i, row in df_probe.iterrows():
            row_values = [str(v).strip() for v in row.values if pd.notna(v)]
            # Check if this row contains known header names
            if any("Code_Municipalite" in v or "Municipalite" in v for v in row_values):
                profile["header_row_index"] = i
                break

    # Budget type detection from column names
    if profile["format"] == "csv":
        header_text = text.split("\n")[0].lower()
    else:
        df_header = pd.read_excel(file_path, sheet_name=0, header=profile["header_row_index"], nrows=0)
        header_text = " ".join(df_header.columns).lower()

    if "depense" in header_text or "dep" in header_text:
        profile["budget_type"] = "expense"
    elif "recette" in header_text or "rec" in header_text:
        profile["budget_type"] = "revenue"

    return profile


# ============================================================
# STAGE 2: PARSE RAW DATA
# ============================================================

def parse_file(file_path: str, profile: dict) -> pd.DataFrame:
    """Parse raw file into a pandas DataFrame."""
    if profile["format"] == "csv":
        df = pd.read_csv(
            file_path,
            sep=profile["delimiter"],
            encoding=profile["encoding"],
            decimal=profile["decimal_separator"],
            dtype=str,  # Read everything as string first for safe cleaning
        )
    elif profile["format"] == "xlsx":
        df = pd.read_excel(
            file_path,
            sheet_name=0,
            header=profile["header_row_index"],
            dtype=str,  # Read everything as string first
        )
    else:
        raise ValueError(f"Unsupported format: {profile['format']}")

    # Strip whitespace from column names
    df.columns = df.columns.str.strip()

    # Remove completely empty rows
    df = df.dropna(how="all")

    profile["total_raw_rows"] = len(df)
    profile["total_raw_columns"] = len(df.columns)
    profile["raw_columns"] = list(df.columns)

    return df


# ============================================================
# STAGE 3: COLUMN MAPPING
# ============================================================

def map_columns(df: pd.DataFrame, budget_type: str) -> tuple[pd.DataFrame, list]:
    """Map file-specific column names to unified schema.

    Returns:
        (mapped_df, unmapped_columns)
    """
    type_idx = 0 if budget_type == "expense" else 1
    rename_map = {}
    mapped_cols = set()
    unmapped = []

    for unified_name, (expense_variants, revenue_variants) in COLUMN_MAP.items():
        variants = expense_variants if type_idx == 0 else revenue_variants
        found = False
        for variant in variants:
            # Case-insensitive match
            for col in df.columns:
                if col.strip().lower() == variant.lower():
                    rename_map[col] = unified_name
                    mapped_cols.add(col)
                    found = True
                    break
            if found:
                break
        if not found:
            # Try fuzzy match (contains)
            for col in df.columns:
                col_lower = col.strip().lower()
                for variant in variants:
                    if variant.lower() in col_lower or col_lower in variant.lower():
                        rename_map[col] = unified_name
                        mapped_cols.add(col)
                        found = True
                        break
                if found:
                    break

    # Track unmapped columns
    for col in df.columns:
        if col not in mapped_cols:
            unmapped.append(col)

    # Check required columns
    mapped_unified = set(rename_map.values())
    missing = [c for c in REQUIRED_COLUMNS if c not in mapped_unified]
    if missing:
        raise ValueError(
            f"Missing required columns after mapping: {missing}\n"
            f"Available columns: {list(df.columns)}\n"
            f"Mapped so far: {rename_map}"
        )

    # Apply renaming and keep only mapped columns
    df_mapped = df.rename(columns=rename_map)
    df_mapped = df_mapped[list(rename_map.values())]

    # Add line_type column
    df_mapped["line_type"] = budget_type

    return df_mapped, unmapped


# ============================================================
# STAGE 4: DATA CLEANING
# ============================================================

def normalize_arabic(text: str) -> str:
    """Normalize Arabic text: NFC normalization + strip whitespace."""
    if pd.isna(text) or text is None:
        return ""
    text = str(text).strip()
    text = unicodedata.normalize("NFC", text)
    return text


def parse_amount(value, decimal_sep: str = ".") -> float:
    """Parse a numeric value, handling French comma-decimal format."""
    if pd.isna(value) or value is None or str(value).strip() == "":
        return 0.0
    s = str(value).strip()
    # Remove any spaces (thousand separators)
    s = s.replace(" ", "").replace("\u00a0", "")
    # Handle French comma-decimal if not already handled by pandas
    if decimal_sep == "," or "," in s:
        # If there's both . and , → . is thousand sep, , is decimal
        if "." in s and "," in s:
            s = s.replace(".", "").replace(",", ".")
        elif "," in s:
            s = s.replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return 0.0


def clean_data(df: pd.DataFrame, profile: dict) -> pd.DataFrame:
    """Clean and normalize all data."""
    df = df.copy()

    # 1. Trim whitespace on all text columns
    text_cols = ["municipality_name_ar", "governorate_name_ar", "budget_title"]
    for col in text_cols:
        if col in df.columns:
            df[col] = df[col].apply(normalize_arabic)

    # 2. Parse numeric codes as strings (remove decimals from float-parsed ints)
    code_cols = ["municipality_code", "governorate_code", "budget_code", "year"]
    for col in code_cols:
        if col in df.columns:
            def safe_code_to_str(v):
                if pd.isna(v) or str(v).strip() == "":
                    return ""
                s = str(v).strip()
                try:
                    return str(int(float(s)))
                except (ValueError, OverflowError):
                    # Non-numeric value (e.g. Arabic text from misaligned header)
                    return s
            df[col] = df[col].apply(safe_code_to_str)

    # 3. Parse amounts
    decimal_sep = profile.get("decimal_separator", ".")
    for col in ["amount_planned", "amount_realized"]:
        if col in df.columns:
            df[col] = df[col].apply(lambda v: parse_amount(v, decimal_sep))
            # Round to 3 decimal places (TND millimes)
            df[col] = df[col].round(3)

    # 4. Parse year as integer
    df["year"] = df["year"].astype(int)

    return df


# ============================================================
# STAGE 5: VALIDATION
# ============================================================

def validate_rows(df: pd.DataFrame) -> tuple[pd.DataFrame, list, list]:
    """Validate each row. Returns (valid_df, errors, warnings)."""
    errors = []
    warnings = []
    valid_mask = pd.Series([True] * len(df), index=df.index)

    for idx, row in df.iterrows():
        row_num = idx + 1  # 1-indexed for user display

        # --- ERRORS (blocking) ---

        # Year range check
        try:
            year = int(row["year"])
            if year < YEAR_MIN or year > YEAR_MAX:
                errors.append({"row": row_num, "field": "year", "value": year,
                               "message": f"Year {year} outside valid range [{YEAR_MIN}-{YEAR_MAX}]"})
                valid_mask[idx] = False
        except (ValueError, TypeError):
            errors.append({"row": row_num, "field": "year", "value": str(row["year"]),
                           "message": "Invalid year value"})
            valid_mask[idx] = False

        # Municipality code format (4 digits)
        mun_code = str(row["municipality_code"])
        if not mun_code.isdigit() or len(mun_code) != 4:
            errors.append({"row": row_num, "field": "municipality_code", "value": mun_code,
                           "message": f"Municipality code must be 4 digits, got '{mun_code}'"})
            valid_mask[idx] = False

        # Governorate code format (2 digits)
        gov_code = str(row["governorate_code"])
        if not gov_code.isdigit() or len(gov_code) != 2:
            errors.append({"row": row_num, "field": "governorate_code", "value": gov_code,
                           "message": f"Governorate code must be 2 digits, got '{gov_code}'"})
            valid_mask[idx] = False

        # Budget code format (4-5 digits)
        bud_code = str(row["budget_code"])
        if not bud_code.isdigit() or len(bud_code) not in (4, 5):
            errors.append({"row": row_num, "field": "budget_code", "value": bud_code,
                           "message": f"Budget code must be 4-5 digits, got '{bud_code}'"})
            valid_mask[idx] = False

        # Amount non-negative
        for amt_col in ["amount_planned", "amount_realized"]:
            amt = row[amt_col]
            if pd.notna(amt) and float(amt) < 0:
                errors.append({"row": row_num, "field": amt_col, "value": float(amt),
                               "message": f"Amount cannot be negative: {amt}"})
                valid_mask[idx] = False

        # --- WARNINGS (non-blocking) ---

        # Large amounts
        for amt_col in ["amount_planned", "amount_realized"]:
            amt = row[amt_col]
            if pd.notna(amt) and float(amt) > AMOUNT_WARNING_THRESHOLD:
                warnings.append({"row": row_num, "field": amt_col, "value": float(amt),
                                 "message": f"Amount exceeds {AMOUNT_WARNING_THRESHOLD:,.0f} TND"})

        # Zero amounts
        if float(row["amount_planned"]) == 0 and float(row["amount_realized"]) == 0:
            warnings.append({"row": row_num, "field": "amounts", "value": "0/0",
                             "message": "Both planned and realized amounts are zero"})

    # Check for duplicate rows (same municipality + year + budget_code)
    dup_cols = ["municipality_code", "year", "budget_code"]
    duplicates = df[df.duplicated(subset=dup_cols, keep=False)]
    if len(duplicates) > 0:
        dup_groups = duplicates.groupby(dup_cols).size()
        for (mun, year, code), count in dup_groups.items():
            if count > 1:
                warnings.append({
                    "row": "multiple", "field": "duplicate",
                    "value": f"mun={mun}, year={year}, code={code}",
                    "message": f"Duplicate entry found ({count} times)"
                })

    valid_df = df[valid_mask].copy()
    return valid_df, errors, warnings


# ============================================================
# STAGE 6: OUTPUT
# ============================================================

def build_output(valid_df: pd.DataFrame, profile: dict, errors: list, warnings: list) -> dict:
    """Build the final JSON output."""
    # Convert DataFrame to list of dicts
    rows = []
    for idx, row in valid_df.iterrows():
        rows.append({
            "row_number": int(idx) + 1,
            "municipality_code": str(row["municipality_code"]),
            "municipality_name_ar": str(row["municipality_name_ar"]),
            "governorate_code": str(row["governorate_code"]),
            "governorate_name_ar": str(row["governorate_name_ar"]),
            "year": int(row["year"]),
            "budget_code": str(row["budget_code"]),
            "budget_title": str(row["budget_title"]),
            "line_type": str(row["line_type"]),
            "amount_planned": round(float(row["amount_planned"]), 3),
            "amount_realized": round(float(row["amount_realized"]), 3),
        })

    # Compute stats
    municipalities = valid_df["municipality_code"].nunique()
    governorates = valid_df["governorate_code"].nunique()
    years = sorted(valid_df["year"].unique().tolist())
    budget_codes = valid_df["budget_code"].nunique()
    total_planned = round(float(valid_df["amount_planned"].sum()), 3)
    total_realized = round(float(valid_df["amount_realized"].sum()), 3)

    return {
        "status": "success" if len(errors) == 0 else "error",
        "file_profile": profile,
        "validation": {
            "total_raw_rows": profile.get("total_raw_rows", 0),
            "valid_rows": len(valid_df),
            "error_rows": profile.get("total_raw_rows", 0) - len(valid_df),
            "errors": errors[:50],  # Limit to first 50 errors
            "total_errors": len(errors),
            "warnings": warnings[:50],  # Limit to first 50 warnings
            "total_warnings": len(warnings),
        },
        "stats": {
            "municipalities_found": municipalities,
            "governorates_found": governorates,
            "years": years,
            "unique_budget_codes": budget_codes,
            "total_amount_planned": total_planned,
            "total_amount_realized": total_realized,
        },
        "rows": rows,
    }


# ============================================================
# MAIN PIPELINE
# ============================================================

def run_pipeline(file_path: str, budget_type_override: str = None) -> dict:
    """Run the complete 6-stage cleaning pipeline."""

    # Stage 1: Detect
    log("Stage 1: Detecting file format...")
    profile = detect_file_profile(file_path)

    # Override budget type if specified
    if budget_type_override:
        profile["budget_type"] = budget_type_override

    if not profile["budget_type"]:
        raise ValueError(
            "Could not auto-detect budget type (expense/revenue). "
            "Please specify with --type expense or --type revenue"
        )

    log(f"  Format: {profile['format']}, Encoding: {profile['encoding']}, "
        f"Delimiter: '{profile['delimiter']}', Decimal: '{profile['decimal_separator']}', "
        f"Type: {profile['budget_type']}")

    # Stage 2: Parse
    log("Stage 2: Parsing raw data...")
    df = parse_file(file_path, profile)
    log(f"  Parsed {len(df)} rows × {len(df.columns)} columns")

    # Stage 3: Map columns
    log("Stage 3: Mapping columns to unified schema...")
    df_mapped, unmapped = map_columns(df, profile["budget_type"])
    if unmapped:
        log(f"  Dropped {len(unmapped)} unmapped columns: {unmapped}")
    log(f"  Mapped to {len(df_mapped.columns)} unified columns")

    # Stage 4: Clean
    log("Stage 4: Cleaning & normalizing data...")
    df_clean = clean_data(df_mapped, profile)
    log(f"  Cleaned {len(df_clean)} rows")

    # Stage 5: Validate
    log("Stage 5: Validating rows...")
    valid_df, errors, warnings = validate_rows(df_clean)
    log(f"  Valid: {len(valid_df)}, Errors: {len(errors)}, Warnings: {len(warnings)}")

    # Stage 6: Output
    log("Stage 6: Building output...")
    output = build_output(valid_df, profile, errors, warnings)
    log(f"  Output ready: {output['stats']['municipalities_found']} municipalities, "
        f"{len(output['rows'])} rows")

    return output


def log(msg: str):
    """Log to stderr (stdout is reserved for JSON output)."""
    print(msg, file=sys.stderr)


# ============================================================
# CLI ENTRY POINT
# ============================================================

def main():
    parser = argparse.ArgumentParser(
        description="ODD Budget Tracker — Budget file cleaning pipeline"
    )
    parser.add_argument(
        "file_path",
        help="Path to the budget file (.csv or .xlsx)"
    )
    parser.add_argument(
        "--type",
        choices=["expense", "revenue"],
        default=None,
        help="Budget type (auto-detected if not specified)"
    )
    parser.add_argument(
        "--pretty",
        action="store_true",
        help="Pretty-print JSON output"
    )
    parser.add_argument(
        "--stats-only",
        action="store_true",
        help="Output stats and validation only (no row data)"
    )

    args = parser.parse_args()

    # Validate file exists
    if not os.path.isfile(args.file_path):
        print(json.dumps({"status": "error", "message": f"File not found: {args.file_path}"}))
        sys.exit(1)

    try:
        result = run_pipeline(args.file_path, args.type)

        if args.stats_only:
            result.pop("rows", None)

        indent = 2 if args.pretty else None
        print(json.dumps(result, ensure_ascii=False, indent=indent))

    except Exception as e:
        error_output = {
            "status": "error",
            "message": str(e),
            "error_type": type(e).__name__,
        }
        print(json.dumps(error_output, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
