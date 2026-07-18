# -*- coding: utf-8 -*-
"""
ODD Budget Tracker — Cross-Validation of Expense & Revenue Files

Validates that both budget files (expenses + revenue) are consistent:
- Same municipalities present in both
- Same year coverage
- Same governorate structure
- Skips revenue-only municipalities (no expense counterpart)

Usage:
    python scripts/cross_validate.py <expenses_file> <revenue_file> [--pretty]

Output:
    JSON report to stdout with cross-validation results.
"""

import sys
import os
import json
import argparse

import pandas as pd

# Import the cleaning pipeline
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_budget import run_pipeline, log


def cross_validate(expense_path: str, revenue_path: str) -> dict:
    """Cross-validate expense and revenue files."""

    log("=" * 60)
    log("CROSS-VALIDATION: Expenses vs Revenue")
    log("=" * 60)

    # Run pipeline on both files
    log("\n--- Processing Expenses ---")
    expense_result = run_pipeline(expense_path, "expense")

    log("\n--- Processing Revenue ---")
    revenue_result = run_pipeline(revenue_path, "revenue")

    # Extract municipality sets
    exp_munis = {}
    for row in expense_result["rows"]:
        code = row["municipality_code"]
        if code not in exp_munis:
            exp_munis[code] = row["municipality_name_ar"]

    rev_munis = {}
    for row in revenue_result["rows"]:
        code = row["municipality_code"]
        if code not in rev_munis:
            rev_munis[code] = row["municipality_name_ar"]

    exp_codes = set(exp_munis.keys())
    rev_codes = set(rev_munis.keys())

    # Municipality analysis
    in_both = exp_codes & rev_codes
    expense_only = exp_codes - rev_codes
    revenue_only = rev_codes - exp_codes

    log(f"\n--- Municipality Cross-Check ---")
    log(f"  In both files: {len(in_both)}")
    log(f"  Expense-only:  {len(expense_only)}")
    log(f"  Revenue-only:  {len(revenue_only)} → will be SKIPPED")

    # Extract governorate sets
    exp_govs = {}
    for row in expense_result["rows"]:
        code = row["governorate_code"]
        if code not in exp_govs:
            exp_govs[code] = row["governorate_name_ar"]

    rev_govs = {}
    for row in revenue_result["rows"]:
        code = row["governorate_code"]
        if code not in rev_govs:
            rev_govs[code] = row["governorate_name_ar"]

    gov_match = set(exp_govs.keys()) == set(rev_govs.keys())

    # Check governorate name consistency
    gov_name_mismatches = []
    for code in set(exp_govs.keys()) & set(rev_govs.keys()):
        if exp_govs[code] != rev_govs[code]:
            gov_name_mismatches.append({
                "code": code,
                "expense_name": exp_govs[code],
                "revenue_name": rev_govs[code],
            })

    # Year consistency
    exp_years = set(expense_result["stats"]["years"])
    rev_years = set(revenue_result["stats"]["years"])
    year_match = exp_years == rev_years

    # Filter revenue rows to exclude revenue-only municipalities
    revenue_filtered_rows = [
        row for row in revenue_result["rows"]
        if row["municipality_code"] in in_both
    ]
    revenue_skipped_rows = [
        row for row in revenue_result["rows"]
        if row["municipality_code"] in revenue_only
    ]

    log(f"\n--- Revenue Filtering ---")
    log(f"  Revenue rows kept:    {len(revenue_filtered_rows)}")
    log(f"  Revenue rows skipped: {len(revenue_skipped_rows)}")

    # Combined stats
    combined_rows = expense_result["rows"] + revenue_filtered_rows
    total_planned = sum(r["amount_planned"] for r in combined_rows)
    total_realized = sum(r["amount_realized"] for r in combined_rows)

    # Build report
    report = {
        "status": "success",
        "cross_validation": {
            "municipalities_in_both": len(in_both),
            "expense_only_municipalities": [
                {"code": c, "name": exp_munis[c]} for c in sorted(expense_only)
            ],
            "revenue_only_municipalities": [
                {"code": c, "name": rev_munis[c], "action": "skipped"} for c in sorted(revenue_only)
            ],
            "year_match": year_match,
            "expense_years": sorted(exp_years),
            "revenue_years": sorted(rev_years),
            "governorate_match": gov_match,
            "governorate_name_mismatches": gov_name_mismatches,
        },
        "expense_stats": expense_result["stats"],
        "revenue_stats": revenue_result["stats"],
        "expense_validation": expense_result["validation"],
        "revenue_validation": revenue_result["validation"],
        "combined": {
            "total_municipalities": len(in_both),
            "total_rows": len(combined_rows),
            "expense_rows": len(expense_result["rows"]),
            "revenue_rows": len(revenue_filtered_rows),
            "revenue_rows_skipped": len(revenue_skipped_rows),
            "total_amount_planned": round(total_planned, 3),
            "total_amount_realized": round(total_realized, 3),
        },
        "expense_rows": expense_result["rows"],
        "revenue_rows": revenue_filtered_rows,
    }

    return report


def main():
    parser = argparse.ArgumentParser(
        description="Cross-validate expense and revenue budget files"
    )
    parser.add_argument("expense_file", help="Path to expenses file (.csv or .xlsx)")
    parser.add_argument("revenue_file", help="Path to revenue file (.csv or .xlsx)")
    parser.add_argument("--pretty", action="store_true", help="Pretty-print JSON")
    parser.add_argument("--stats-only", action="store_true", help="Output stats only (no row data)")

    args = parser.parse_args()

    for f in [args.expense_file, args.revenue_file]:
        if not os.path.isfile(f):
            print(json.dumps({"status": "error", "message": f"File not found: {f}"}))
            sys.exit(1)

    try:
        result = cross_validate(args.expense_file, args.revenue_file)

        if args.stats_only:
            result.pop("expense_rows", None)
            result.pop("revenue_rows", None)

        indent = 2 if args.pretty else None
        print(json.dumps(result, ensure_ascii=False, indent=indent))

    except Exception as e:
        print(json.dumps({
            "status": "error",
            "message": str(e),
            "error_type": type(e).__name__,
        }, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
