import { DataTable } from "../../components/ui/table";
import { useMeetings } from "../../hooks/use-entities";
import { CalendarDays, MapPin, Clock } from "lucide-react";
import styles from "./student-meetings-page.module.css";
import { statusLabel } from "../../lib/status";

function formatDateTime(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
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

export function StudentMeetingsPage() {
  const { data, isLoading } = useMeetings({ limit: 100, sortBy: "startsAt", sortOrder: "desc" });

  if (isLoading) {
    return <p className="text-sm text-slate-500">Carregando reuniões...</p>;
  }

  const rows = data?.data ?? [];

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <h2 className={styles.title}>Minhas reuniões</h2>
          <p className={styles.subtitle}>Acompanhe suas reuniões agendadas e seus respectivos status.</p>
        </div>
      </header>

      <div className={styles.card}>
        <div className={styles.tableWrapper}>
          <DataTable
            columns={[
              {
                key: "startsAt",
                label: (
                  <div className={styles.headerCell}>
                    <CalendarDays size={14} />
                    <span style={{ marginLeft: 8 }}>Data</span>
                  </div>
                ),
                render: (row: any) => (
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div className={styles.rowIcon}>
                      <CalendarDays size={14} />
                    </div>
                    <div className={styles.rowDate}>
                      <div className={styles.rowDateMain}>{row.startsAt ? new Date(row.startsAt).toISOString() : "-"}</div>
                      <div className={styles.rowDateSub}>{formatDateTime(row.startsAt)}</div>
                    </div>
                  </div>
                ),
              },
              {
                key: "location",
                label: (
                  <div className={styles.headerCell}>
                    <MapPin size={14} />
                    <span style={{ marginLeft: 8 }}>Local</span>
                  </div>
                ),
                render: (row: any) => <div className={styles.locationCell}>{row.location ?? row.meetingLink ?? "Sem local"}</div>,
              },
              {
                key: "status",
                label: (
                  <div className={styles.headerCell}>
                    <Clock size={14} />
                    <span style={{ marginLeft: 8 }}>Status</span>
                  </div>
                ),
                render: (row: any) => (
                  <span className={`${styles.statusBadge} ${statusClass(row.status)}`}>{statusLabel(row.status)}</span>
                ),
              },
            ]}
            rows={rows}
          />
        </div>
      </div>

      <div className={styles.note}>
        <div className={styles.noteChip}>Os horários exibidos estão no fuso horário UTC.</div>
      </div>
    </div>
  );
}
