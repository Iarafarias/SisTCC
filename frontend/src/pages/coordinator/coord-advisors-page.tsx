import { useAdvisors } from "../../hooks/use-entities";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../components/ui/toast";
import { useAuth } from "../../features/auth/auth-context";
import { useEffect, useMemo, useState } from "react";
import styles from "./coord-advisors-page.module.css";
import {
  Plus,
  Search,
  User,
  Mail,
  GraduationCap,
  Briefcase,
  Settings,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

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

function formatExpertise(value: unknown) {
  if (typeof value === "string") return value || "-";
  if (!value) return "-";
  if (typeof value === "object") {
    const maybeName = (value as any).name ?? (value as any).area ?? (value as any).label;
    if (typeof maybeName === "string") return maybeName;
    return "-";
  }
  return String(value);
}

export function CoordAdvisorsPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  const params = useMemo(() => {
    const p: Record<string, any> = { page, limit };
    if (debouncedSearch) p.search = debouncedSearch;
    return p;
  }, [debouncedSearch, page, limit]);

  const { data, isLoading } = useAdvisors(params);

  if (isLoading) {
    return <p className="text-sm text-slate-500">Carregando orientadores...</p>;
  }

  const qc = useQueryClient();
  const toast = useToast();
  const { user } = useAuth();

  const rows = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const totalPages = data?.meta?.totalPages ?? 1;

  const handleRemove = async (id: string) => {
    if (!confirm("Remover orientador? Esta ação é irreversível.")) return;
    try {
      await api.delete(`/advisors/${id}`);
      qc.invalidateQueries({ queryKey: ["advisors"] });
      toast.show({ type: "success", message: "Orientador removido" });
    } catch (err: any) {
      toast.show({ type: "error", message: err?.response?.data?.message ?? "Erro ao remover orientador" });
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.headerBlock}>
        <h2 className={styles.title}>Orientadores</h2>
        <p className={styles.subtitle}>Gerencie os orientadores do sistema</p>
      </div>

      <div className={styles.topBar}>
        {user?.role === "COORDINATION" ? (
          <Link to="/coord/advisors/new" className={styles.newButton}>
            <Plus size={16} />
            Novo orientador
          </Link>
        ) : <div />}

        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Buscar orientador..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <div className={styles.card}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th><span className={styles.thLabel}><User size={14} /> Nome</span></th>
              <th><span className={styles.thLabel}><Mail size={14} /> Email</span></th>
              <th><span className={styles.thLabel}><GraduationCap size={14} /> Alunos vinculados</span></th>
              <th><span className={styles.thLabel}><Briefcase size={14} /> Área de atuação</span></th>
              <th className={styles.actionsHead}><span className={styles.thLabel}><Settings size={14} /> Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a: any) => {
              const name = a.user?.name ?? "-";
              const email = a.user?.email ?? "-";
              const studentsCount = (a.students ?? []).length;
              const expertise = formatExpertise(a.expertiseArea);
              const avatar = getAvatarColors(String(email || name));

              return (
                <tr key={a.id}>
                  <td>
                    <div className={styles.personCell}>
                      <div className={styles.avatar} style={avatar}>{getInitials(String(name))}</div>
                      <div>
                        <div className={styles.name}>{name}</div>
                        <div className={styles.sub}>{email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={styles.email}>{email}</span></td>
                  <td>
                    <span className={styles.studentsBadge}>
                      <strong>{studentsCount}</strong>
                      <span>alunos</span>
                    </span>
                  </td>
                  <td>
                    <div className={styles.areaCell}>{expertise}</div>
                  </td>
                  <td className={styles.actionsCell}>
                    {user?.role === "COORDINATION" ? (
                      <div className={styles.actionsWrap}>
                        <button
                          className={styles.moreButton}
                          onClick={() => setMenuOpenFor((prev) => prev === a.id ? null : a.id)}
                          aria-label="Abrir ações"
                        >
                          <MoreVertical size={18} />
                        </button>
                        {menuOpenFor === a.id ? (
                          <div className={styles.menu}>
                            <Link to={`/coord/advisors/${a.id}/edit`} className={styles.menuItem}>Editar</Link>
                            <button className={`${styles.menuItem} ${styles.menuItemDanger}`} onClick={() => handleRemove(a.id)}>Remover</button>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className={styles.footer}>
          <div className={styles.footerInfo}>Mostrando {rows.length} de {total} orientador{total === 1 ? "" : "es"}</div>
          <div className={styles.pagination}>
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={styles.pageArrow}
              aria-label="Página anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <div className={styles.pageCurrent}>{page}</div>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className={styles.pageArrow}
              aria-label="Próxima página"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
