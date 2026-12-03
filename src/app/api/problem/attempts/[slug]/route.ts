import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getUserFromCookies } from "@/lib/auth";
import connectDB from "@/lib/db";
import Attempt from "@/models/Attempts";

// Returns the learner's latest stored attempts for a problem (newest first).
// A learner can only read their own attempts (NFR-1).
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getUserFromCookies();
  if (!user) {
    return NextResponse.json({ error: "User not authorized." }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    await connectDB();
    const attempts = await Attempt.find({
      userId: new mongoose.Types.ObjectId(user.id),
      slug,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({ attempts }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
