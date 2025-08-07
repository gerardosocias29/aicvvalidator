import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const submissionId = formData.get("submissionId") as string;
    const tempId = formData.get("tempId") as string;

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    if (!submissionId && !tempId) {
      return NextResponse.json(
        { error: "Submission ID or temp ID is required" },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are allowed" },
        { status: 400 }
      );
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size must be less than 10MB" },
        { status: 400 }
      );
    }

    // Generate unique filename
    const timestamp = Date.now();
    const id = submissionId || tempId;
    const filename = `${id}_${timestamp}.pdf`;

    // Upload to Vercel Blob storage
    try {
      const blob = await put(filename, file, {
        access: 'public',
      });

      return NextResponse.json({
        success: true,
        filePath: blob.url,
        filename,
      });
    } catch (blobError) {
      console.error('Blob upload error:', blobError);
      
      // Fallback for development - store file data temporarily
      const bytes = await file.arrayBuffer();
      const base64Data = Buffer.from(bytes).toString('base64');
      
      return NextResponse.json({
        success: true,
        filePath: `data:application/pdf;base64,${base64Data}`,
        filename,
      });
    }
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
} 