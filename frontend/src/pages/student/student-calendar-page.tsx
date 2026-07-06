import { useMeetings, useTasks } from "../../hooks/use-entities";
import { statusLabel } from "../../lib/status";
import styles from "./student-calendar-page.module.css";
import { CalendarDays, CheckCircle2, Clock3, Flag, Tag, ClipboardList, Info, XCircle } from "lucide-react";

type TimelineItem = {
  id: string;
  kind: "meeting" | "task";
  date: string;
  status?: string;
  title: string;
  subtitle: string;
};

function isDone(status?: string) {
  const s = String(status ?? "").toUpperCase();
  return s === "COMPLETED" || s === "DONE";
}

function monthShort(dateIso: string) {
  return new Date(dateIso).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "").toUpperCase();
}

function dayNumber(dateIso: string) {
  return new Date(dateIso).toLocaleDateString("pt-BR", { day: "2-digit" });
}

function yearNumber(dateIso: string) {
  return new Date(dateIso).toLocaleDateString("pt-BR", { year: "numeric" });
}

function timeLabel(dateIso: string) {
  return new Date(dateIso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function statusClass(status?: string) {
  const s = String(status ?? "").toUpperCase();
  if (s === "COMPLETED" || s === "DONE") return styles.badgeSuccess;
  if (s === "SCHEDULED" || s === "IN_PROGRESS") return styles.badgeInfo;
  if (s === "CANCELED" || s === "CANCELLED") return styles.badgeDanger;
  return styles.badgeNeutral;
}

function statusIcon(status?: string) {
  const s = String(status ?? "").toUpperCase();
  if (s === "COMPLETED" || s === "DONE") return <CheckCircle2 size={15} />;
  if (s === "SCHEDULED" || s === "IN_PROGRESS") return <Clock3 size={15} />;
  if (s === "CANCELED" || s === "CANCELLED") return <XCircle size={15} />;
  return <Flag size={15} />;
}

function accentClass(kind: TimelineItem["kind"], status?: string) {
  if (kind === "task" || isDone(status)) return styles.cardAccentSuccess;
  return styles.cardAccentInfo;
}

export function StudentCalendarPage() {
  const meetings = useMeetings({ limit: 100, sortBy: "startsAt", sortOrder: "desc" });
  const tasks = useTasks({ limit: 100, sortBy: "dueDate", sortOrder: "desc" });

  const timeline: TimelineItem[] = [
    ...(meetings.data?.data ?? []).map((item, idx) => ({
      id: `meeting-${item.id ?? idx}`,
      kind: "meeting" as const,
      date: String(item.startsAt ?? new Date().toISOString()),
      status: String(item.status ?? ""),
      title: "Reunião",
      subtitle: String(item.location ?? item.meetingLink ?? "Sem local"),
    })),
    ...(tasks.data?.data ?? []).map((item, idx) => ({
      id: `task-${item.id ?? idx}`,
      kind: "task" as const,
      date: String(item.dueDate ?? new Date().toISOString()),
      status: String(item.status ?? ""),
      title: "Tarefa",
      subtitle: String(item.title ?? "Entrega"),
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (meetings.isLoading || tasks.isLoading) {
    return <p className="text-sm text-slate-500">Carregando calendário...</p>;
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h2 className={styles.title}>Calendário</h2>
        <p className={styles.subtitle}>Visualize seus compromissos, reuniões e tarefas em ordem cronológica.</p>
      </header>

      <section className={styles.timeline}>
        {timeline.map((item) => (
          <article key={item.id} className={styles.timelineRow}>
            <div className={styles.iconCol}>
              <span className={styles.circleIcon}>
                {item.kind === "meeting" ? <CalendarDays size={16} /> : <ClipboardList size={16} />}
              </span>
              <span className={styles.line} />
            </div>

            <div className={styles.dateCol}>
              <div className={styles.day}>{dayNumber(item.date)}</div>
              <div className={styles.month}>{monthShort(item.date)}</div>
              <div className={styles.year}>{yearNumber(item.date)}</div>
            </div>

            <div className={styles.timeCol}>{timeLabel(item.date)}</div>

            <div className={`${styles.card} ${accentClass(item.kind, item.status)}`}>
              <span className={`${styles.badge} ${statusClass(item.status)}`}>
                {statusIcon(item.status)}
                {statusLabel(item.status)}
              </span>

              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardSubtitle}>{item.subtitle}</p>

              {item.kind === "task" ? (
                <div className={styles.metaRow}>
                  <div className={styles.metaItem}>
                    <Tag size={15} />
                    <div>
                      <span className={styles.metaLabel}>Tipo</span>
                      <span className={styles.metaValue}>Tarefa</span>
                    </div>
                  </div>
                  <div className={styles.metaItem}>
                    <Flag size={15} />
                    <div>
                      <span className={styles.metaLabel}>Prioridade</span>
                      <span className={styles.metaValue}>Média</span>
                    </div>
                  </div>
                  <div className={styles.metaItem}>
                    <Clock3 size={15} />
                    <div>
                      <span className={styles.metaLabel}>Status</span>
                      <span className={styles.metaValue}>{statusLabel(item.status)}</span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </section>

      <div className={styles.footerInfo}>
        <Info size={14} />
        Os horários exibidos estão no fuso horário UTC.
      </div>
    </div>
  );
}
