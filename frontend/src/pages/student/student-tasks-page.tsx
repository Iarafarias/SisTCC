import { DataTable } from "../../components/ui/table";
import { useTasks } from "../../hooks/use-entities";

export function StudentTasksPage() {
  const { data, isLoading } = useTasks();

  if (isLoading) {
    return <p className="text-sm text-slate-500">Carregando tarefas...</p>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-slate-900">Minhas tarefas</h2>
      <DataTable
        columns={[
          { key: "title", label: "Titulo" },
          { key: "description", label: "Descricao" },
          { key: "dueDate", label: "Prazo" },
          { key: "status", label: "Status" },
        ]}
        rows={data?.data ?? []}
      />
    </div>
  );
}
