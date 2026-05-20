import { google } from "googleapis";
import prisma from "@/lib/db/prisma";

export async function getCalendarClient(ceoId: string) {
  const authRecord = await prisma.googleAuth.findUnique({
    where: { userId: ceoId }
  });

  if (!authRecord) {
    throw new Error("Google Calendar API is not configured. Please link your Google Account in the settings.");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    access_token: authRecord.accessToken,
    refresh_token: authRecord.refreshToken,
    expiry_date: Number(authRecord.expiryDate),
  });

  return google.calendar({ version: "v3", auth: oauth2Client });
}

export async function createCalendarEvent(ceoId: string, summary: string, description: string, startTime: string, endTime: string) {
  const calendar = await getCalendarClient(ceoId);
  
  const response = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary,
      description,
      start: { dateTime: startTime, timeZone: "Asia/Kolkata" },
      end: { dateTime: endTime, timeZone: "Asia/Kolkata" },
    }
  });

  return response.data;
}
