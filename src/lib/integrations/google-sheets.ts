import { google } from "googleapis";
import prisma from "@/lib/db/prisma";

export async function getSheetsClient(ceoId: string) {
  const authRecord = await prisma.googleAuth.findUnique({
    where: { userId: ceoId }
  });

  if (!authRecord) {
    throw new Error("Google Sheets API is not configured. Please link your Google Account in the settings.");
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

  return google.sheets({ version: "v4", auth: oauth2Client });
}

export async function appendToLeadSheet(ceoId: string, spreadsheetId: string, leadData: string[]) {
  const sheets = await getSheetsClient(ceoId);
  
  const response = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: "Sheet1!A:F",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [leadData] // e.g., ["Name", "Business", "Email", "Phone", "Social", "Pitch"]
    }
  });

  return response.data;
}
