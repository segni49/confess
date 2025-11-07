
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Returns analytics for admin dashboard
export async function GET() {
  // Total confessions
  const totalConfessions = await prisma.confession.count();
  // Total comments
  const totalComments = await prisma.comment.count();
  // Published/queued/rejected confessions
  const publishedCount = await prisma.confession.count({ where: { status: "PUBLISHED" } });
  const queuedCount = await prisma.confession.count({ where: { status: "QUEUED" } });
  const rejectedCount = await prisma.confession.count({ where: { status: "REJECTED" } });
  // Tag distribution (top 10 tags)
  const tagAgg = await prisma.confession.groupBy({
    by: ["tags"],
    _count: { tags: true },
    orderBy: { _count: { tags: "desc" } },
    take: 10
  });
  // Moderation decisions (last 30 days)
  const moderationAgg = await prisma.moderationAction.groupBy({
    by: ["action"],
    _count: { action: true },
    where: {
      createdAt: {
        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      }
    }
  });
  // Comment volume (last 30 days)
  const commentVolume = await prisma.comment.groupBy({
    by: ["createdAt"],
    _count: { id: true },
    where: {
      createdAt: {
        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      }
    },
    orderBy: { createdAt: "asc" }
  });
  return NextResponse.json({
    totalConfessions,
    totalComments,
    publishedCount,
    queuedCount,
    rejectedCount,
  approvalLatency: null, // Not implemented
  tagDistribution: tagAgg,
    moderationDecisions: moderationAgg,
    commentVolume
  });
}
