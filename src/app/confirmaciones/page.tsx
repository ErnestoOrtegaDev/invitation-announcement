import { CalendarDays, CheckCircle2, LockKeyhole, UsersRound, XCircle } from "lucide-react";
import { cookies } from "next/headers";
import { getConfirmations, isDashboardTokenValid } from "../../lib/confirmations";
import { StatusButton } from "./status-button";

export const dynamic = "force-dynamic";

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" }).format(new Date(value));
}

export default async function ConfirmationsPage({ searchParams }: { searchParams: Promise<{ error?: string; status_error?: string }> }) {
  const cookieStore = await cookies();
  const params = await searchParams;
  const authorized = isDashboardTokenValid(cookieStore.get("confirmaciones_session")?.value);

  if (!authorized) {
    return (
      <main className="dashboard-login">
        <section className="login-card">
          <LockKeyhole aria-hidden="true" />
          <p className="eyebrow">Acceso privado</p>
          <h1>Confirmaciones</h1>
          <p>Consulta únicamente las respuestas de tus invitados.</p>
          <form action="/api/confirmaciones/login" method="post">
            <label>Contraseña<input type="password" name="password" autoComplete="current-password" required /></label>
            <button type="submit">Entrar al panel</button>
          </form>
          {params.error === "1" && <p className="dashboard-error">La contraseña no es correcta.</p>}
          {!process.env.CONFIRMATIONS_PASSWORD && <p className="dashboard-error">Falta configurar CONFIRMATIONS_PASSWORD.</p>}
        </section>
      </main>
    );
  }

  const confirmations = await getConfirmations();
  const attending = confirmations.filter((item) => item.status === "activo" && item.attendance === "confirmed");
  const declined = confirmations.filter((item) => item.status === "activo" && item.attendance === "declined");
  const inactive = confirmations.filter((item) => item.status === "inactivo");
  const people = attending.reduce((total, item) => total + item.guest_count, 0);

  return (
    <main className="dashboard-page">
      <header className="dashboard-header"><p className="eyebrow">Revelación de Género</p><h1>Confirmaciones</h1><p>Datos actualizados al abrir esta página. Fechas y horas de Ciudad de México.</p></header>
      {params.status_error === "1" && <p className="dashboard-status-error" role="alert">No se pudo actualizar el registro. Intenta nuevamente.</p>}
      <section className="dashboard-stats" aria-label="Resumen de asistentes">
        <article><CheckCircle2 aria-hidden="true" /><strong>{attending.length}</strong><span>confirmaciones</span></article>
        <article><UsersRound aria-hidden="true" /><strong>{people}</strong><span>personas asistirán</span></article>
        <article><XCircle aria-hidden="true" /><strong>{declined.length}</strong><span>no asistirán</span></article>
      </section>
      <section className="confirmation-list" aria-labelledby="guest-list-title">
        <div className="list-heading"><div><p className="eyebrow">Lista de invitados</p><h2 id="guest-list-title">Asistirán</h2></div><span>{attending.length} registros</span></div>
        {attending.length === 0 ? <p className="empty-state">Aún no hay confirmaciones de asistencia.</p> : <ul>{attending.map((item) => <li key={item.id}><div><b>{item.name}</b><span><CalendarDays size={14} /> {dateLabel(item.created_at)}</span></div><div className="confirmation-actions"><strong>{item.guest_count} {item.guest_count === 1 ? "persona" : "personas"}</strong><StatusButton id={item.id} name={item.name} inactive={false} /></div></li>)}</ul>}
      </section>
      {declined.length > 0 && <section className="confirmation-list declined-list"><h2>No asistirán</h2><ul>{declined.map((item) => <li key={item.id}><div><b>{item.name}</b><span><CalendarDays size={14} /> {dateLabel(item.created_at)}</span></div><StatusButton id={item.id} name={item.name} inactive={false} /></li>)}</ul></section>}
      <section className="confirmation-list declined-list" aria-labelledby="history-title"><div className="list-heading"><div><p className="eyebrow">Kardex</p><h2 id="history-title">Registros inactivos</h2></div><span>{inactive.length} registros</span></div><p>Se conserva la fecha original de registro. Los inactivos no se incluyen en los totales.</p>{inactive.length === 0 ? <p className="empty-state">No hay registros inactivos.</p> : <ul>{inactive.map((item) => <li key={item.id}><div><b>{item.name}</b><span><CalendarDays size={14} /> {dateLabel(item.created_at)}</span><span>Inactivo · {item.attendance === "confirmed" ? `${item.guest_count} ${item.guest_count === 1 ? "persona" : "personas"}` : "No asistiría"}</span></div><StatusButton id={item.id} name={item.name} inactive /></li>)}</ul>}</section>
    </main>
  );
}
