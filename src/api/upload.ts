import { NextResponse } from "next/server";

export async function uploadHandler(req: Request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "ImgBB API key is missing" },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No image selected" },
        { status: 400 }
      );
    }

    // Validate image type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed" },
        { status: 400 }
      );
    }

    // Maximum 5 MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be smaller than 5MB" },
        { status: 400 }
      );
    }

    const imageFormData = new FormData();
    imageFormData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: imageFormData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      return NextResponse.json(
        { error: "Image upload failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      url: result.data.display_url,
    });

  } catch (error) {
    console.error("ImgBB Upload Error:", error);

    return NextResponse.json(
      { error: "Something went wrong during upload" },
      { status: 500 }
    );
  }
}
