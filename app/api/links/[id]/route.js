
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Link from "@/lib/models/Link";
import Group from "@/lib/models/Group";
import { validateUrl, validateAlias } from "@/lib/validation";

export const runtime = "nodejs";

// PATCH — Update URL, alias, or group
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
        { success: false, message: "Invalid link ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const hasUrlUpdate = Object.prototype.hasOwnProperty.call(
      body,
      "originalUrl"
    );

    const hasAliasUpdate = Object.prototype.hasOwnProperty.call(
      body,
      "shortCode"
    );

    const hasGroupUpdate = Object.prototype.hasOwnProperty.call(
      body,
      "groupId"
    );

    if (!hasUrlUpdate && !hasAliasUpdate && !hasGroupUpdate) {
      return NextResponse.json(
        { success: false, message: "No changes provided" },
        { status: 400 }
      );
    }

    const originalUrl = body.originalUrl?.trim();
    const shortCode = body.shortCode?.trim();
    const groupId = body.groupId;

    if (hasUrlUpdate && (!originalUrl || !validateUrl(originalUrl))) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid HTTP or HTTPS URL" },
        { status: 400 }
      );
    }

    if (hasAliasUpdate && (!shortCode || !validateAlias(shortCode))) {
      return NextResponse.json(
        {
          success: false,
          message: "Alias must be 3-30 characters and contain only letters, numbers, hyphens or underscores",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // Check whether the link belongs to this user
    const ownedLink = await Link.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!ownedLink) {
      return NextResponse.json(
        { success: false, message: "Link not found or access denied" },
        { status: 404 }
      );
    }

    // Check alias uniqueness
    if (hasAliasUpdate) {
      const existingLink = await Link.findOne({
        shortCode,
        _id: { $ne: id },
      });

      if (existingLink) {
        return NextResponse.json(
          { success: false, message: "This short alias is already taken" },
          { status: 409 }
        );
      }
    }

    // Verify group ownership
    if (hasGroupUpdate && groupId !== null) {
      if (
        typeof groupId !== "string" ||
        !mongoose.isValidObjectId(groupId)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid group ID" },
          { status: 400 }
        );
      }

      const groupExists = await Group.findOne({
        _id: groupId,
        userId: session.user.id,
      });

      if (!groupExists) {
        return NextResponse.json(
          { success: false, message: "Group not found or access denied" },
          { status: 404 }
        );
      }
    }

    const updates = {};

    if (hasUrlUpdate) updates.originalUrl = originalUrl;
    if (hasAliasUpdate) updates.shortCode = shortCode;
    if (hasGroupUpdate) updates.groupId = groupId;

    const link = await Link.findOneAndUpdate(
      {
        _id: id,
        userId: session.user.id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    return NextResponse.json({
      success: true,
      message: "Link updated successfully",
      link,
    });
  } catch (error) {
    console.error("PATCH link error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "This short alias is already taken" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update link" },
      { status: 500 }
    );
  }
}

// DELETE — Delete a link owned by the signed-in user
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
        { success: false, message: "Invalid link ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const link = await Link.findOneAndDelete({
      _id: id,
      userId: session.user.id,
    });

    if (!link) {
      return NextResponse.json(
        { success: false, message: "Link not found or access denied" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Link deleted successfully",
    });
  } catch (error) {
    console.error("DELETE link error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete link" },
      { status: 500 }
    );
  }
}
