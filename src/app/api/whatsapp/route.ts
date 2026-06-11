import { NextRequest, NextResponse } from "next/server";
import { validateToken } from "@/lib/auth";
import { getWhatsAppService } from "@/lib/whatsapp-server";

function checkAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "") || null;
  return validateToken(token);
}

export async function GET(request: NextRequest) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const whatsapp = getWhatsAppService();

  return NextResponse.json({
    status: whatsapp.getStatus(),
    qrCode: whatsapp.getQrCode(),
    error: whatsapp.getLastError(),
  });
}

export async function POST(request: NextRequest) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const whatsapp = getWhatsAppService();

  const result = await whatsapp.initialize();
  return NextResponse.json(result);
}

export async function DELETE(request: NextRequest) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const whatsapp = getWhatsAppService();

  await whatsapp.disconnect();
  return NextResponse.json({ status: "disconnected" });
}
