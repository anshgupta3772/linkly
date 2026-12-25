import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Group from "@/lib/models/Group";
import Link from "@/lib/models/Link";

export const runtime = "nodejs";

// PATCH — Rename a group
export async function PATCH(request, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please sign in" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid group ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const name = body.name?.trim();

    if (!name || name.length > 40) {
      return NextResponse.json(
        {
          success: false,
          message: "Group name must be between 1 and 40 characters",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const escapedName = name.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const duplicate = await Group.findOne({
      userId: session.user.id,
      _id: { $ne: id },
      name: {
        $regex: `^${escapedName}$`,
        $options: "i",
      },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have a group with this name",
        },
        { status: 409 }
      );
    }

    const group = await Group.findOneAndUpdate(
      {
        _id: id,
        userId: session.user.id,
      },
      {
        $set: { name },
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!group) {
      return NextResponse.json(
        {
          success: false,
          message: "Group not found or access denied",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Group renamed successfully",
      group,
    });
  } catch (error) {
    console.error("PATCH group error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have a group with this name",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to rename group" },
      { status: 500 }
    );
  }
}

// DELETE — Delete a group and move its links to Ungrouped
export async function DELETE(request, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please sign in" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid group ID" },
        { status: 400 }
      );
    }

    await connectDB();

    // Delete only a group owned by this user
    const group = await Group.findOneAndDelete({
      _id: id,
      userId: session.user.id,
    });

    if (!group) {
      return NextResponse.json(
        {
          success: false,
          message: "Group not found or access denied",
        },
        { status: 404 }
      );
    }

    // Keep the links, but remove their group assignment
    await Link.updateMany(
      {
        groupId: id,
        userId: session.user.id,
      },
      {
        $set: { groupId: null },
      }
    );

    return NextResponse.json({
      success: true,
      message: "Group deleted successfully. Its links are now ungrouped.",
    });
  } catch (error) {
    console.error("DELETE group error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete group" },
      { status: 500 }
    );
  }
}