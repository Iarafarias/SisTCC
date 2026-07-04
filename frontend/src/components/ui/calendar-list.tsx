import dayjs from "dayjs";

export interface CalendarEntry {
  id: string;
  title: string;
  date: string;
  subtitle?: string;
}

export function CalendarList({ entries }: { entries: CalendarEntry[] }) {
  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div key={entry.id} className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase text-slate-500">{dayjs(entry.date).format("DD/MM/YYYY HH:mm")}</p>
          <p className="text-sm font-semibold text-slate-900">{entry.title}</p>
          {entry.subtitle ? <p className="text-sm text-slate-600">{entry.subtitle}</p> : null}
        </div>
      ))}
    </div>
  );
}
