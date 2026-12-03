import "server-only";

import { createHmac, timingSafeEqual } from "crypto";

export type Confirmation = {
  id: string;
  name: string;
  attendance: "confirmed" | "declined";
  guest_count: number;
  created_at: string;
  status: "activo" | "inactivo";
};

function dashboardSecret() {
  return process.env.CONFIRMATIONS_PASSWORD;
}

export function createDashboardToken() {
  const secret = dashboardSecret();
  if (!secret) return null;
  return createHmac("sha256", secret).update("confirmations-dashboard").digest("hex");
}

export function isDashboardTokenValid(token?: string) {
  const expected = createDashboardToken();
  if (!token || !expected) return false;
  const receivedBuffer = Buffer.from(token);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

export function isPasswordValid(password: string) {
  const secret = dashboardSecret();
  if (!secret) return false;
  const receivedBuffer = Buffer.from(password);
  const expectedBuffer = Buffer.from(secret);
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

export async function getConfirmations(): Promise<Confirmation[]> {
  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error("Falta configurar Supabase.");

  const response = await fetch(
    `${url}/rest/v1/rsvp_confirmations?select=id,name,attendance,guest_count,created_at,status&order=created_at.desc`,
    {
      headers: { apikey: secret, Authorization: `Bearer ${secret}` },
      cache: "no-store",
    },
  );
  if (!response.ok) throw new Error("No se pudieron cargar las confirmaciones.");
  return response.json() as Promise<Confirmation[]>;
}
