import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { useAuth } from "../../features/auth/auth-context";
import { useAdvisors, useStudents } from "../../hooks/use-entities";
import { api } from "../../lib/api";
import styles from "./advisor-new-task-page.module.css";

type AdvisorRow = {
  id?: string;
};

type StudentRow = {
  id?: string;
  registrationNumber?: string;
  user?: {
    name?: string;
  };
};

export function AdvisorNewTaskPage() {
  const { user } = useAuth();

  const advisorsQ = useAdvisors({ page: 1, limit: 10, userId: user?.userId });
  const studentsQ = useStudents({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" });

  const advisorId = ((advisorsQ.data?.data ?? [])[0] as AdvisorRow | undefined)?.id ?? "";
  const students = (studentsQ.data?.data ?? []) as StudentRow[];

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [studentId, setStudentId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("PENDING");
  const [message, setMessage] = useState<string | null>(null);
  const [messageError, setMessageError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLoadingRefs = advisorsQ.isLoading || studentsQ.isLoading;
  const hasRefError = advisorsQ.isError || studentsQ.isError;

  const canSubmit = useMemo(() => {
    if (!advisorId || !studentId || !title.trim() || !description.trim() || !dueDate) return false;
    if (isLoadingRefs || hasRefError || isSubmitting) return false;
    return true;
  }, [advisorId, studentId, title, description, dueDate, isLoadingRefs, hasRefError, isSubmitting]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setMessageError(false);

    if (!advisorId) {
      setMessage("Não foi possível identificar o orientador logado.");
      setMessageError(true);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/tasks", { title, description, advisorId, studentId, dueDate, status });
      setMessage("Tarefa criada com sucesso.");
      setMessageError(false);
      setTitle("");
      setDescription("");
      setStudentId("");
      setDueDate("");
      setStatus("PENDING");
    } catch {
      setMessage("Falha ao criar tarefa. Verifique os dados e tente novamente.");
      setMessageError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Orientador</p>
          <h2 className={styles.title}>Criar tarefa</h2>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>Nova tarefa</h3>
            <p className={styles.cardSubtitle}>Defina prazo, aluno e detalhes da atividade.</p>
          </div>
          <Link to="/advisor/dashboard" className={styles.backLink}>
            <ArrowLeft size={16} />
            Voltar
          </Link>
        </div>

        {isLoadingRefs ? <p className={styles.statusText}>Carregando dados de referência...</p> : null}
        {hasRefError ? <p className={styles.errorText}>Não foi possível carregar alunos/orientador.</p> : null}

        <form onSubmit={onSubmit} className={styles.form}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Título</label>
            <input
              className={styles.input}
              placeholder="Ex.: Revisar capítulo 1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Descrição</label>
            <textarea
              className={styles.textarea}
              placeholder="Detalhes da tarefa..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className={styles.row2}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Orientador</label>
              <input className={styles.input} value={advisorId ? "Orientador logado" : "Não identificado"} disabled />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Aluno</label>
              <select
                className={styles.input}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                disabled={isLoadingRefs || hasRefError}
              >
                <option value="">Selecione</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.user?.name ?? student.registrationNumber ?? "Aluno"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.row2}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Prazo</label>
              <input type="date" className={styles.input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Status</label>
              <select className={styles.input} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="PENDING">Pendente</option>
                <option value="IN_PROGRESS">Em andamento</option>
                <option value="DONE">Concluída</option>
              </select>
            </div>
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.submitButton} disabled={!canSubmit}>
              <Save size={16} />
              {isSubmitting ? "Salvando..." : "Salvar tarefa"}
            </button>
          </div>

          {message ? <p className={messageError ? styles.errorText : styles.successText}>{message}</p> : null}
        </form>
      </section>
    </div>
  );
}
