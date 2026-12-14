interface StatusBadgeProps {
  status: string;
}

const statusLabels: Record<string, string> = {
  active: "Ativo",
  open: "Aberto",
  in_progress: "Em andamento",
  delayed: "Atrasado",
  completed: "Concluído",
  inactive: "Inativo",
};

function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${status.replace(/[^a-z0-9_-]/gi, "")}`}>
      {statusLabels[status] ?? status}
    </span>
  );
}

export default StatusBadge;
