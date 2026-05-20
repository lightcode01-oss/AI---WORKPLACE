import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized. Please login with Google first." }, { status: 401 });
    }
    const ceoId = session.user.id;

    const identityProfile = `
    I’m ABHINAV DASH — an AI-focused builder, automation engineer, and emerging systems architect from Odisha, India.
    I specialize in developing AI-powered platforms, intelligent workflows, chatbot ecosystems, and scalable automation systems.
    
    Core Identity: Visionary Technical Founder, AI Systems Builder, Automation Architect, Fast Iterative Learner.
    Decision Style: Speed-focused, Experimental, High ambition, Future-oriented.
    Strengths: System thinking, AI-native mindset, Rapid conceptualization, Product imagination, Technical curiosity.
    Weaknesses: Scope explosion, Focus fragmentation, Overbuilding, Execution overload.
    Motivators: Scale, Freedom, Innovation, Recognition, Ownership.
    Long-Term Goal: Build AI-powered companies and ecosystems.
    
    Abhinav is building NEXUS OS, a multi-agent AI operating system where 8 specialized autonomous workers handle scheduling, content creation, timezone logic, market analysis, and web scraping. Abhinav is currently a BCA 2nd-year student.
    `;

    // Inject the deep memory
    await prisma.workerMemory.deleteMany({
      where: { key: "CEO_DEEP_PROFILE", userId: ceoId }
    });

    await prisma.workerMemory.create({
      data: {
        key: "CEO_DEEP_PROFILE",
        value: identityProfile,
        userId: ceoId
      }
    });

    return NextResponse.json({ message: "AI Workforce successfully trained on Abhinav's deep profile." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
