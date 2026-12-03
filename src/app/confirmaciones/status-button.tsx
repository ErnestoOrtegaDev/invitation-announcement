"use client";

export function StatusButton({ id, name, inactive }: { id: string; name: string; inactive: boolean }) {
  const action = inactive ? "reactivar" : "eliminar";
  return (
    <form action="/confirmaciones/status" method="post" onSubmit={(event) => {
      if (!window.confirm(inactive ? `¿Reactivar la confirmación de ${name}?` : `¿Eliminar la confirmación de ${name} de la lista activa? Podrás reactivarla desde el historial.`)) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={inactive ? "activo" : "inactivo"} />
      <button className="status-button" type="submit" aria-label={`${action} confirmación de ${name}`}>{inactive ? "Reactivar" : "Eliminar"}</button>
    </form>
  );
}
