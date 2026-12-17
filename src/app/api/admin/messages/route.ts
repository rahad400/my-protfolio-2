import { NextResponse } from "next/server";
import { isAdminLoggedIn } from "@/server/auth/admin";
import { deleteMessage, getMessages } from "@/server/db/messages";

// Admin inbox API. Only the logged-in admin can read/delete messages.

export async function GET() {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  return NextResponse.json({ messages: await getMessages() });
}

export async function DELETE(request: Request) {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const deleted = await deleteMessage(id);
  if (!deleted) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
