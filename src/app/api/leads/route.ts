import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { createdAt: "desc" }
    });

    // We will map it to match the expected format in UI
    const leads = clients.map(client => {
      // parse extra data from notes if it exists, else provide defaults
      let extraData: any = {};
      try {
        if (client.notes) {
          extraData = JSON.parse(client.notes);
        }
      } catch (e) {
        // Not JSON, just normal text
        extraData.notes = client.notes;
      }

      return {
        id: client.id,
        name: client.name,
        email: client.email || "No email",
        status: client.status,
        industry: extraData.industry || "Unknown",
        score: extraData.score || Math.floor(Math.random() * 40) + 60, // Dummy score
        ...extraData
      };
    });

    return NextResponse.json({ leads });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
