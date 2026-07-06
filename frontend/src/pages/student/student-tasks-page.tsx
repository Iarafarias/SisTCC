import { DataTable } from "../../components/ui/table";
import { useTasks } from "../../hooks/use-entities";
import styles from "./student-tasks-page.module.css";
import { statusLabel } from "../../lib/status";
import { CalendarDays, CheckCircle2, ClipboardList, Clock3, Flag } from "lucide-react";

function formatDate(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusClass(status?: string) {
  const s = String(status ?? "").toUpperCase();
  if (s === "COMPLETED" || s === "DONE") return styles.statusOk;
  if (s === "SCHEDULED" || s === "IN_PROGRESS") return styles.statusInfo;
  if (s === "CANCELED" || s === "CANCELLED") return styles.statusDanger;
  return styles.statusNeutral;
}

export function StudentTasksPage() {
  const { data, isLoading } = useTasks({ limit: 100, sortBy: "dueDate", sortOrder: "asc" });

  if (isLoading) {
    return <p className="text-sm text-slate-500">Carregando tarefas...</p>;
  }

  const rows = data?.data ?? [];

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <h2 className={styles.title}>Minhas tarefas</h2>
          <p className={styles.subtitle}>Acompanhe suas tarefas, prazos e o status de conclusão.</p>
        </div>
      </header>

      <div className={styles.card}>
        <div className={styles.tableWrapper}>
          <DataTable
            columns={[
              {
                key: "title",
                label: (
                  <span className={styles.headerLabel}>
                    <ClipboardList size={16} />
                    Título
                  </span>
                ),
                render: (row: any) => (
                  <div className={styles.titleCell}>
                    <span className={styles.titleIconWrap}>
                      <ClipboardList size={16} />
                    </span>
                    <div>
                      <div className={styles.taskTitle}>{row.title ?? "Sem título"}</div>
                      {row.description ? <div className={styles.taskDesc}>{row.description}</div> : null}
                    </div>
                  </div>
                ),
              },
              {
                key: "dueDate",
                label: (
                  <span className={styles.headerLabel}>
                    <CalendarDays size={16} />
                    Prazo
                  </span>
                ),
                render: (row: any) => (
                  <div className={styles.dueDateWrap}>
                    <span className={styles.dueDateChip}>
                      <CalendarDays size={14} />
                      {formatDate(row.dueDate)}
                    </span>
                    <div className={styles.dueDateSub}>
                      <Clock3 size={14} />
                      {formatTime(row.dueDate)}
                    </div>
                  </div>
                ),
              },
              {
                key: "status",
                label: (
                  <span className={styles.headerLabel}>
                    <Flag size={16} />
                    Status
                  </span>
                ),
                render: (row: any) => (
                  <span className={`${styles.statusBadge} ${statusClass(row.status)}`}>
                    <CheckCircle2 size={14} />
                    {statusLabel(row.status)}
                  </span>
                ),
              },
            ]}
            rows={rows}
          />
        </div>
      </div>
    </div>
  );
}
