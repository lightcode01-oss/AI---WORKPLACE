import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, description, aiWorkerId } = await req.json();
    if (!title || !aiWorkerId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Security: verify worker belongs to this user
    const worker = await prisma.aIWorker.findFirst({
      where: { id: aiWorkerId, userId: session.user.id },
    });
    if (!worker) return NextResponse.json({ error: "Worker not found" }, { status: 404 });

    const task = await prisma.task.create({
      data: { title, description, aiWorkerId, status: "PENDING" },
      include: { aiWorker: { select: { name: true, role: true } } },
    });

    await prisma.aIWorker.update({ where: { id: aiWorkerId }, data: { status: "THINKING" } });
    await prisma.activityFeed.create({
      data: { aiWorkerId, message: `📋 New task assigned: "${title}"` },
    });

    return NextResponse.json(task);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const tasks = await prisma.task.findMany({
      where: { aiWorker: { userId: session.user.id } },
      include: { aiWorker: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(tasks);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
