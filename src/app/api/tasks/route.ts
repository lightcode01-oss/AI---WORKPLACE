import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/auth";
import { sendCEONotification } from "@/lib/mail";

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

    // Notify CEO of new task assignment
    const emailSubject = `Task Assigned: ${title}`;
    const emailText = `Hello CEO,\n\nYou have assigned a new task to ${worker.name} (${worker.role}).\n\nTask Title: ${title}\nDescription: ${description || "No extra context provided."}\nStatus: PENDING\n\nThe employee will start working on this task during the next engine cycle.`;
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #1e3a8a; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px;">NEXUS OS Command Centre</h2>
          <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.8;">Task Assignment Notification</p>
        </div>
        <div style="padding: 20px; color: #333333;">
          <p style="font-size: 16px;">Hello CEO,</p>
          <p>You have successfully assigned a new task to your AI employee:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold; width: 120px;">Employee:</td>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; color: #1d4ed8;">${worker.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Role:</td>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0;">${worker.role}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Task Title:</td>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">${title}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Description:</td>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; color: #666;">${description || "No extra context provided."}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Status:</td>
              <td style="padding: 8px; border-bottom: 1px solid #f0f0f0;"><span style="background-color: #fef3c7; color: #d97706; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">PENDING</span></td>
            </tr>
          </table>
          <p style="font-size: 14px; color: #666;">The employee is standing by and will begin processing this directive shortly.</p>
        </div>
        <div style="background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e0e0e0;">
          Sent by NEXUS OS — Your Autonomous 8-Employee Enterprise Ecosystem.
        </div>
      </div>
    `;

    // Fire-and-forget the email so it doesn't block the API response
    sendCEONotification(emailSubject, emailText, emailHtml).catch(err => {
      console.error("Email notification failed to send:", err);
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
