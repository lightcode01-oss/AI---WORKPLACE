import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    const workers = await prisma.aIWorker.findMany({
      where: { userId },
      include: {
        tasks: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    const activities = await prisma.activityFeed.findMany({
      where: { aiWorker: { userId } },
      take: 20,
      orderBy: { timestamp: "desc" },
      include: { aiWorker: { select: { name: true, role: true } } },
    });

    const taskStats = await prisma.task.groupBy({
      by: ["status"],
      where: { aiWorker: { userId } },
      _count: { status: true },
    });

    const statsMap: Record<string, number> = {};
    taskStats.forEach((s) => {
      statsMap[s.status] = s._count.status;
    });

    return NextResponse.json({ workers, activities, taskStats: statsMap });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
