import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import { AppShell } from "../components/layout/app-shell";
import { useAuth } from "../features/auth/auth-context";
import { LoginPage } from "../features/auth/login-page";
import { AdvisorCalendarPage } from "../pages/advisor/advisor-calendar-page";
import { AdvisorDashboardPage } from "../pages/advisor/advisor-dashboard-page";
import { AdvisorMeetingsPage } from "../pages/advisor/advisor-meetings-page";
import { AdvisorNewMeetingPage } from "../pages/advisor/advisor-new-meeting-page";
import { AdvisorTasksPage } from "../pages/advisor/advisor-tasks-page";
import { AdvisorNewTaskPage } from "../pages/advisor/advisor-new-task-page";
import { AdvisorStudentsPage } from "../pages/advisor/advisor-students-page";
import { CoordDashboardPage } from "../pages/coordinator/coord-dashboard-page";
import { CoordStatsPage } from "../pages/coordinator/coord-stats-page";
import { CoordUsersPage } from "../pages/coordinator/coord-users-page";
import { CoordUserCreatePage } from "../pages/coordinator/coord-user-create-page";
import { CoordStudentsPage } from "../pages/coordinator/coord-students-page";
import { CoordAdvisorsPage } from "../pages/coordinator/coord-advisors-page";
import { CoordAdvisorCreatePage } from "../pages/coordinator/coord-advisors-create-page";
import { CoordAdvisorEditPage } from "../pages/coordinator/coord-advisors-edit-page";
import { StudentCalendarPage } from "../pages/student/student-calendar-page";
import { StudentDashboardPage } from "../pages/student/student-dashboard-page";
import { StudentMeetingsPage } from "../pages/student/student-meetings-page";
import { StudentTasksPage } from "../pages/student/student-tasks-page";
import type { Role } from "../types/auth";

function ProtectedRoute({ allowed }: { allowed: Role[] }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowed.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === "COORDINATION") {
    return <Navigate to="/coord/dashboard" replace />;
  }
  if (user.role === "ADVISOR") {
    return <Navigate to="/advisor/dashboard" replace />;
  }
  return <Navigate to="/student/dashboard" replace />;
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/", element: <HomeRedirect /> },
  {
    element: <ProtectedRoute allowed={["COORDINATION", "ADVISOR", "STUDENT"]} />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            path: "/coord",
            element: <ProtectedRoute allowed={["COORDINATION"]} />,
            children: [
              { path: "dashboard", element: <CoordDashboardPage /> },
              { path: "users", element: <CoordUsersPage /> },
              { path: "advisors", element: <CoordAdvisorsPage /> },
              { path: "advisors/new", element: <CoordAdvisorCreatePage /> },
              { path: "advisors/:id/edit", element: <CoordAdvisorEditPage /> },
              { path: "students", element: <CoordStudentsPage /> },
              { path: "users/new", element: <CoordUserCreatePage /> },
              { path: "stats", element: <CoordStatsPage /> },
            ],
          },
          {
            path: "/advisor",
            element: <ProtectedRoute allowed={["ADVISOR"]} />,
            children: [
              { path: "dashboard", element: <AdvisorDashboardPage /> },
              { path: "students", element: <AdvisorStudentsPage /> },
              { path: "calendar", element: <AdvisorCalendarPage /> },
              { path: "meetings", element: <AdvisorMeetingsPage /> },
              { path: "meetings/new", element: <AdvisorNewMeetingPage /> },
              { path: "tasks", element: <AdvisorTasksPage /> },
              { path: "tasks/new", element: <AdvisorNewTaskPage /> },
            ],
          },
          {
            path: "/student",
            element: <ProtectedRoute allowed={["STUDENT"]} />,
            children: [
              { path: "dashboard", element: <StudentDashboardPage /> },
              { path: "meetings", element: <StudentMeetingsPage /> },
              { path: "tasks", element: <StudentTasksPage /> },
              { path: "calendar", element: <StudentCalendarPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
