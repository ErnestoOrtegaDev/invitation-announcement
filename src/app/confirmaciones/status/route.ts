import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { isDashboardTokenValid } from "../../../lib/confirmations";

export async function POST(request: Request) {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  let sameOrigin = false;
  try { sameOrigin = !!origin && new URL(origin).host === host; } catch { /* Invalid origin. */ }
  if (!sameOrigin) return new Response("Solicitud no autorizada", { status: 403 });

  const cookieStore = await cookies();
  if (!isDashboardTokenValid(cookieStore.get("confirmaciones_session")?.value)) return new Response("No autorizado", { status: 401 });

  const form = await request.formData();
  const id = form.get("id");
  const status = form.get("status");
  if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || (status !== "activo" && status !== "inactivo")) {
    return new Response("Datos inválidos", { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const redirect = new URL("/confirmaciones", request.url);
  try {
    if (!url || !secret) throw new Error("Falta configurar Supabase");
    const response = await fetch(`${url}/rest/v1/rsvp_confirmations?id=eq.${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", apikey: secret, Authorization: `Bearer ${secret}`, Prefer: "return=representation" },
      body: JSON.stringify({ status }),
      cache: "no-store",
    });
    if (!response.ok || (await response.json()).length !== 1) throw new Error("No se actualizó el registro");
  } catch {
    redirect.searchParams.set("status_error", "1");
  }
  return NextResponse.redirect(redirect, { status: 303 });
}
