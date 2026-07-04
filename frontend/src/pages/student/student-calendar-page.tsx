import type { CalendarEntry } from "../../components/ui/calendar-list";
import { CalendarList } from "../../components/ui/calendar-list";
import { useMeetings, useTasks } from "../../hooks/use-entities";
import { statusLabel } from "../../lib/status";

export function StudentCalendarPage() {
  const meetings = useMeetings();
  const tasks = useTasks();

  const meetingEntries: CalendarEntry[] = (meetings.data?.data ?? []).map((item, idx) => ({
    id: `meeting-${item.id ?? idx}`,
    title: `Reuniao: ${String(statusLabel(String(item.status)))}`,
    date: String(item.startsAt ?? new Date().toISOString()),
    subtitle: String(item.location ?? "Sem local"),
  }));

  const taskEntries: CalendarEntry[] = (tasks.data?.data ?? []).map((item, idx) => ({
    id: `task-${item.id ?? idx}`,
    title: `Tarefa: ${String(item.title ?? "Entrega")}`,
    date: String(item.dueDate ?? new Date().toISOString()),
    subtitle: `Status: ${String(statusLabel(String(item.status)))}`,
  }));

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-slate-900">Calendario</h2>
      <CalendarList entries={[...meetingEntries, ...taskEntries]} />
    </div>
  );
}
