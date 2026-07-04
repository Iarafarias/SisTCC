import { Card } from "../../components/ui/card";
import { useDashboardStats } from "../../hooks/use-dashboard";
import { statusLabel } from "../../lib/status";

export function CoordStatsPage() {
  const { data } = useDashboardStats();

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-slate-900">Estatisticas</h2>
      <Card title="Tarefas por status">
        <div className="space-y-2 text-sm text-slate-700">
          {(data?.tasksByStatus ?? []).map((item) => (
            <div key={item.status} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
              <span>{statusLabel(item.status)}</span>
              <span className="font-bold">{item._count}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
