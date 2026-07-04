import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { useAdvisors, useStudents } from "../../hooks/use-entities";
import { api } from "../../lib/api";
import styles from "./advisor-new-meeting-page.module.css";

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

function localDateTimeToDate(value: string) {
  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return null;

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  if (
    [year, month, day, hour, minute].some((item) => Number.isNaN(item)) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

function localDateTimeToIso(value: string) {
  const date = localDateTimeToDate(value);
  return date ? date.toISOString() : null;
}

export function AdvisorNewMeetingPage() {
  const navigate = useNavigate();

  const advisorsQ = useAdvisors({ page: 1, limit: 1, sortBy: "createdAt", sortOrder: "desc" });
  const studentsQ = useStudents({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" });

  const advisorId = ((advisorsQ.data?.data ?? [])[0] as AdvisorRow | undefined)?.id ?? "";
  const students = (studentsQ.data?.data ?? []) as StudentRow[];

  const [studentId, setStudentId] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [location, setLocation] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [minutes, setMinutes] = useState("");
  const [status, setStatus] = useState("SCHEDULED");
  const [message, setMessage] = useState<string | null>(null);
  const [messageError, setMessageError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLoadingRefs = advisorsQ.isLoading || studentsQ.isLoading;
  const hasRefError = advisorsQ.isError || studentsQ.isError;

  const canSubmit = useMemo(() => {
    if (!advisorId || !studentId || !startsAt) return false;
    if (isSubmitting) return false;
    const startsAtDate = localDateTimeToDate(startsAt);
    if (!startsAtDate) return false;

    if (endsAt) {
      const endsAtDate = localDateTimeToDate(endsAt);
      if (!endsAtDate || endsAtDate < startsAtDate) return false;
    }

    return true;
  }, [advisorId, studentId, startsAt, endsAt, isSubmitting]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setMessageError(false);

    if (!advisorId) {
      setMessage("Não foi possível identificar o orientador logado.");
      setMessageError(true);
      return;
    }

    const startsAtIso = localDateTimeToIso(startsAt);
    const endsAtIso = endsAt ? localDateTimeToIso(endsAt) : null;

    if (!startsAtIso) {
      setMessage("Data/hora inicial inválida.");
      setMessageError(true);
      return;
    }

    if (endsAt && !endsAtIso) {
      setMessage("Data/hora final inválida.");
      setMessageError(true);
      return;
    }

    if (endsAtIso && new Date(endsAtIso) < new Date(startsAtIso)) {
      setMessage("A data final não pode ser menor que a data inicial.");
      setMessageError(true);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/meetings", {
        advisorId,
        studentId,
        startsAt: startsAtIso,
        ...(endsAtIso ? { endsAt: endsAtIso } : {}),
        ...(location.trim() ? { location: location.trim() } : {}),
        ...(meetingLink.trim() ? { meetingLink: meetingLink.trim() } : {}),
        ...(minutes.trim() ? { minutes: minutes.trim() } : {}),
        status,
      });

      setMessage("Reunião criada com sucesso.");
      setMessageError(false);
      setStudentId("");
      setStartsAt("");
      setEndsAt("");
      setLocation("");
      setMeetingLink("");
      setMinutes("");
      setStatus("SCHEDULED");

      setTimeout(() => navigate("/advisor/meetings"), 600);
    } catch {
      setMessage("Falha ao criar reunião. Verifique os dados e tente novamente.");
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
          <h2 className={styles.title}>Criar reunião</h2>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>Novo agendamento</h3>
            <p className={styles.cardSubtitle}>Preencha os dados da reunião com seu orientando.</p>
          </div>
          <Link to="/advisor/meetings" className={styles.backLink}>
            <ArrowLeft size={16} />
            Voltar para reuniões
          </Link>
        </div>

        {isLoadingRefs ? <p className={styles.statusText}>Carregando dados de referência...</p> : null}
        {hasRefError ? <p className={styles.errorText}>Não foi possível carregar alunos/orientador.</p> : null}

        <form onSubmit={onSubmit} className={styles.form}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Aluno</label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className={styles.input}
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

          <div className={styles.row2}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Início</label>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Fim (opcional)</label>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.row2}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Local (opcional)</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={styles.input}
                maxLength={180}
                placeholder="Sala 101, bloco A..."
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Link da reunião (opcional)</label>
              <input
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                className={styles.input}
                maxLength={500}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={styles.input}>
              <option value="SCHEDULED">Agendada</option>
              <option value="COMPLETED">Concluída</option>
              <option value="CANCELED">Cancelada</option>
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Ata (opcional)</label>
            <textarea
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className={styles.textarea}
              placeholder="Resumo da reunião..."
            />
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.submitButton} disabled={!canSubmit}>
              <Save size={16} />
              {isSubmitting ? "Salvando..." : "Salvar reunião"}
            </button>
          </div>

          {message ? (
            <p className={messageError ? styles.errorText : styles.successText}>{message}</p>
          ) : null}
        </form>
      </section>
    </div>
  );
}
