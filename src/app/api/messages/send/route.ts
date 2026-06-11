import { NextRequest, NextResponse } from "next/server";
import { validateToken } from "@/lib/auth";
import { getWhatsAppService } from "@/lib/whatsapp-server";

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "") || null;

  if (!validateToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { phoneNumbers, message } = await request.json();

    if (!phoneNumbers || !Array.isArray(phoneNumbers) || phoneNumbers.length === 0) {
      return NextResponse.json(
        { error: "At least one phone number is required" },
        { status: 400 }
      );
    }

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const whatsapp = getWhatsAppService();

    const results = await whatsapp.sendBulkMessages(phoneNumbers, message.trim());

    return NextResponse.json({
      success: true,
      results,
      summary: {
        total: results.length,
        success: results.filter((r: { status: string }) => r.status === "success").length,
        failed: results.filter((r: { status: string }) => r.status === "failed").length,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send messages";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
