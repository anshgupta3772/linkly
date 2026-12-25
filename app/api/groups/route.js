
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Group from "@/lib/models/Group";

export const runtime = "nodejs";

// GET — Fetch the signed-in user's groups
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please sign in" },
        { status: 401 }
      );
    }

    await connectDB();

    const groups = await Group.find({
      userId: session.user.id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      groups,
    });
  } catch (error) {
    console.error("GET groups error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch groups" },
      { status: 500 }
    );
  }
}

// POST — Create a new group
export async function POST(request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please sign in" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name = body.name?.trim();

    if (!name || name.length > 40) {
      return NextResponse.json(
        { success: false, message: "Group name must be between 1 and 40 characters" },
        { status: 400 }
      );
    }

    await connectDB();

    const existingGroup = await Group.findOne({
      userId: session.user.id,
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });

    if (existingGroup) {
      return NextResponse.json(
        { success: false, message: "You already have a group with this name" },
        { status: 409 }
      );
    }

    const group = await Group.create({
      name,
      userId: session.user.id,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Group created successfully",
        group,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST group error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "You already have a group with this name" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to create group" },
      { status: 500 }
    );
  }
}
