import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const attendance = typeof body.attendance === "string" ? body.attendance.trim() : "";
  const guests = Number(body.guests);

  if (
    name.length < 2 ||
    name.length > 80 ||
    !["confirmed", "declined"].includes(attendance) ||
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > 10
  ) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    console.error("Faltan las variables de configuración de Supabase.");
    return NextResponse.json({ error: "El servicio no está configurado" }, { status: 500 });
  }

  try {
    const response = await fetch(`${url}/rest/v1/rsvp_confirmations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: secret,
        Authorization: `Bearer ${secret}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ name, attendance, guest_count: guests }),
    });
    if (!response.ok) {
      console.error("Supabase rechazó la confirmación:", response.status);
      return NextResponse.json({ error: "No se pudo registrar la confirmación" }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: "No se pudo conectar con el servicio" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
