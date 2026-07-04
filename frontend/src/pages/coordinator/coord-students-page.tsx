import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useAdvisors } from "../../hooks/use-entities";
import { useNavigate } from "react-router-dom";
import styles from "./coord-students-page.module.css";
import {
  Search,
  ArrowLeft,
  User,
  Mail,
  IdCard,
  CircleDot,
  UsersRound,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
} from "lucide-react";

type StudentFilter = {
  search?: string;
  status?: string;
  advisorId?: string;
  page: number;
  limit: number;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getAvatarColors(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const hue = 190 + (Math.abs(hash) % 70);

  return {
    background: `hsl(${hue} 60% 90%)`,
    color: `hsl(${hue} 70% 42%)`,
  };
}

function statusLabel(status?: string) {
  if (status === "ACTIVE") return "Ativo";
  if (status === "ON_HOLD") return "Em espera";
  if (status === "COMPLETED") return "Concluído";
  return status ?? "-";
}

export function CoordStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const debounceRef = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [advisorId, setAdvisorId] = useState<string | undefined>(undefined);
  const [filterParams, setFilterParams] = useState<StudentFilter>({
    page: 1,
    limit: 10,
  });

  const navigate = useNavigate();

  const advisorsQ = useAdvisors();

  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      if (searchTerm.length === 0) {
        setSearchError(null);
        setDebouncedSearch("");
      } else if (searchTerm.length < 3) {
        setSearchError("Digite pelo menos 3 caracteres para buscar");
        // do not update debouncedSearch so query won't fire
      } else {
        setSearchError(null);
        setDebouncedSearch(searchTerm);
      }
    }, 400);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [searchTerm]);

  const studentsQ = useQuery({
    queryKey: ["students", filterParams],
    queryFn: async () => {
      const { data } = await api.get("/students", {
        params: filterParams,
      });
      return data;
    },
  });

  const rows = studentsQ.data?.data ?? [];
  const total = studentsQ.data?.meta?.total ?? 0;
  const page = studentsQ.data?.meta?.page ?? filterParams.page;
  const totalPages = studentsQ.data?.meta?.totalPages ?? 1;

  function applyFilters() {
    if (searchError) return;
    setFilterParams({
      page: 1,
      limit: filterParams.limit,
      search: debouncedSearch || undefined,
      status: status || undefined,
      advisorId: advisorId || undefined,
    });
  }

  function changePage(nextPage: number) {
    setFilterParams((prev) => ({
      ...prev,
      page: nextPage,
      search: debouncedSearch || undefined,
      status: status || undefined,
      advisorId: advisorId || undefined,
    }));
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div>
          <h2 className={styles.title}>Alunos</h2>
          <p className={styles.subtitle}>Gerencie os alunos do sistema</p>
        </div>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          <ArrowLeft size={18} />
          Voltar
        </button>
      </div>

      <div className={styles.card}>
        <div className={styles.filtersRow}>
          <div className={styles.searchWrap}>
            <Search size={20} className={styles.searchIcon} />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
              placeholder="Buscar aluno..."
            />
          </div>

          <div className={styles.selectGroup}>
            <label className={styles.selectLabel}>Status</label>
            <select value={status ?? ""} onChange={(e) => setStatus(e.target.value || undefined)} className={styles.select}>
              <option value="">Todos</option>
              <option value="ACTIVE">Ativo</option>
              <option value="ON_HOLD">Em espera</option>
              <option value="COMPLETED">Concluído</option>
            </select>
          </div>

          <div className={styles.selectGroup}>
            <label className={styles.selectLabel}>Orientador</label>
            <select value={advisorId ?? ""} onChange={(e) => setAdvisorId(e.target.value || undefined)} className={styles.select}>
              <option value="">Todos</option>
              {(advisorsQ.data?.data ?? []).map((a: any) => (
                <option key={a.id} value={a.id}>
                  {a.user?.name}
                </option>
              ))}
            </select>
          </div>

          <button onClick={applyFilters} disabled={!!searchError} className={styles.filterButton}>
            <Search size={18} />
            Filtrar
          </button>
        </div>

        {searchError ? <p className={styles.searchError}>{searchError}</p> : null}

        <table className={styles.table}>
          <thead>
            <tr>
              <th>
                <span className={styles.thLabel}><User size={14} /> Nome</span>
              </th>
              <th>
                <span className={styles.thLabel}><Mail size={14} /> Email</span>
              </th>
              <th>
                <span className={styles.thLabel}><IdCard size={14} /> Matrícula</span>
              </th>
              <th>
                <span className={styles.thLabel}><CircleDot size={14} /> Status</span>
              </th>
              <th>
                <span className={styles.thLabel}><UsersRound size={14} /> Orientador</span>
              </th>
              <th className={styles.actionsHead}></th>
            </tr>
          </thead>
          <tbody>
            {studentsQ.isLoading ? (
              <tr>
                <td colSpan={6} className={styles.emptyCell}>Carregando alunos...</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className={styles.emptyCell}>Nenhum aluno encontrado.</td>
              </tr>
            ) : (
              rows.map((s: any) => {
                const avatar = getAvatarColors(s.user?.email || s.user?.name || "student");
                const advisorName = s.advisor?.user?.name ?? s.advisor?.name ?? "-";
                return (
                  <tr key={s.id}>
                    <td>
                      <div className={styles.personCell}>
                        <div className={styles.avatar} style={avatar}>{getInitials(String(s.user?.name ?? ""))}</div>
                        <div>
                          <div className={styles.name}>{s.user?.name ?? "-"}</div>
                          <div className={styles.sub}>{s.user?.email ?? "-"}</div>
                        </div>
                      </div>
                    </td>
                    <td className={styles.email}>{s.user?.email ?? "-"}</td>
                    <td className={styles.registration}>{s.registrationNumber ?? "-"}</td>
                    <td>
                      <span className={styles.statusBadge}>
                        <span className={styles.statusDot} />
                        {statusLabel(s.status)}
                      </span>
                    </td>
                    <td className={styles.advisor}>{advisorName}</td>
                    <td className={styles.actionsCell}>
                      <button className={styles.moreButton} aria-label="Ações do aluno">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        <div className={styles.footer}>
          <div className={styles.footerInfo}>Mostrando {rows.length} de {total} alunos</div>
          <div className={styles.pagination}>
            <button
              disabled={page <= 1}
              onClick={() => changePage(Math.max(1, page - 1))}
              className={styles.pageArrow}
            >
              <ChevronLeft size={18} />
            </button>
            <div className={styles.pageNumber}>{page}</div>
            <button
              disabled={page >= totalPages}
              onClick={() => changePage(page + 1)}
              className={styles.pageArrow}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
