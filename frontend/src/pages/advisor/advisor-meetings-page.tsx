import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Save, Search, Trash2 } from "lucide-react";
import { useMeetings, useStudents } from "../../hooks/use-entities";
import { api } from "../../lib/api";
import styles from "./advisor-meetings-page.module.css";

type MeetingRow = {
  id?: string;
  studentId?: string;
  startsAt?: string;
  endsAt?: string;
  location?: string;
  meetingLink?: string;
  status?: string;
  minutes?: string | null;
  student?: {
    user?: {
      name?: string;
    };
  };
};

type StudentRow = {
  id?: string;
  registrationNumber?: string;
  user?: {
    name?: string;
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

export function AdvisorMeetingsPage() {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<string>("");
  const [studentId, setStudentId] = useState<string>("");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [params, setParams] = useState<Record<string, string | number>>({
    page: 1,
    limit: 20,
    sortBy: "startsAt",
    sortOrder: "asc",
  });

  const [selectedMeeting, setSelectedMeeting] = useState<MeetingRow | null>(null);
  const [editStartsAt, setEditStartsAt] = useState("");
  const [editEndsAt, setEditEndsAt] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editMeetingLink, setEditMeetingLink] = useState("");
  const [editMinutes, setEditMinutes] = useState("");
  const [editStatus, setEditStatus] = useState("SCHEDULED");
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [modalMessageError, setModalMessageError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data, isLoading, isError } = useMeetings(params);
  const studentsQ = useStudents({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" });

  const meetings = (data?.data ?? []) as MeetingRow[];
  const students = (studentsQ.data?.data ?? []) as StudentRow[];

  const studentNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const student of students) {
      if (!student.id) continue;
      map.set(student.id, student.user?.name ?? student.registrationNumber ?? student.id);
    }
    return map;
  }, [students]);

  function meetingStatusBadge(status?: string) {
    if (status === "SCHEDULED") return styles.badgeAmber;
    if (status === "COMPLETED") return styles.badgeGreen;
    if (status === "CANCELLED" || status === "CANCELED") return styles.badgeRose;
    return styles.badgeNeutral;
  }

  function resolveStudentName(meeting: MeetingRow) {
    if (meeting.student?.user?.name) return meeting.student.user.name;
    if (meeting.studentId) return studentNameById.get(meeting.studentId) ?? "-";
    return "-";
  }

  function isoToLocalDateTime(iso?: string) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  function localDateTimeToIso(value: string) {
    const [datePart, timePart] = value.split("T");
    if (!datePart || !timePart) return null;
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    if ([year, month, day, hour, minute].some((n) => Number.isNaN(n))) return null;
    return new Date(year, month - 1, day, hour, minute, 0, 0).toISOString();
  }

  function openMeetingModal(meeting: MeetingRow) {
    setSelectedMeeting(meeting);
    setEditStartsAt(isoToLocalDateTime(meeting.startsAt));
    setEditEndsAt(isoToLocalDateTime(meeting.endsAt ?? undefined));
    setEditLocation(meeting.location ?? "");
    setEditMeetingLink(meeting.meetingLink ?? "");
    setEditMinutes(meeting.minutes ?? "");
    setEditStatus(meeting.status ?? "SCHEDULED");
    setModalMessage(null);
    setModalMessageError(false);
    setIsSaving(false);
    setIsDeleting(false);
  }

  function closeMeetingModal() {
    setSelectedMeeting(null);
    setModalMessage(null);
    setModalMessageError(false);
    setIsSaving(false);
    setIsDeleting(false);
  }

  async function saveMeeting(e: FormEvent) {
    e.preventDefault();
    setModalMessage(null);
    setModalMessageError(false);

    if (!selectedMeeting?.id) {
      setModalMessage("Reunião inválida para edição.");
      setModalMessageError(true);
      return;
    }

    const startsAtIso = localDateTimeToIso(editStartsAt);
    const endsAtIso = editEndsAt ? localDateTimeToIso(editEndsAt) : null;

    if (!startsAtIso) {
      setModalMessage("Data/hora inicial inválida.");
      setModalMessageError(true);
      return;
    }

    if (endsAtIso && new Date(endsAtIso) < new Date(startsAtIso)) {
      setModalMessage("A data final não pode ser menor que a data inicial.");
      setModalMessageError(true);
      return;
    }

    setIsSaving(true);
    try {
      await api.patch(`/meetings/${selectedMeeting.id}`, {
        startsAt: startsAtIso,
        ...(endsAtIso ? { endsAt: endsAtIso } : {}),
        ...(editLocation.trim() ? { location: editLocation.trim() } : {}),
        ...(editMeetingLink.trim() ? { meetingLink: editMeetingLink.trim() } : {}),
        ...(editMinutes.trim() ? { minutes: editMinutes.trim() } : {}),
        status: editStatus,
      });

      await queryClient.invalidateQueries({ queryKey: ["meetings"] });
      setModalMessage("Reunião atualizada com sucesso.");
      setModalMessageError(false);
    } catch {
      setModalMessage("Falha ao atualizar reunião.");
      setModalMessageError(true);
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteMeeting() {
    if (!selectedMeeting?.id) {
      setModalMessage("Reunião inválida para remoção.");
      setModalMessageError(true);
      return;
    }

    const confirmed = window.confirm("Deseja realmente excluir esta reunião?");
    if (!confirmed) return;

    setModalMessage(null);
    setModalMessageError(false);
    setIsDeleting(true);

    try {
      await api.delete(`/meetings/${selectedMeeting.id}`);
      await queryClient.invalidateQueries({ queryKey: ["meetings"] });
      closeMeetingModal();
    } catch {
      setModalMessage("Falha ao excluir reunião.");
      setModalMessageError(true);
      setIsDeleting(false);
    }
  }

  function applyFilters() {
    setParams({
      page: 1,
      limit: 20,
      sortBy: "startsAt",
      sortOrder: "asc",
      ...(status ? { status } : {}),
      ...(studentId ? { studentId } : {}),
      ...(fromDate ? { from: new Date(`${fromDate}T00:00:00`).toISOString() } : {}),
      ...(toDate ? { to: new Date(`${toDate}T23:59:59`).toISOString() } : {}),
    });
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.statusText}>Carregando reuniões...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={styles.page}>
        <p className={styles.errorText}>Não foi possível carregar as reuniões.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Orientador</p>
          <h2 className={styles.title}>Reuniões</h2>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>Histórico e agenda de reuniões</h3>
            <p className={styles.cardSubtitle}>Acompanhe data, aluno, local, status e ata.</p>
          </div>
          <div className={styles.cardHeaderActions}>
            <span className={styles.countPill}>{meetings.length} reunião(ões)</span>
            <Link to="/advisor/meetings/new" className={styles.createButton}>
              <Plus size={16} />
              Criar reunião
            </Link>
          </div>
        </div>

        <div className={styles.filtersRow}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={styles.select}>
              <option value="">Todos</option>
              <option value="SCHEDULED">Agendada</option>
              <option value="COMPLETED">Concluída</option>
              <option value="CANCELED">Cancelada</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Aluno</label>
            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className={styles.select}>
              <option value="">Todos</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.user?.name ?? student.registrationNumber ?? "Aluno"}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>De</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Até</label>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={styles.input} />
          </div>

          <button onClick={applyFilters} className={styles.filterButton}>
            <Search size={16} />
            Filtrar
          </button>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Data e hora</th>
                <th>Aluno</th>
                <th>Local</th>
                <th>Status</th>
                <th>Ata</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {meetings.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.emptyCell}>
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
                    <td className={styles.minutesCell}>{meeting.minutes?.trim() ? meeting.minutes : "Sem ata"}</td>
                    <td>
                      <button type="button" className={styles.viewButton} onClick={() => openMeetingModal(meeting)}>
                        <Eye size={15} />
                        Visualizar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedMeeting ? (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Detalhes da reunião">
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <div>
                <h3 className={styles.modalTitle}>Visualizar e editar reunião</h3>
                <p className={styles.modalSubtitle}>
                  Aluno: {studentNameById.get(selectedMeeting.studentId ?? "") ?? "Aluno não identificado"}
                </p>
              </div>
              <button className={styles.closeModalButton} onClick={closeMeetingModal}>
                Fechar
              </button>
            </div>

            <form onSubmit={saveMeeting} className={styles.modalForm}>
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Início</label>
                <input
                  type="datetime-local"
                  className={styles.input}
                  value={editStartsAt}
                  onChange={(e) => setEditStartsAt(e.target.value)}
                  required
                />
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Fim (opcional)</label>
                <input type="datetime-local" className={styles.input} value={editEndsAt} onChange={(e) => setEditEndsAt(e.target.value)} />
              </div>

              <div className={styles.modalRow2}>
                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Local (opcional)</label>
                  <input type="text" className={styles.input} value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
                </div>

                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Link da reunião (opcional)</label>
                  <input type="url" className={styles.input} value={editMeetingLink} onChange={(e) => setEditMeetingLink(e.target.value)} />
                </div>
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Ata (opcional)</label>
                <textarea className={styles.textarea} value={editMinutes} onChange={(e) => setEditMinutes(e.target.value)} />
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Status</label>
                <select className={styles.select} value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                  <option value="SCHEDULED">Agendada</option>
                  <option value="COMPLETED">Concluída</option>
                  <option value="CANCELED">Cancelada</option>
                </select>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.dangerButton} onClick={deleteMeeting} disabled={isSaving || isDeleting}>
                  <Trash2 size={15} />
                  {isDeleting ? "Excluindo..." : "Excluir"}
                </button>
                <button type="button" className={styles.secondaryButton} onClick={closeMeetingModal}>
                  Cancelar
                </button>
                <button type="submit" className={styles.primaryButton} disabled={isSaving || isDeleting}>
                  <Save size={15} />
                  {isSaving ? "Salvando..." : "Salvar alterações"}
                </button>
              </div>

              {modalMessage ? (
                <p className={modalMessageError ? styles.errorText : styles.successText}>{modalMessage}</p>
              ) : null}
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
