import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { executeAIWorkerTask } from "@/lib/ai/engine";
import { fetchDeepContext } from "@/lib/ai/orchestrator";
import { sendCEONotification } from "@/lib/mail";

export async function GET(request: Request) {
  console.log("[Worker Engine] Starting cycle...");
  try {
    // 1. Fetch pending tasks
    const pendingTasks = await prisma.task.findMany({
      where: { status: "PENDING" },
      include: { aiWorker: true },
      take: 5 // Process up to 5 tasks per cycle to avoid timeout
    });

    if (pendingTasks.length === 0) {
      return NextResponse.json({ message: "No pending tasks." });
    }

    const results = [];

    // 2. Process tasks
    for (const task of pendingTasks) {
      // Mark as IN_PROGRESS
      await prisma.task.update({
        where: { id: task.id },
        data: { status: "IN_PROGRESS" }
      });
      await prisma.aIWorker.update({
        where: { id: task.aiWorker.id },
        data: { status: "WORKING" }
      });

      console.log(`[Worker Engine] Executing Task: ${task.title} for ${task.aiWorker.role}`);

      // Send Progress Email Notification
      const progressText = `Hello CEO,\n\n${task.aiWorker.name} (${task.aiWorker.role}) is now executing your task:\n\nTask Title: ${task.title}\nStatus: IN_PROGRESS\n\nThe employee has processed your deep memory profile and is currently generating the output.`;
      const progressHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #2563eb; color: white; padding: 20px; text-align: center;">
            <h2 style="margin: 0; font-size: 20px;">NEXUS OS Command Centre</h2>
            <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.8;">Task Execution Underway</p>
          </div>
          <div style="padding: 20px; color: #333333;">
            <p style="font-size: 16px;">Hello CEO,</p>
            <p>Your AI employee has begun executing the assigned task:</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold; width: 120px;">Employee:</td>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; color: #2563eb;">${task.aiWorker.name}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Role:</td>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0;">${task.aiWorker.role}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Task Title:</td>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">${task.title}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Status:</td>
                <td style="padding: 8px; border-bottom: 1px solid #f0f0f0;"><span style="background-color: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">IN_PROGRESS</span></td>
              </tr>
            </table>
            <p style="font-size: 14px; color: #666;">The employee is processing your requirements and deep custom context. You will be notified as soon as the work is ready for your review.</p>
          </div>
          <div style="background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e0e0e0;">
            Sent by NEXUS OS — Your Autonomous 8-Employee Enterprise Ecosystem.
          </div>
        </div>
      `;

      sendCEONotification(`Task Execution Underway: ${task.title}`, progressText, progressHtml).catch(err => {
        console.error("Progress email failed:", err);
      });
      
      const deepContext = await fetchDeepContext(task.aiWorker.userId);
      const combinedMemory = JSON.stringify({
        ...deepContext,
        workerSpecificMemory: task.aiWorker.memory ? JSON.parse(task.aiWorker.memory) : {}
      });

      const result = await executeAIWorkerTask(
        task.aiWorker.role,
        task.title,
        task.description || "",
        combinedMemory
      );

      if (result.success) {
        // Update Task to COMPLETED
        await prisma.task.update({
          where: { id: task.id },
          data: { 
            status: "COMPLETED", 
            output: result.output 
          }
        });

        // Update Worker
        await prisma.aIWorker.update({
          where: { id: task.aiWorker.id },
          data: { status: "IDLE" }
        });

        // Add to Feed
        await prisma.activityFeed.create({
          data: {
            aiWorkerId: task.aiWorker.id,
            message: `Completed task: ${task.title}`
          }
        });

        // Send Completion Email Notification
        const completionText = `Hello CEO,\n\n${task.aiWorker.name} (${task.aiWorker.role}) has completed your task:\n\nTask Title: ${task.title}\nStatus: COMPLETED\n\n=== WORKER OUTPUT ===\n${result.output}\n=====================`;
        const completionHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #10b981; color: white; padding: 20px; text-align: center;">
              <h2 style="margin: 0; font-size: 20px;">NEXUS OS Command Centre</h2>
              <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.8;">Task Successfully Completed</p>
            </div>
            <div style="padding: 20px; color: #333333;">
              <p style="font-size: 16px;">Hello CEO,</p>
              <p>Your AI employee has successfully completed the assigned task:</p>
              <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold; width: 120px;">Employee:</td>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; color: #10b981;">${task.aiWorker.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Task Title:</td>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">${task.title}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Status:</td>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0;"><span style="background-color: #d1fae5; color: #065f46; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">COMPLETED</span></td>
                </tr>
              </table>
              <h3 style="border-bottom: 2px solid #10b981; padding-bottom: 5px; color: #111827;">Worker Output Report</h3>
              <div style="background-color: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 6px; padding: 15px; font-family: monospace; font-size: 13px; color: #1f2937; white-space: pre-wrap; max-height: 400px; overflow-y: auto;">${result.output}</div>
              <p style="margin-top: 15px; font-size: 14px;">You can view the full history and provide structured feedback to reinforce this employee's training on your Task Command Board.</p>
            </div>
            <div style="background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e0e0e0;">
              Sent by NEXUS OS — Your Autonomous 8-Employee Enterprise Ecosystem.
            </div>
          </div>
        `;

        sendCEONotification(`Task Completed: ${task.title}`, completionText, completionHtml).catch(err => {
          console.error("Completion email failed:", err);
        });

        results.push({ taskId: task.id, success: true });
      } else {
        // Mark failed
        await prisma.task.update({
          where: { id: task.id },
          data: { status: "FAILED", output: result.error }
        });
        await prisma.aIWorker.update({
          where: { id: task.aiWorker.id },
          data: { status: "IDLE" }
        });

        // Send Failure Email Notification
        const failureText = `Hello CEO,\n\n${task.aiWorker.name} (${task.aiWorker.role}) failed to execute your task:\n\nTask Title: ${task.title}\nStatus: FAILED\n\n=== ERROR DETAIL ===\n${result.error}\n====================`;
        const failureHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #ef4444; color: white; padding: 20px; text-align: center;">
              <h2 style="margin: 0; font-size: 20px;">NEXUS OS Command Centre</h2>
              <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.8;">Task Execution Failed</p>
            </div>
            <div style="padding: 20px; color: #333333;">
              <p style="font-size: 16px;">Hello CEO,</p>
              <p>We regret to inform you that your AI employee failed to complete the assigned task:</p>
              <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold; width: 120px;">Employee:</td>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; color: #ef4444;">${task.aiWorker.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Task Title:</td>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">${task.title}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Status:</td>
                  <td style="padding: 8px; border-bottom: 1px solid #f0f0f0;"><span style="background-color: #fee2e2; color: #991b1b; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">FAILED</span></td>
                </tr>
              </table>
              <h3 style="border-bottom: 2px solid #ef4444; padding-bottom: 5px; color: #111827;">Error Report</h3>
              <div style="background-color: #fff5f5; border: 1px solid #fca5a5; border-radius: 6px; padding: 15px; font-family: monospace; font-size: 13px; color: #991b1b; white-space: pre-wrap;">${result.error}</div>
            </div>
            <div style="background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e0e0e0;">
              Sent by NEXUS OS — Your Autonomous 8-Employee Enterprise Ecosystem.
            </div>
          </div>
        `;

        sendCEONotification(`Task Failed: ${task.title}`, failureText, failureHtml).catch(err => {
          console.error("Failure email failed:", err);
        });

        results.push({ taskId: task.id, success: false, error: result.error });
      }
    }

    return NextResponse.json({
      success: true,
      processed: results.length,
      results
    });
  } catch (error: any) {
    console.error("[Worker Engine Error]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
