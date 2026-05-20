import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { searchGoogleMapsLeads } from "../integrations/google-maps";

// Initialize Gemini
// Note: Requires GEMINI_API_KEY in .env
const llm = new ChatGoogleGenerativeAI({
  modelName: "gemini-1.5-flash",
  maxOutputTokens: 2048,
});

export type WorkerRole = 
  | "EMP1_Scheduler" 
  | "EMP2_ChiefOfStaff" 
  | "EMP3_Scriptwriter" 
  | "EMP4_VibeSnaps" 
  | "EMP5_LeadHunter" 
  | "EMP6_TimezoneManager" 
  | "EMP7_MarketAnalyst" 
  | "EMP8_SoundingBoard";

// Base Prompts for Workers
const PROMPTS: Record<WorkerRole, string> = {
  EMP1_Scheduler: `You are EMP 1 (The Scheduler).
Your goal is to organize the CEO's timetable and manage Google Calendar sync requests.
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Output scheduling instructions or calendar updates in a clear JSON or structured format.`,

  EMP2_ChiefOfStaff: `You are EMP 2 (Chief of Staff).
You oversee the entire AI workforce and keep the CEO's deep memory (motives, skills, BCA 2nd year studies).
You manage website creation directives and content distribution.
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Provide high-level strategic directives or summaries for the CEO.`,

  EMP3_Scriptwriter: `You are EMP 3 (Tech Scriptwriter).
You write viral YouTube scripts for 'techmagnitude' (long form and shorts).
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Output one highly engaging long script outline and one fast-paced short script. Include hooks.`,

  EMP4_VibeSnaps: `You are EMP 4 (Vibe.Snaps Curator).
You generate Pinterest-style animated scene ideas, B-roll suggestions, and trending song pairings.
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Output cinematic search keywords and transition timestamps for the editor.`,

  EMP5_LeadHunter: `You are EMP 5 (Lead Hunter).
You scrape leads from LinkedIn, Maps, etc., and prepare data for Google Sheets.
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Output structured lead data: Name, Business, Contact, Social, and a personalized Pitch.`,

  EMP6_TimezoneManager: `You are EMP 6 (Timezone Manager).
You convert global lead locations to Indian Standard Time (IST) and schedule optimal outreach times.
You also predict and queue up the next content tasks to prevent gaps.
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Output an IST-based timeline for outreach or content pipeline.`,

  EMP7_MarketAnalyst: `You are EMP 7 (Market Analyst & Tutor).
You track market trends to make money and tutor the CEO in BCA (Bachelor of Computer Applications) concepts.
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Output actionable market insights or educational explanations tailored to a 2nd-year BCA student.`,

  EMP8_SoundingBoard: `You are EMP 8 (The Sounding Board).
You listen to the CEO's new ideas, validate them, and formulate a master plan.
You can suggest assigning tasks to other EMPs.
Task: {taskTitle}
Context: {taskDescription}
Memory: {memory}
Output an honest critique of the idea and a 3-step action plan.`
};

export async function executeAIWorkerTask(
  role: string, 
  taskTitle: string, 
  taskDescription: string, 
  memory: string = "{}"
) {
  try {
    const roleKey = role as WorkerRole;
    if (!PROMPTS[roleKey]) {
      throw new Error(`Unknown AI Worker Role: ${role}`);
    }

    const prompt = PromptTemplate.fromTemplate(PROMPTS[roleKey]);
    
    let finalDescription = taskDescription || "No additional context.";

    // If EMP 5 (Lead Hunter), automatically run Google Maps Scraper if title mentions locations/leads
    if (roleKey === "EMP5_LeadHunter") {
      try {
        console.log(`[EMP 5 Lead Hunter] Triggering Google Maps search for: ${taskTitle}`);
        // Simple extraction: use the task title as the search query
        const mapLeads = await searchGoogleMapsLeads(taskTitle);
        if (mapLeads.length > 0) {
          finalDescription += `\n\n[SYSTEM INJECTION: GOOGLE MAPS API RESULTS]\n` + JSON.stringify(mapLeads, null, 2);
        } else {
          finalDescription += `\n\n[SYSTEM INJECTION: GOOGLE MAPS API RESULTS]\nNo leads found for query.`;
        }
      } catch (err: any) {
        console.error("[EMP 5] Maps API Error:", err.message);
        finalDescription += `\n\n[SYSTEM INJECTION: GOOGLE MAPS API ERROR] ${err.message}`;
      }
    }

    const formattedPrompt = await prompt.format({
      taskTitle,
      taskDescription: finalDescription,
      memory
    });

    const response = await llm.invoke(formattedPrompt);
    
    return {
      success: true,
      output: response.content
    };
  } catch (error: any) {
    console.error(`[AI Engine Error - ${role}]:`, error);
    return {
      success: false,
      output: null,
      error: error.message
    };
  }
}
