import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ClipboardList, ListChecks } from "lucide-react";
import { useMeetings, useStudents, useTasks } from "../../hooks/use-entities";
import styles from "./advisor-dashboard-page.module.css";

type StudentRow = {
  id: string;
  user?: {
    name?: string;
  };
  registrationNumber?: string;
  status?: string;
};

type MeetingRow = {
  id: string;
  studentId?: string;
  startsAt?: string;
  status?: string;
};

type TaskRow = {
  id: string;
  title?: string;
  studentId?: string;
  dueDate?: string;
  status?: string;
};

function formatDateTime(value?: string) {
  if (!value) return "-";
  const d = new Date(value);
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value?: string) {
  if (!value) return "-";
  const d = new Date(value);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function meetingStatusLabel(status?: string) {
  if (status === "SCHEDULED") return "Agendada";
  if (status === "COMPLETED") return "Concluída";
  if (status === "CANCELLED" || status === "CANCELED") return "Cancelada";
  return status ?? "-";
}

function taskStatusLabel(status?: string) {
  if (status === "PENDING") return "Pendente";
  if (status === "IN_PROGRESS") return "Em andamento";
  if (status === "DONE") return "Concluída";
  return status ?? "-";
}

function studentStatusLabel(status?: string) {
  if (status === "ACTIVE") return "Ativo";
  if (status === "ON_HOLD") return "Em espera";
  if (status === "COMPLETED") return "Concluído";
  return status ?? "-";
}

export function AdvisorDashboardPage() {
  const nowIso = useMemo(() => new Date().toISOString(), []);

  const students = useStudents({ page: 1, limit: 20, sortBy: "createdAt", sortOrder: "desc" });
  const meetingsScheduled = useMeetings({ status: "SCHEDULED", page: 1, limit: 1, sortBy: "startsAt", sortOrder: "asc" });
  const tasksPending = useTasks({ status: "PENDING", page: 1, limit: 1, sortBy: "dueDate", sortOrder: "asc" });
  const tasksDone = useTasks({ status: "DONE", page: 1, limit: 1, sortBy: "dueDate", sortOrder: "desc" });

  const upcomingMeetings = useMeetings({
    status: "SCHEDULED",
    from: nowIso,
    page: 1,
    limit: 5,
    sortBy: "startsAt",
    sortOrder: "asc",
  });

  const upcomingTasks = useTasks({
    dueFrom: nowIso,
    page: 1,
    limit: 5,
    sortBy: "dueDate",
    sortOrder: "asc",
  });

  const studentsRows = (students.data?.data ?? []) as StudentRow[];
  const upcomingMeetingRows = (upcomingMeetings.data?.data ?? []) as MeetingRow[];
  const upcomingTaskRows = (upcomingTasks.data?.data ?? []) as TaskRow[];

  const studentNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of studentsRows) {
      map.set(s.id, s.user?.name ?? s.registrationNumber ?? s.id);
    }
    return map;
  }, [studentsRows]);

  const isLoadingCards =
    students.isLoading || meetingsScheduled.isLoading || tasksPending.isLoading || tasksDone.isLoading;

  const isErrorCards =
    students.isError || meetingsScheduled.isError || tasksPending.isError || tasksDone.isError;

  const totalStudents = isLoadingCards ? "..." : students.data?.meta?.total ?? 0;
  const totalMeetingsScheduled = isLoadingCards ? "..." : meetingsScheduled.data?.meta?.total ?? 0;
  const totalTasksPending = isLoadingCards ? "..." : tasksPending.data?.meta?.total ?? 0;
  const totalTasksDone = isLoadingCards ? "..." : tasksDone.data?.meta?.total ?? 0;

  function meetingBadgeClass(status?: string) {
    if (status === "SCHEDULED") return styles.badgeAmber;
    if (status === "COMPLETED") return styles.badgeGreen;
    if (status === "CANCELLED" || status === "CANCELED") return styles.badgeRose;
    return styles.badgeNeutral;
  }

  function taskBadgeClass(status?: string) {
    if (status === "PENDING") return styles.badgeBlue;
    if (status === "IN_PROGRESS") return styles.badgeAmber;
    if (status === "DONE") return styles.badgeGreen;
    return styles.badgeNeutral;
  }

  function studentBadgeClass(status?: string) {
    if (status === "ACTIVE") return styles.badgeBlue;
    if (status === "ON_HOLD") return styles.badgeAmber;
    if (status === "COMPLETED") return styles.badgeGreen;
    return styles.badgeNeutral;
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Painel do Orientador</p>
          <h2 className={styles.title}>Acompanhamento dos orientandos e compromissos</h2>
        </div>
      </header>

      {isErrorCards ? (
        <p className={styles.errorBanner}>Não foi possível carregar os indicadores do dashboard.</p>
      ) : null}

      <section className={styles.summaryGrid} aria-label="Indicadores principais">
        <article className={`${styles.summaryCard} ${styles.summaryCardBlue}`}>
          <p className={styles.summaryLabel}>Total de orientandos</p>
          <p className={styles.summaryValue}>{totalStudents}</p>
          <span className={styles.summarySub}>Vinculados</span>
        </article>

        <article className={`${styles.summaryCard} ${styles.summaryCardAmber}`}>
          <p className={styles.summaryLabel}>Reuniões agendadas</p>
          <p className={styles.summaryValue}>{totalMeetingsScheduled}</p>
          <span className={styles.summarySub}>Próximas</span>
        </article>

        <article className={`${styles.summaryCard} ${styles.summaryCardRose}`}>
          <p className={styles.summaryLabel}>Tarefas pendentes</p>
          <p className={styles.summaryValue}>{totalTasksPending}</p>
          <span className={styles.summarySub}>Em aberto</span>
        </article>

        <article className={`${styles.summaryCard} ${styles.summaryCardGreen}`}>
          <p className={styles.summaryLabel}>Tarefas concluídas</p>
          <p className={styles.summaryValue}>{totalTasksDone}</p>
          <span className={styles.summarySub}>Finalizadas</span>
        </article>
      </section>

      <section className={styles.contentGrid}>
        <article className={`${styles.card} ${styles.fullWidth}`}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>Meus orientandos</h3>
              <p className={styles.cardSubtitle}>Nome, matrícula e status de acompanhamento</p>
            </div>
            <Link to="/advisor/students" className={styles.linkAction}>
              Ver todos
            </Link>
          </div>

          {students.isLoading ? (
            <p className={styles.statusText}>Carregando orientandos...</p>
          ) : students.isError ? (
            <p className={styles.errorText}>Erro ao carregar orientandos.</p>
          ) : studentsRows.length === 0 ? (
            <p className={styles.statusText}>Nenhum orientando vinculado.</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Matrícula</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentsRows.slice(0, 6).map((student) => (
                    <tr key={student.id}>
                      <td>{student.user?.name ?? "-"}</td>
                      <td>{student.registrationNumber ?? "-"}</td>
                      <td>
                        <span className={`${styles.badge} ${studentBadgeClass(student.status)}`}>
                          {studentStatusLabel(student.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Atalhos principais</h3>
          <p className={styles.cardSubtitle}>Ações rápidas para o dia a dia da orientação</p>

          <div className={styles.actionsGrid}>
            <Link to="/advisor/meetings/new" className={styles.actionLink}>
              <ClipboardList size={16} />
              Criar reunião
            </Link>

            <Link to="/advisor/tasks/new" className={styles.actionLink}>
              <ListChecks size={16} />
              Criar tarefa
            </Link>

            <Link to="/advisor/calendar" className={styles.actionLink}>
              <CalendarDays size={16} />
              Abrir calendário
            </Link>
          </div>
        </article>

        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Próximas reuniões</h3>
          <p className={styles.cardSubtitle}>Data, hora, aluno e status</p>

          {upcomingMeetings.isLoading ? (
            <p className={styles.statusText}>Carregando reuniões...</p>
          ) : upcomingMeetings.isError ? (
            <p className={styles.errorText}>Erro ao carregar reuniões.</p>
          ) : upcomingMeetingRows.length === 0 ? (
            <p className={styles.statusText}>Nenhuma reunião futura encontrada.</p>
          ) : (
            <ul className={styles.itemList}>
              {upcomingMeetingRows.map((meeting) => (
                <li key={meeting.id} className={styles.itemRow}>
                  <div className={styles.itemHeader}>
                    <strong>{studentNameById.get(meeting.studentId ?? "") ?? "Aluno não identificado"}</strong>
                    <span className={`${styles.badge} ${meetingBadgeClass(meeting.status)}`}>
                      {meetingStatusLabel(meeting.status)}
                    </span>
                  </div>
                  <p className={styles.itemMeta}>{formatDateTime(meeting.startsAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Tarefas com prazo próximo</h3>
          <p className={styles.cardSubtitle}>Título, aluno, prazo e status</p>

          {upcomingTasks.isLoading ? (
            <p className={styles.statusText}>Carregando tarefas...</p>
          ) : upcomingTasks.isError ? (
            <p className={styles.errorText}>Erro ao carregar tarefas.</p>
          ) : upcomingTaskRows.length === 0 ? (
            <p className={styles.statusText}>Nenhuma tarefa com prazo próximo encontrada.</p>
          ) : (
            <ul className={styles.itemList}>
              {upcomingTaskRows.map((task) => (
                <li key={task.id} className={styles.itemRow}>
                  <div className={styles.itemHeader}>
                    <strong>{task.title ?? "Sem título"}</strong>
                    <span className={`${styles.badge} ${taskBadgeClass(task.status)}`}>
                      {taskStatusLabel(task.status)}
                    </span>
                  </div>
                  <p className={styles.itemMeta}>
                    {studentNameById.get(task.studentId ?? "") ?? "Aluno não identificado"} • Prazo: {formatDate(task.dueDate)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
}
