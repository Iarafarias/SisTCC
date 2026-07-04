import styles from "./advisor-students-page.module.css";
import { useStudents } from "../../hooks/use-entities";

type StudentRow = {
  id: string;
  registrationNumber?: string | null;
  tccTitle?: string | null;
  status?: string | null;
  user?: {
    name?: string | null;
    email?: string | null;
  };
};

function statusLabel(status?: string | null) {
  if (status === "ACTIVE") return "Ativo";
  if (status === "ON_HOLD") return "Em espera";
  if (status === "COMPLETED") return "Concluído";
  return status ?? "-";
}

function statusBadgeClass(status?: string | null) {
  if (status === "ACTIVE") return styles.badgeGreen;
  if (status === "ON_HOLD") return styles.badgeAmber;
  if (status === "COMPLETED") return styles.badgeBlue;
  return styles.badgeNeutral;
}

export function AdvisorStudentsPage() {
  const { data, isLoading, isError } = useStudents({ page: 1, limit: 20 });
  const rows = (data?.data ?? []) as StudentRow[];

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.statusText}>Carregando orientandos...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={styles.page}>
        <p className={styles.errorText}>Não foi possível carregar seus orientandos.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Orientador</p>
          <h2 className={styles.title}>Meus orientandos</h2>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>Lista de alunos</h3>
            <p className={styles.cardSubtitle}>Acompanhe matrícula, tema de TCC e status atual.</p>
          </div>
          <span className={styles.countPill}>{rows.length} aluno(s)</span>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Aluno</th>
                <th>Email</th>
                <th>Matrícula</th>
                <th>Título do TCC</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className={styles.emptyCell}>
                    Nenhum orientando encontrado.
                  </td>
                </tr>
              ) : (
                rows.map((student) => (
                  <tr key={student.id}>
                    <td className={styles.nameCell}>{student.user?.name ?? "-"}</td>
                    <td>{student.user?.email ?? "-"}</td>
                    <td>{student.registrationNumber ?? "-"}</td>
                    <td>{student.tccTitle ?? "Não informado"}</td>
                    <td>
                      <span className={`${styles.badge} ${statusBadgeClass(student.status)}`}>
                        {statusLabel(student.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
