import { NavLink, Outlet } from "react-router-dom";
import { CalendarDays, ClipboardList, LayoutDashboard, ListChecks, LogOut, Users } from "lucide-react";
import logoUfc from "../../assets/logotipo-ufc-horizontal-color.png";
import logoBranca from "../../assets/logo_branca.png";
import { useAuth } from "../../features/auth/auth-context";
import type { Role } from "../../types/auth";
import styles from "./app-shell.module.css";

const ROLE_LABELS: Record<Role, { title: string; subtitle: string }> = {
  COORDINATION: { title: "Coordenação", subtitle: "Sistemas de Informação" },
  ADVISOR: { title: "Orientação", subtitle: "Painel do orientador" },
  STUDENT: { title: "Aluno", subtitle: "Acompanhamento do TCC" },
};

const NAV_BY_ROLE: Record<Role, Array<{ to: string; label: string; icon: React.ReactNode }>> = {
  COORDINATION: [
    { to: "/coord/dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
    { to: "/coord/users", label: "Usuários", icon: <Users size={16} /> },
    { to: "/coord/advisors", label: "Orientadores", icon: <Users size={16} /> },
    { to: "/coord/students", label: "Alunos", icon: <Users size={16} /> },
  ],
  ADVISOR: [
    { to: "/advisor/dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
    { to: "/advisor/students", label: "Meus alunos", icon: <Users size={16} /> },
    { to: "/advisor/calendar", label: "Calendário", icon: <CalendarDays size={16} /> },
    { to: "/advisor/meetings", label: "Reuniões", icon: <ClipboardList size={16} /> },
    { to: "/advisor/tasks", label: "Tarefas", icon: <ListChecks size={16} /> },
    { to: "/advisor/tasks/new", label: "Criar tarefa", icon: <ListChecks size={16} /> },
  ],
  STUDENT: [
    { to: "/student/dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
    { to: "/student/meetings", label: "Minhas reuniões", icon: <ClipboardList size={16} /> },
    { to: "/student/tasks", label: "Minhas tarefas", icon: <ListChecks size={16} /> },
    { to: "/student/calendar", label: "Calendário", icon: <CalendarDays size={16} /> },
  ],
};

export function AppShell() {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  const roleMeta = ROLE_LABELS[user.role];
  const brandLogo = user.role === "COORDINATION" ? logoBranca : logoUfc;

  return (
    <div className={styles.shell}>
      <div className={styles.shellGlow} aria-hidden="true" />

      <aside className={styles.sidebar}>
        <div className={styles.brandBlock}>
          <div className={styles.brandRow}>
            <img src={brandLogo} alt="Universidade Federal do Ceara, Campus de Crateus" className={styles.logo} />
            <div className={styles.brandText}>
              <strong>SIS</strong>
              <span>TCC</span>
            </div>
          </div>

          <div className={styles.userCard}>
            <div className={styles.userAvatar}>{user.email.charAt(0).toUpperCase()}</div>
            <div>
              <p className={styles.userName}>{roleMeta.title}</p>
              <p className={styles.userRole}>{roleMeta.subtitle}</p>
            </div>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Navegacao principal">
          {NAV_BY_ROLE[user.role].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button onClick={logout} className={styles.logoutButton}>
          <LogOut size={16} />
          <span>Sair</span>
        </button>
      </aside>

      <main className={styles.main}>
        <div className={styles.mainInner}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
