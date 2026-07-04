export function statusLabel(status?: string) {
  if (!status) return "-";
  switch (status) {
    case "SCHEDULED":
      return "Agendada";
    case "COMPLETED":
      return "Concluída";
    case "DONE":
      return "Concluída";
    case "CANCELLED":
      return "Cancelada";
    case "CANCELED":
      return "Cancelada";
    case "IN_PROGRESS":
      return "Em andamento";
    case "PENDING":
      return "Pendente";
    default:
      return status;
  }
}
