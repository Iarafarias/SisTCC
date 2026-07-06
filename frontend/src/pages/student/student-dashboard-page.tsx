import { Link } from "react-router-dom";
import { CalendarDays, CalendarCheck2, CheckSquare, ChevronRight, ListChecks } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useMeetings, useTasks } from "../../hooks/use-entities";
import { statusLabel } from "../../lib/status";
import { api } from "../../lib/api";
import styles from "./student-dashboard-page.module.css";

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
  if (status === "COMPLETED" || status === "DONE") return styles.statusOk;
  if (status === "SCHEDULED" || status === "IN_PROGRESS") return styles.statusInfo;
  if (status === "CANCELED" || status === "CANCELLED") return styles.statusDanger;
  return styles.statusNeutral;
}

export function StudentDashboardPage() {
  const meetingsQ = useMeetings({ limit: 50, sortBy: "startsAt", sortOrder: "asc" });
  const tasksQ = useTasks({ limit: 50, sortBy: "dueDate", sortOrder: "asc" });

  const meetings = (meetingsQ.data?.data ?? []) as any[];
  const tasks = (tasksQ.data?.data ?? []) as any[];

  const now = new Date().toISOString();
  const upcomingMeetings = meetings
    .filter((m) => m.startsAt && m.startsAt > now)
    .slice(0, 3);

  function isCompleted(status?: string) {
    const s = String(status ?? "").toUpperCase();
    return s === "COMPLETED" || s === "DONE";
  }

  const pendingTasks = tasks.filter((t) => !isCompleted(t.status)).slice(0, 5);

  const pendingCount = tasks.filter((t) => !isCompleted(t.status)).length;
  const upcomingCount = meetings.filter((m) => m.startsAt && m.startsAt > now).length;
  const queryClient = useQueryClient();

  const compactCalendarEntries = [
    ...meetings.map((m) => ({
      id: `meeting-${m.id}`,
      date: m.startsAt ?? new Date().toISOString(),
      title: `Reunião: ${statusLabel(m.status)}`,
      subtitle: m.location ?? m.meetingLink ?? "Sem local",
      status: m.status,
    })),
    ...tasks.map((t) => ({
      id: `task-${t.id}`,
      date: t.dueDate ?? new Date().toISOString(),
      title: `Tarefa: ${t.title ?? "Sem título"}`,
      subtitle: statusLabel(t.status),
      status: t.status,
    })),
  ]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  async function markTaskCompleted(taskId?: string) {
    if (!taskId) return;
    try {
      await api.patch(`/tasks/${taskId}`, { status: "COMPLETED" });
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
    } catch (e) {
      // ignore for now
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Olá, Aluno! 👋</p>
          <h3 className={styles.title}>Seu painel</h3>
        </div>
      </header>

      <section className={styles.kpis}>
        <article className={styles.kpiCard}>
          <div className={`${styles.cardIcon} ${styles.cardIconBlue}`}><ListChecks size={18} /></div>
          <div className={styles.kpiCopy}>
            <p className={styles.cardLabel}>Tarefas pendentes</p>
            <p className={styles.cardValue}>{pendingCount}</p>
            <Link to="/student/tasks" className={styles.cardLink}>Ver tarefas <ChevronRight size={14} /></Link>
          </div>
          <CheckSquare className={styles.kpiGhost} size={44} />
        </article>

        <article className={styles.kpiCard}>
          <div className={`${styles.cardIcon} ${styles.cardIconGreen}`}><CalendarDays size={18} /></div>
          <div className={styles.kpiCopy}>
            <p className={styles.cardLabel}>Próximas reuniões</p>
            <p className={styles.cardValue}>{upcomingCount}</p>
            <Link to="/student/meetings" className={styles.cardLink}>Ver reuniões <ChevronRight size={14} /></Link>
          </div>
          <CalendarCheck2 className={styles.kpiGhostGreen} size={44} />
        </article>
      </section>

      <section className={styles.sectionRow}>
        <article className={styles.listCard}>
          <div className={styles.listHeader}>
            <div className={styles.listTitleWrap}>
              <span className={`${styles.cardIcon} ${styles.cardIconBlueSmall}`}><CalendarDays size={16} /></span>
              <h3 className={styles.listTitle}>Próximas reuniões</h3>
            </div>
            <Link to="/student/meetings" className={styles.headerLink}>Ver todas <ChevronRight size={15} /></Link>
          </div>

          <ul className={styles.list}>
            {upcomingMeetings.length === 0 ? (
              <li className={styles.empty}>Nenhuma reunião agendada.</li>
            ) : (
              upcomingMeetings.map((m) => (
                <li key={m.id} className={styles.listItem}>
                  <div>
                    <strong>{formatDateTime(m.startsAt)}</strong>
                    <div className={styles.muted}>{m.location ?? m.meetingLink ?? "Sem local"}</div>
                  </div>
                  <div className={styles.itemActions}>
                    <span className={`${styles.itemStatus} ${statusClass(m.status)}`}>{statusLabel(m.status)}</span>
                    {m.meetingLink ? (
                      <a className={styles.actionButton} href={m.meetingLink} target="_blank" rel="noreferrer">Entrar</a>
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </article>

        <article className={styles.listCard}>
          <div className={styles.listHeader}>
            <div className={styles.listTitleWrap}>
              <span className={`${styles.cardIcon} ${styles.cardIconGreenSmall}`}><ListChecks size={16} /></span>
              <h3 className={styles.listTitle}>Tarefas prioritárias</h3>
            </div>
            <Link to="/student/tasks" className={styles.headerLink}>Ver todas <ChevronRight size={15} /></Link>
          </div>

          <ul className={styles.list}>
            {pendingTasks.length === 0 ? (
              <li className={styles.empty}>Nenhuma tarefa pendente.</li>
            ) : (
              pendingTasks.map((t) => (
                <li key={t.id} className={styles.listItem}>
                  <div>
                    <strong>{t.title ?? "Sem título"}</strong>
                    <div className={styles.muted}>{formatDateTime(t.dueDate)}</div>
                  </div>
                  <div className={styles.itemActions}>
                    <span className={`${styles.itemStatus} ${statusClass(t.status)}`}>{statusLabel(t.status)}</span>
                    {!isCompleted(t.status) ? (
                      <button className={styles.actionButton} onClick={() => markTaskCompleted(t.id)}>
                        Marcar concluída
                      </button>
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </article>

        <article className={styles.listCard}>
          <div className={styles.listHeader}>
            <div className={styles.listTitleWrap}>
              <span className={`${styles.cardIcon} ${styles.cardIconPurpleSmall}`}><CalendarDays size={16} /></span>
              <h3 className={styles.listTitle}>Calendário</h3>
            </div>
            <Link to="/student/calendar" className={styles.headerLink}>Ver calendário <ChevronRight size={15} /></Link>
          </div>

          {compactCalendarEntries.length === 0 ? (
            <p className={styles.empty}>Nenhum evento no calendário.</p>
          ) : (
            <ol className={styles.timeline}>
              {compactCalendarEntries.map((entry) => (
                <li key={entry.id} className={styles.timelineItem}>
                  <div className={styles.timelineDate}>{formatDateTime(entry.date)}</div>
                  <div className={styles.timelineTitle}>{entry.title}</div>
                  <div className={styles.timelineSubtitle}>{entry.subtitle}</div>
                  <div className={`${styles.timelineStatus} ${statusClass(entry.status)}`}>{statusLabel(entry.status)}</div>
                </li>
              ))}
            </ol>
          )}

          <Link to="/student/calendar" className={styles.calendarFooterLink}>
            <CalendarDays size={16} />
            Ver calendário completo
          </Link>
        </article>
      </section>
    </div>
  );
}
 
