import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Save, Search, Trash2, X } from "lucide-react";
import { useStudents, useTasks } from "../../hooks/use-entities";
import { api } from "../../lib/api";
import styles from "./advisor-tasks-page.module.css";

type TaskRow = {
  id?: string;
  title?: string;
  description?: string;
  studentId?: string;
  dueDate?: string;
  status?: string;
};

type StudentRow = {
  id?: string;
  registrationNumber?: string;
  user?: {
    name?: string;
  };
};

function formatDate(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function taskStatusLabel(status?: string) {
  if (status === "PENDING") return "Pendente";
  if (status === "IN_PROGRESS") return "Em andamento";
  if (status === "DONE") return "Concluída";
  return status ?? "-";
}

function taskStatusBadge(status?: string) {
  if (status === "PENDING") return styles.badgeBlue;
  if (status === "IN_PROGRESS") return styles.badgeAmber;
  if (status === "DONE") return styles.badgeGreen;
  return styles.badgeNeutral;
}

export function AdvisorTasksPage() {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<string>("");
  const [studentId, setStudentId] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [dueFrom, setDueFrom] = useState<string>("");
  const [dueTo, setDueTo] = useState<string>("");
  const [selectedTask, setSelectedTask] = useState<TaskRow | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editStatus, setEditStatus] = useState("PENDING");
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [modalMessageError, setModalMessageError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [params, setParams] = useState<Record<string, string | number>>({
    page: 1,
    limit: 20,
    sortBy: "dueDate",
    sortOrder: "asc",
  });

  const { data, isLoading, isError } = useTasks(params);
  const studentsQ = useStudents({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" });

  const tasks = (data?.data ?? []) as TaskRow[];
  const students = (studentsQ.data?.data ?? []) as StudentRow[];

  const studentNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const student of students) {
      if (!student.id) continue;
      map.set(student.id, student.user?.name ?? student.registrationNumber ?? student.id);
    }
    return map;
  }, [students]);

  function toDateInputValue(value?: string) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function openTaskModal(task: TaskRow) {
    setSelectedTask(task);
    setEditTitle(task.title ?? "");
    setEditDescription(task.description ?? "");
    setEditDueDate(toDateInputValue(task.dueDate));
    setEditStatus(task.status ?? "PENDING");
    setModalMessage(null);
    setModalMessageError(false);
    setIsSaving(false);
    setIsDeleting(false);
  }

  function closeTaskModal() {
    setSelectedTask(null);
    setModalMessage(null);
    setModalMessageError(false);
    setIsSaving(false);
    setIsDeleting(false);
  }

  async function saveTask(e: FormEvent) {
    e.preventDefault();
    setModalMessage(null);
    setModalMessageError(false);

    if (!selectedTask?.id) {
      setModalMessage("Tarefa inválida para edição.");
      setModalMessageError(true);
      return;
    }

    if (!editTitle.trim() || !editDueDate) {
      setModalMessage("Preencha título e prazo.");
      setModalMessageError(true);
      return;
    }

    setIsSaving(true);
    try {
      await api.patch(`/tasks/${selectedTask.id}`, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        dueDate: new Date(`${editDueDate}T00:00:00`).toISOString(),
        status: editStatus,
      });

      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setModalMessage("Tarefa atualizada com sucesso.");
      setModalMessageError(false);
      setSelectedTask((prev) =>
        prev
          ? {
              ...prev,
              title: editTitle.trim(),
              description: editDescription.trim(),
              dueDate: new Date(`${editDueDate}T00:00:00`).toISOString(),
              status: editStatus,
            }
          : prev,
      );
    } catch {
      setModalMessage("Falha ao atualizar tarefa.");
      setModalMessageError(true);
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteTask() {
    if (!selectedTask?.id) {
      setModalMessage("Tarefa inválida para remoção.");
      setModalMessageError(true);
      return;
    }

    const confirmed = window.confirm("Deseja realmente excluir esta tarefa?");
    if (!confirmed) return;

    setModalMessage(null);
    setModalMessageError(false);
    setIsDeleting(true);

    try {
      await api.delete(`/tasks/${selectedTask.id}`);
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      closeTaskModal();
    } catch {
      setModalMessage("Falha ao excluir tarefa.");
      setModalMessageError(true);
      setIsDeleting(false);
    }
  }

  function applyFilters() {
    setParams({
      page: 1,
      limit: 20,
      sortBy: "dueDate",
      sortOrder: "asc",
      ...(status ? { status } : {}),
      ...(studentId ? { studentId } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(dueFrom ? { dueFrom: new Date(`${dueFrom}T00:00:00`).toISOString() } : {}),
      ...(dueTo ? { dueTo: new Date(`${dueTo}T23:59:59`).toISOString() } : {}),
    });
  }

  function clearFilters() {
    setStatus("");
    setStudentId("");
    setSearch("");
    setDueFrom("");
    setDueTo("");
    setParams({
      page: 1,
      limit: 20,
      sortBy: "dueDate",
      sortOrder: "asc",
    });
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.statusText}>Carregando tarefas...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={styles.page}>
        <p className={styles.errorText}>Não foi possível carregar as tarefas.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Orientador</p>
          <h2 className={styles.title}>Tarefas</h2>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>Listagem de tarefas</h3>
            <p className={styles.cardSubtitle}>Acompanhe tarefas por aluno, prazo e status.</p>
          </div>
          <div className={styles.cardHeaderActions}>
            <span className={styles.countPill}>{tasks.length} tarefa(s)</span>
            <Link to="/advisor/tasks/new" className={styles.createButton}>
              <Plus size={16} />
              Criar tarefa
            </Link>
          </div>
        </div>

        <div className={styles.filtersRow}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={styles.select}>
              <option value="">Todos</option>
              <option value="PENDING">Pendente</option>
              <option value="IN_PROGRESS">Em andamento</option>
              <option value="DONE">Concluída</option>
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
            <label className={styles.filterLabel}>Buscar</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.input}
              placeholder="Título ou descrição"
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Prazo de</label>
            <input type="date" value={dueFrom} onChange={(e) => setDueFrom(e.target.value)} className={styles.input} />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Prazo até</label>
            <input type="date" value={dueTo} onChange={(e) => setDueTo(e.target.value)} className={styles.input} />
          </div>

          <button onClick={applyFilters} className={styles.filterButton}>
            <Search size={16} />
            Filtrar
          </button>

          <button onClick={clearFilters} className={styles.clearButton}>
            <X size={16} />
            Limpar
          </button>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Título</th>
                <th>Aluno</th>
                <th>Prazo</th>
                <th>Status</th>
                <th>Descrição</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.emptyCell}>
                    Nenhuma tarefa encontrada.
                  </td>
                </tr>
              ) : (
                tasks.map((task, idx) => (
                  <tr key={task.id ?? String(idx)}>
                    <td className={styles.titleCell}>{task.title ?? "Sem título"}</td>
                    <td>{studentNameById.get(task.studentId ?? "") ?? "Aluno não identificado"}</td>
                    <td>{formatDate(task.dueDate)}</td>
                    <td>
                      <span className={`${styles.badge} ${taskStatusBadge(task.status)}`}>
                        {taskStatusLabel(task.status)}
                      </span>
                    </td>
                    <td className={styles.descriptionCell}>{task.description?.trim() || "Sem descrição"}</td>
                    <td>
                      <button type="button" className={styles.viewButton} onClick={() => openTaskModal(task)}>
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

      {selectedTask ? (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Detalhes da tarefa">
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <div>
                <h3 className={styles.modalTitle}>Visualizar e editar tarefa</h3>
                <p className={styles.modalSubtitle}>
                  Aluno: {studentNameById.get(selectedTask.studentId ?? "") ?? "Aluno não identificado"}
                </p>
              </div>
              <button className={styles.closeModalButton} onClick={closeTaskModal}>
                Fechar
              </button>
            </div>

            <form onSubmit={saveTask} className={styles.modalForm}>
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Título</label>
                <input className={styles.input} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Descrição</label>
                <textarea
                  className={styles.textarea}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
              </div>

              <div className={styles.modalRow2}>
                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Prazo</label>
                  <input
                    type="date"
                    className={styles.input}
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Status</label>
                  <select className={styles.select} value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                    <option value="PENDING">Pendente</option>
                    <option value="IN_PROGRESS">Em andamento</option>
                    <option value="DONE">Concluída</option>
                  </select>
                </div>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.dangerButton} onClick={deleteTask} disabled={isSaving || isDeleting}>
                  <Trash2 size={15} />
                  {isDeleting ? "Excluindo..." : "Excluir"}
                </button>
                <button type="button" className={styles.secondaryButton} onClick={closeTaskModal}>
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
