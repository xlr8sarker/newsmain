import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { auth, hasRole } from "@/auth";
import { prisma } from "@/lib/prisma";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !hasRole((session.user as any).role, "REPORTER")) {
    return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const altText = (formData.get("altText") as string) ?? "";
  const caption = (formData.get("caption") as string) ?? "";

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  const uploaded = await new Promise<any>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "tbr-news",
          format: "webp", // auto-convert to WebP
          quality: "auto:good", // auto-compress
          transformation: [{ width: 1600, crop: "limit" }],
        },
        (error, result) => (error ? reject(error) : resolve(result))
      )
      .end(bytes);
  });

  const media = await prisma.media.create({
    data: {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      width: uploaded.width,
      height: uploaded.height,
      format: uploaded.format,
      altText,
      caption,
    },
  });

  return NextResponse.json({ media });
}
