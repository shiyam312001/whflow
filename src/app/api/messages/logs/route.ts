import { NextRequest, NextResponse } from "next/server";
import { validateToken } from "@/lib/auth";
import { getWhatsAppService } from "@/lib/whatsapp-server";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "") || null;

  if (!validateToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const whatsapp = getWhatsAppService();

  return NextResponse.json({ logs: whatsapp.getLogs() });
}
