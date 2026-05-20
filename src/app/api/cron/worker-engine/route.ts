import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { executeAIWorkerTask } from "@/lib/ai/engine";
import { fetchDeepContext } from "@/lib/ai/orchestrator";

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
        // Update Task to WAITING_APPROVAL or COMPLETED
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
