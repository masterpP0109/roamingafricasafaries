import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

function extractBlobId(rawParam: string): string {
  const ext = path.extname(rawParam);
  return ext ? rawParam.slice(0, -ext.length) : rawParam;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await params;
  const id = extractBlobId(rawId);
  if (!id || id.length > 64) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const blob = await db.mediaBlob.findUnique({
    where: { id },
    select: { mimeType: true, sizeBytes: true, data: true, filename: true },
  });

  if (!blob) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const bytes = Buffer.from(blob.data);
  const total = bytes.byteLength;
  const rangeHeader = request.headers.get("range");

  const baseHeaders: Record<string, string> = {
    "Content-Type": blob.mimeType || "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) {
        return new NextResponse(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${total}` },
        });
      }
      const chunk = bytes.subarray(start, end + 1);
      return new NextResponse(chunk, {
        status: 206,
        headers: {
          ...baseHeaders,
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Content-Length": String(chunk.byteLength),
        },
      });
    }
  }

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(total),
    },
  });
}
