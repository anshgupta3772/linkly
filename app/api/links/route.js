
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import connectDB from "@/lib/mongodb";
import Link from "@/lib/models/Link";
import { validateUrl, validateAlias } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();

    const links = await Link.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      links,
    });
  } catch (error) {
    console.error("GET links error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch links" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const originalUrl = body.originalUrl?.trim();
    const customAlias = body.customAlias?.trim() || "";

    if (!originalUrl || !validateUrl(originalUrl)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid HTTP or HTTPS URL",
        },
        { status: 400 }
      );
    }

    if (!validateAlias(customAlias)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Alias must be 3-30 characters and contain only letters, numbers, hyphens or underscores",
        },
        { status: 400 }
      );
    }

    const shortCode = customAlias || nanoid(7);

    const existingLink = await Link.findOne({ shortCode });

    if (existingLink) {
      return NextResponse.json(
        {
          success: false,
          message: "This short code is already taken",
        },
        { status: 409 }
      );
    }

    const link = await Link.create({
      originalUrl,
      shortCode,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Short URL created successfully",
        link: {
          ...link.toObject(),
          shortUrl: `${process.env.NEXT_PUBLIC_APP_URL}/${shortCode}`,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST links error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "This short code is already taken",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while creating the link",
      },
      { status: 500 }
    );
  }
}
