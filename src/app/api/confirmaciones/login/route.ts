import { NextResponse } from "next/server";
import { createDashboardToken, isPasswordValid } from "../../../../lib/confirmations";

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = typeof formData.get("password") === "string" ? String(formData.get("password")) : "";
  const redirectUrl = new URL("/confirmaciones", request.url);

  if (!isPasswordValid(password)) {
    redirectUrl.searchParams.set("error", "1");
    return NextResponse.redirect(redirectUrl, { status: 303 });
  }

  const token = createDashboardToken();
  const response = NextResponse.redirect(redirectUrl, { status: 303 });
  response.cookies.set("confirmaciones_session", token!, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
    path: "/confirmaciones",
  });
  return response;
}
