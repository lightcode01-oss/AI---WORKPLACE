import prisma from "@/lib/db/prisma";

export async function dispatchTaskToEmployee(
  employeeRole: string,
  title: string,
  description: string,
  ceoId: string
) {
  // Find the exact worker based on the role and CEO
  const worker = await prisma.aIWorker.findFirst({
    where: { role: employeeRole, userId: ceoId }
  });

  if (!worker) {
    throw new Error(`Worker with role ${employeeRole} not found for user.`);
  }

  // Create a pending task for the worker
  const task = await prisma.task.create({
    data: {
      title,
      description,
      aiWorkerId: worker.id,
      status: "PENDING"
    }
  });

  // Log activity that Orchestrator delegated work
  await prisma.activityFeed.create({
    data: {
      aiWorkerId: worker.id,
      message: `System assigned new task: ${title}`
    }
  });

  return task;
}

export async function fetchDeepContext(ceoId: string) {
  const memories = await prisma.workerMemory.findMany({
    where: { userId: ceoId }
  });
  
  const contextMap: Record<string, string> = {};
  memories.forEach(m => {
    contextMap[m.key] = m.value;
  });

  return contextMap;
}
