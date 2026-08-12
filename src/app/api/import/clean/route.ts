import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { execFile } from "child_process";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

/**
 * POST /api/import/clean
 * 
 * Receives an uploaded budget file, runs the Python cleaning pipeline,
 * and returns the cleaned data + validation report for admin preview.
 * 
 * Body: FormData with:
 *   - file: the uploaded file (.csv or .xlsx)
 *   - type: "expense" | "revenue" (optional, auto-detected)
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Auth check — only admin can import
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { status: "error", message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single();
    
    const profile = data as unknown as { role: string } | null;

    if (!profile || !["admin", "analyst"].includes(profile.role)) {
      return NextResponse.json(
        { status: "error", message: "Admin or Analyst access required" },
        { status: 403 }
      );
    }

    // 2. Parse the uploaded file
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const budgetType = formData.get("type") as string | null;

    if (!file) {
      return NextResponse.json(
        { status: "error", message: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedExtensions = [".csv", ".xlsx", ".xls"];
    const ext = path.extname(file.name).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return NextResponse.json(
        { status: "error", message: `Invalid file type: ${ext}. Allowed: ${allowedExtensions.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate file size (10 MB max)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { status: "error", message: `File too large: ${(file.size / 1024 / 1024).toFixed(1)} MB. Max: 10 MB` },
        { status: 400 }
      );
    }

    // 3. Save file temporarily
    const tmpDir = path.join(process.cwd(), "tmp", "imports");
    await mkdir(tmpDir, { recursive: true });
    const tmpPath = path.join(tmpDir, `${Date.now()}_${file.name}`);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(tmpPath, buffer);

    try {
      // 4. Run the Python cleaning pipeline
      const scriptPath = path.join(process.cwd(), "scripts", "clean_budget.py");
      const args = [scriptPath, tmpPath];
      if (budgetType) {
        args.push("--type", budgetType);
      }

      let stdout = "";
      let stderr = "";

      try {
        const result = await execFileAsync("python", args, {
          encoding: "utf-8",
          maxBuffer: 50 * 1024 * 1024, // 50 MB buffer for large files
          env: { ...process.env, PYTHONIOENCODING: "utf-8" },
        });
        stdout = result.stdout;
        stderr = result.stderr;
      } catch (execError: any) {
        // Python script might exit with code 1 but still output valid JSON error
        if (execError.stdout) {
          stdout = execError.stdout;
          stderr = execError.stderr;
        } else {
          throw execError;
        }
      }

      // Log pipeline progress (stderr contains stage logs)
      if (stderr) {
        console.log("[Import Pipeline]", stderr);
      }

      // 5. Parse and return the result
      const result = JSON.parse(stdout);
      
      // If Python returned an error JSON, we should probably send it as 400
      if (result.status === "error") {
        return NextResponse.json(result, { status: 400 });
      }

      return NextResponse.json(result);

    } finally {
      // 6. Clean up temp file
      try {
        await unlink(tmpPath);
      } catch {
        // Ignore cleanup errors
      }
    }

  } catch (error) {
    console.error("[Import Clean Error]", error);
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}
