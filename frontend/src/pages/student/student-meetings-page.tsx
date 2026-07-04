import { DataTable } from "../../components/ui/table";
import { useMeetings } from "../../hooks/use-entities";

export function StudentMeetingsPage() {
  const { data, isLoading } = useMeetings();

  if (isLoading) {
    return <p className="text-sm text-slate-500">Carregando reunioes...</p>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-slate-900">Minhas reunioes</h2>
      <DataTable
        columns={[
          { key: "startsAt", label: "Data" },
          { key: "location", label: "Local" },
          { key: "status", label: "Status" },
        ]}
        rows={data?.data ?? []}
      />
    </div>
  );
}
