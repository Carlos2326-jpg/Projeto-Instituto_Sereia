export function Badge({ children, status }) {
  let variant = "neutral";

  if (status === "Ativo") variant = "success";
  if (status === "Inativo") variant = "danger";
  // Falecido continua como neutral por padrão

  return <span className={`badge badge-${variant}`}>{children}</span>;
}
