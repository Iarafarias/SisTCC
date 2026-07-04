import { StatCard } from "../../components/ui/stat-card";
import { useMeetings, useTasks } from "../../hooks/use-entities";

export function StudentDashboardPage() {
  const meetings = useMeetings();
  const tasks = useTasks();

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-slate-900">Dashboard do Aluno</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <StatCard label="Minhas reunioes" value={meetings.data?.data.length ?? 0} tone="blue" />
        <StatCard label="Minhas tarefas" value={tasks.data?.data.length ?? 0} tone="amber" />
      </div>
    </div>
  );
}
