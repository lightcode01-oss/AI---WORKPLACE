import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const task = await prisma.task.findFirst({
      where: { id: params.id, aiWorker: { userId: session.user.id } },
      include: { aiWorker: { select: { name: true, role: true } } },
    });

    if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
    return NextResponse.json(task);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { status, feedback } = await req.json();

    const task = await prisma.task.findFirst({
      where: { id: params.id, aiWorker: { userId: session.user.id } },
    });
    if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });

    const updated = await prisma.task.update({
      where: { id: params.id },
      data: { ...(status && { status }), ...(feedback && { feedback }) },
      include: { aiWorker: { select: { name: true, role: true } } },
    });

    await prisma.activityFeed.create({
      data: {
        aiWorkerId: task.aiWorkerId,
        message: `CEO ${status === "COMPLETED" ? "✅ approved" : status === "REJECTED" ? "❌ rejected" : "updated"} task: "${task.title}"`,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
