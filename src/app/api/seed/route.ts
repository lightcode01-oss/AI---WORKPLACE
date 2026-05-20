import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized. Please login with Google first." }, { status: 401 });
    }

    const userId = session.user.id;

    // 1. Clear existing workers to avoid duplicates during dev seeding
    await prisma.activityFeed.deleteMany({
      where: { aiWorker: { userId } }
    });
    await prisma.task.deleteMany({
      where: { aiWorker: { userId } }
    });
    await prisma.aIWorker.deleteMany({
      where: { userId }
    });

    // 2. Create Workers for this specific user
    const workers = await prisma.aIWorker.createMany({
      data: [
        { name: "EMP 1 (The Scheduler)", role: "EMP1_Scheduler", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 42, approval: "99%", timeSaved: "10h" }) },
        { name: "EMP 2 (Chief of Staff)", role: "EMP2_ChiefOfStaff", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 112, approval: "95%", timeSaved: "40h" }) },
        { name: "EMP 3 (Tech Scriptwriter)", role: "EMP3_Scriptwriter", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 30, approval: "88%", timeSaved: "15h" }) },
        { name: "EMP 4 (Vibe.Snaps Curator)", role: "EMP4_VibeSnaps", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 210, approval: "97%", timeSaved: "24h" }) },
        { name: "EMP 5 (Lead Hunter)", role: "EMP5_LeadHunter", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 89, approval: "88%", timeSaved: "12h" }) },
        { name: "EMP 6 (Timezone Manager)", role: "EMP6_TimezoneManager", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 50, approval: "92%", timeSaved: "8h" }) },
        { name: "EMP 7 (Market Analyst)", role: "EMP7_MarketAnalyst", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 18, approval: "90%", timeSaved: "5h" }) },
        { name: "EMP 8 (Sounding Board)", role: "EMP8_SoundingBoard", status: "IDLE", userId, performanceStats: JSON.stringify({ completed: 10, approval: "100%", timeSaved: "2h" }) },
      ]
    });

    return NextResponse.json({ message: "Seed successful", workers });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
