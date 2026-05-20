import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const memories = await prisma.workerMemory.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ memories });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { key, value } = await req.json();
    if (!key || !value) return NextResponse.json({ error: "Key and value required" }, { status: 400 });

    // Upsert: update if exists, create if not
    await prisma.workerMemory.deleteMany({ where: { key, userId: session.user.id } });
    const memory = await prisma.workerMemory.create({
      data: { key, value, userId: session.user.id },
    });
    return NextResponse.json(memory);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
