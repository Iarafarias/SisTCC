import { useUsers } from "../../hooks/use-entities";
import { Link } from "react-router-dom";
import { useAuth } from "../../features/auth/auth-context";
import { useEffect, useMemo, useState } from "react";
import styles from "./coord-users-page.module.css";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  User,
  Mail,
  BadgeCheck,
  Circle,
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

function roleLabel(role: string) {
  if (role === "COORDINATION") return "COORDENAÇÃO";
  if (role === "ADVISOR") return "ORIENTADOR";
  return "ALUNO";
}

export function CoordUsersPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  const params = useMemo(() => {
    const p: Record<string, any> = { page, limit };
    if (debouncedSearch) p.search = debouncedSearch;
    return p;
  }, [debouncedSearch, page, limit]);

  const { data, isLoading } = useUsers(params);
  const { user } = useAuth();

  if (isLoading) {
    return <p className="text-sm text-slate-500">Carregando usuarios...</p>;
  }

  const rows = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const totalPages = data?.meta?.totalPages ?? 1;

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.headerTitle}>Usuários</h2>
          <p className={styles.headerSubtitle}>Gerencie os usuários do sistema</p>
        </div>

        {user?.role === "COORDINATION" ? (
          <Link to="/coord/users/new" className={styles.newButton}>
            Novo usuário
          </Link>
        ) : null}
      </div>

      <div className={styles.card}>
        <div className={styles.tableHeader}>
          <div />
          <div className={styles.searchWrap}>
            <Search size={16} className={styles.searchIcon} />
            <input
              className={styles.searchInput}
              placeholder="Buscar usuário..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <table className={styles.usersTable}>
          <thead>
            <tr>
              <th>
                <span className={styles.thLabel}><User size={14} /> Nome</span>
              </th>
              <th>
                <span className={styles.thLabel}><Mail size={14} /> Email</span>
              </th>
              <th>
                <span className={styles.thLabel}><BadgeCheck size={14} /> Perfil</span>
              </th>
              <th>
                <span className={styles.thLabel}><Circle size={14} /> Ativo</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r: any) => {
              const avatar = getAvatarColors(r.email || r.name || "user");
              return (
                <tr key={r.id} className={styles.userRow}>
                  <td>
                    <div className={styles.userIdentity}>
                      <div className={styles.userAvatar} style={avatar}>{getInitials(String(r.name ?? ""))}</div>
                      <span className={styles.userName}>{r.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className={styles.userEmail}>{r.email}</span>
                  </td>
                  <td>
                    <span
                      className={`${styles.roleBadge} ${r.role === "COORDINATION" ? styles.roleCoord : r.role === "ADVISOR" ? styles.roleAdvisor : styles.roleStudent}`}
                    >
                      {roleLabel(String(r.role))}
                    </span>
                  </td>
                  <td>
                    <span className={styles.activeWrap}>
                      <span className={`${styles.activeDot} ${!r.isActive ? styles.activeDotOff : ""}`} />
                      <span className={styles.activeLabel}>{r.isActive ? "Ativo" : "Inativo"}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className={styles.pagination}>
          <div className={styles.paginationInfo}>Mostrando {rows.length} de {total} usuários</div>
          <div className={styles.paginationControls}>
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={styles.pagerArrow}
              aria-label="Página anterior"
            >
              <ChevronLeft size={15} />
            </button>
            <div className={styles.pageBox}>{page}</div>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className={styles.pagerArrow}
              aria-label="Próxima página"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
