import { useMemo } from "react";
import { useMeetings, useStudents } from "../../hooks/use-entities";
import styles from "./advisor-calendar-page.module.css";

type MeetingRow = {
  id?: string;
  studentId?: string;
  startsAt?: string;
  location?: string;
  status?: string;
  student?: {
    user?: {
      name?: string;
    };
  };
};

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

function meetingStatusLabel(status?: string) {
  if (status === "SCHEDULED") return "Agendada";
  if (status === "COMPLETED") return "Concluída";
  if (status === "CANCELLED" || status === "CANCELED") return "Cancelada";
  return status ?? "-";
}

function meetingStatusBadge(status?: string) {
  if (status === "SCHEDULED") return styles.badgeAmber;
  if (status === "COMPLETED") return styles.badgeGreen;
  if (status === "CANCELLED" || status === "CANCELED") return styles.badgeRose;
  return styles.badgeNeutral;
}

export function AdvisorCalendarPage() {
  const { data, isLoading, isError } = useMeetings({
    page: 1,
    limit: 20,
    sortBy: "startsAt",
    sortOrder: "asc",
  });
  const studentsQ = useStudents({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" });

  const meetings = (data?.data ?? []) as MeetingRow[];
  const studentNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const student of studentsQ.data?.data ?? []) {
      const row = student as {
        id?: string;
        user?: { name?: string };
        registrationNumber?: string;
      };
      if (!row.id) continue;
      map.set(row.id, row.user?.name ?? row.registrationNumber ?? row.id);
    }
    return map;
  }, [studentsQ.data?.data]);

  function resolveStudentName(meeting: MeetingRow) {
    if (meeting.student?.user?.name) return meeting.student.user.name;
    if (meeting.studentId) return studentNameById.get(meeting.studentId) ?? "-";
    return "-";
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Orientador</p>
          <h2 className={styles.title}>Calendário de reuniões</h2>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>Próximos encontros</h3>
            <p className={styles.cardSubtitle}>Visualize data, aluno, local e situação das reuniões.</p>
          </div>
          <span className={styles.countPill}>{meetings.length} reunião(ões)</span>
        </div>

        {isLoading ? <p className={styles.statusText}>Carregando calendário...</p> : null}
        {isError ? <p className={styles.errorText}>Não foi possível carregar o calendário.</p> : null}

        {!isLoading && !isError ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Data e hora</th>
                  <th>Aluno</th>
                  <th>Local</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {meetings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className={styles.emptyCell}>
                      Nenhuma reunião encontrada.
                    </td>
                  </tr>
                ) : (
                  meetings.map((meeting, idx) => (
                    <tr key={meeting.id ?? String(idx)}>
                      <td>{formatDateTime(meeting.startsAt)}</td>
                      <td className={styles.nameCell}>{resolveStudentName(meeting)}</td>
                      <td>{meeting.location ?? "Sem local definido"}</td>
                      <td>
                        <span className={`${styles.badge} ${meetingStatusBadge(meeting.status)}`}>
                          {meetingStatusLabel(meeting.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
