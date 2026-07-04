import { Users, BookOpen, CalendarDays, ListChecks, ChevronRight, PieChart, Briefcase } from "lucide-react";
import { useMemo, useState } from "react";
import { useCoordinationDashboard } from "../../hooks/use-dashboard";
import styles from "./coord-dashboard-page.module.css";

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash);
}

function getAdvisorColor(advisorId: string, fallbackIndex: number) {
  const hash = hashString(advisorId || String(fallbackIndex));
  const hue = 205 + (hash % 55);
  const saturation = 68 + (hash % 16);
  const lightness = 44 + (hash % 14);

  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

function formatPercent(value: number, total: number) {
  if (!total) {
    return "0%";
  }

  return `${Math.round((value / total) * 100)}%`;
}

import { statusLabel } from "../../lib/status";

function getTaskStatusColor(status: string) {
  // blue palette (deterministic)
  const map: Record<string, string> = {
    PENDING: '#ff9800',
    IN_PROGRESS: '#18c37f',
    COMPLETED: '#60a5fa',
    CANCELLED: '#93c5fd',
  };

  return map[status] ?? '#bfdbfe';
}

function getMeetingStatusColor(status: string) {
  const map: Record<string, string> = {
    SCHEDULED: '#f59e0b',
    COMPLETED: '#10b981',
    CANCELLED: '#ef4444',
  };

  return map[status] ?? '#e5e7eb';
}

export function CoordDashboardPage() {
  const [startDate, setStartDate] = useState<string | undefined>(undefined);
  const [endDate, setEndDate] = useState<string | undefined>(undefined);

  const isDateRangeValid = !startDate || !endDate || new Date(startDate) <= new Date(endDate);

  const params = isDateRangeValid ? { startDate, endDate } : undefined;

  const { data, isLoading, isError } = useCoordinationDashboard(params);

  const advisors = data?.advisors ?? [];
  const studentsByAdvisor = data?.studentsByAdvisor ?? [];
  const totalStudents = data?.summary.students ?? 0;

  const taskStatusTotals = useMemo(() => {
    const totals = new Map<string, number>();
    let sum = 0;
    for (const adv of advisors) {
      const by = adv.tasksByStatus ?? {};
      for (const k of Object.keys(by)) {
        const v = Number(by[k] ?? 0);
        totals.set(k, (totals.get(k) ?? 0) + v);
        sum += v;
      }
    }

    return { map: totals, sum };
  }, [advisors]);

  const meetingStatusTotals = useMemo(() => {
    const totals = new Map<string, number>();
    let sum = 0;
    for (const adv of advisors) {
      const by = adv.meetingsByStatus ?? {};
      for (const k of Object.keys(by)) {
        const v = Number(by[k] ?? 0);
        totals.set(k, (totals.get(k) ?? 0) + v);
        sum += v;
      }
    }

    return { map: totals, sum };
  }, [advisors]);

  // Prefer backend-provided totals when available (clearer reference), otherwise fall back to computed sums
  const backendTasksAll = data?.summary.tasksAll ?? 0;
  const backendMeetingsAll = data?.summary.meetingsAll ?? 0;
  const totalTasksForPercent = Math.max(taskStatusTotals.sum, backendTasksAll);
  const totalMeetingsForPercent = Math.max(meetingStatusTotals.sum, backendMeetingsAll);

  const chart = useMemo(() => {
    if (!studentsByAdvisor.length) {
      return {
        background: "#e5e7eb",
        legend: [],
      };
    }

    let accumulated = 0;
    const segments = studentsByAdvisor.map((advisor, index) => {
      const start = accumulated;
      const percentage = totalStudents ? (advisor.count / totalStudents) * 100 : 0;
      const color = getAdvisorColor(advisor.id, index);
      accumulated += percentage;
      return `${color} ${start}% ${accumulated}%`;
    });

    return {
      background: `conic-gradient(${segments.join(", ")})`,
      legend: studentsByAdvisor.map((advisor, index) => ({
        ...advisor,
        color: getAdvisorColor(advisor.id, index),
      })),
    };
  }, [studentsByAdvisor, totalStudents]);

  if (isLoading) {
    return <p className={styles.status}>Carregando dashboard da coordenação...</p>;
  }

  if (isError) {
    return <p className={styles.statusError}>Não foi possível carregar o dashboard da coordenação.</p>;
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Painel da Coordenação</p>
          <h2 className={styles.title}>Visão geral dos orientadores e orientandos</h2>
        </div>
      </header>

      <div className={styles.periodRow}>
        <div className={styles.periodHeader}>
          <span className={styles.periodHeaderIcon}><CalendarDays size={16} /></span>
          <label className={styles.periodLabel}>Período</label>
        </div>

        <div className={styles.periodControls}>
          <input
            aria-invalid={!isDateRangeValid}
            type="date"
            value={startDate ?? ""}
            onChange={(e) => setStartDate(e.target.value || undefined)}
            className={`${styles.periodInput} ${!isDateRangeValid ? styles.periodInputInvalid : ""}`}
          />
          <span className={styles.periodSeparator}>até</span>
          <input
            aria-invalid={!isDateRangeValid}
            type="date"
            value={endDate ?? ""}
            onChange={(e) => setEndDate(e.target.value || undefined)}
            className={`${styles.periodInput} ${!isDateRangeValid ? styles.periodInputInvalid : ""}`}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setStartDate(undefined);
            setEndDate(undefined);
          }}
          className={styles.periodClearButton}
        >
          Limpar
        </button>
      </div>
      {!isDateRangeValid ? (
        <p role="alert" className={styles.periodError}>Intervalo inválido: a data inicial deve ser anterior ou igual à data final.</p>
      ) : null}

      <section className={styles.summaryGrid} aria-label="Indicadores principais">
        <article className={`${styles.summaryCard} ${styles.summaryCardBlue}`}>
          <BookOpen className={styles.summaryIcon} />
          <div>
            <p className={styles.summaryLabel}>Orientadores</p>
            <p className={styles.summaryValue}>{data?.summary.advisors ?? 0}</p>
            <span className={styles.summarySub}>Ativos</span>
          </div>
        </article>

        <article className={`${styles.summaryCard} ${styles.summaryCardGreen}`}>
          <Users className={styles.summaryIcon} />
          <div>
            <p className={styles.summaryLabel}>Alunos</p>
            <p className={styles.summaryValue}>{data?.summary.students ?? 0}</p>
            <span className={styles.summarySub}>Vinculados</span>
          </div>
        </article>

        <article className={`${styles.summaryCard} ${styles.summaryCardOrange}`}>
          <CalendarDays className={styles.summaryIcon} />
          <div>
            <p className={styles.summaryLabel}>Reuniões</p>
            <p className={styles.summaryValue}>{data?.summary.meetings ?? 0}</p>
            <span className={styles.summarySub}>Marcadas</span>
          </div>
        </article>

        <article className={`${styles.summaryCard} ${styles.summaryCardPurple}`}>
          <ListChecks className={styles.summaryIcon} />
          <div>
            <p className={styles.summaryLabel}>Tarefas</p>
            <p className={styles.summaryValue}>{data?.summary.tasks ?? 0}</p>
            <span className={styles.summarySub}>Pendentes</span>
          </div>
        </article>
      </section>

      <section className={styles.contentGrid}>
        <article className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <div className={styles.cardHeaderGroup}>
              <span className={`${styles.cardHeaderIcon} ${styles.cardHeaderIconBlue}`}>
                <PieChart size={18} />
              </span>
              <div>
                <p className={styles.cardKicker}>Distribuição</p>
                <h3 className={styles.cardTitle}>Proporção de orientadores por orientandos</h3>
              </div>
            </div>
            <span className={styles.cardBadge}>{totalStudents} Alunos</span>
          </div>

          <div className={styles.chartLayout}>
            <div className={styles.chartWrap} style={{ background: chart.background }}>
              <div className={styles.chartCenter}>
                <span className={styles.chartCenterValue}>{data?.summary.advisors ?? 0}</span>
                <span className={styles.chartCenterLabel}>Orientador</span>
              </div>
            </div>

            <div className={styles.legend}>
              {chart.legend.map((item) => (
                <div key={item.id} className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ background: item.color }} />
                  <div className={styles.legendText}>
                    <strong>{item.name}</strong>
                    <span>
                      {item.count} Orientando{item.count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <span className={styles.legendPercent}>{formatPercent(item.count, totalStudents)}</span>
                </div>
              ))}

              {!chart.legend.length ? <p className={styles.emptyText}>Nenhum orientador cadastrado.</p> : null}
            </div>
          </div>

          <div className={styles.chartFootnote}>Todos os Orientandos estão vinculados aos seus respectivos Orientadores</div>
          <div className={styles.statusBreakdown}>
            <h4 className={styles.breakdownTitle}>Estatísticas</h4>
            <div className={styles.breakdownRow}>
              <div>
                <p className={styles.breakdownHeading}>Tarefas por status</p>
                {Array.from(taskStatusTotals.map.entries()).length === 0 ? (
                  <p className={styles.emptyText}>Nenhuma tarefa encontrada.</p>
                ) : (
                  <ul className={styles.statusList}>
                    {Array.from(taskStatusTotals.map.entries()).map(([status, count]) => (
                      <li key={status} className={styles.statusItem}>
                        <span className={styles.statusMain}>
                          <span className={styles.statusDot} style={{ background: getTaskStatusColor(status) }} />
                          <strong>{statusLabel(status)}</strong>
                        </span>
                        <span className={styles.statusMetrics}>
                          <span className={styles.statusCount}>{count}</span>
                          <span className={styles.statusPercent}>{formatPercent(count, totalTasksForPercent)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className={styles.breakdownHeading}>Reuniões por status</p>
                {Array.from(meetingStatusTotals.map.entries()).length === 0 ? (
                  <p className={styles.emptyText}>Nenhuma reunião encontrada.</p>
                ) : (
                  <ul className={styles.statusList}>
                    {Array.from(meetingStatusTotals.map.entries()).map(([status, count]) => (
                      <li key={status} className={styles.statusItem}>
                        <span className={styles.statusMain}>
                          <span className={styles.statusDot} style={{ background: getMeetingStatusColor(status) }} />
                          <strong>{statusLabel(status)}</strong>
                        </span>
                        <span className={styles.statusMetrics}>
                          <span className={styles.statusCount}>{count}</span>
                          <span className={styles.statusPercent}>{formatPercent(count, totalMeetingsForPercent)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </article>

        <article className={styles.listCard}>
          <div className={styles.cardHeader}>
            <div className={styles.cardHeaderGroup}>
              <span className={`${styles.cardHeaderIcon} ${styles.cardHeaderIconAmber}`}>
                <Briefcase size={18} />
              </span>
              <div>
                <p className={styles.cardKicker}>Lista de Orientadores Cadastrados</p>
                <h3 className={styles.cardTitle}>Lista de Orientadores Cadastrados</h3>
              </div>
            </div>
          </div>
          <p className={styles.cardDescription}>
            Cada card resume a atuação do orientador no semestre atual
          </p>

          <div className={styles.advisorList}>
            {advisors.map((advisor) => (
              <div key={advisor.id} className={styles.advisorRow}>
                <div className={styles.advisorRowTop}>
                  <div className={styles.advisorIdentity}>
                    <div className={styles.advisorAvatar}>{advisor.name.charAt(0).toUpperCase()}</div>
                    <div>
                      <strong>{advisor.name}</strong>
                      <span>{advisor.email}</span>
                    </div>
                  </div>
                  <ChevronRight className={styles.advisorArrow} />
                </div>

                <div className={styles.advisorStats}>
                  <div className={`${styles.statCard} ${styles.statCardGreen}`}>
                    <span className={styles.statIcon}><Users size={14} /></span>
                    <div>
                      <span className={styles.statLabel}>Alunos</span>
                      <span className={styles.statValue}>{advisor.studentsCount} Vinculados</span>
                    </div>
                  </div>
                  <div className={`${styles.statCard} ${styles.statCardOrange}`}>
                    <span className={styles.statIcon}><CalendarDays size={14} /></span>
                      <div>
                        <span className={styles.statLabel}>Reuniões</span>
                        <span className={styles.statValue}>{advisor.meetingsByStatus?.SCHEDULED ?? advisor.meetingsCount} Marcadas</span>
                      </div>
                  </div>
                  <div className={`${styles.statCard} ${styles.statCardPurple}`}>
                    <span className={styles.statIcon}><ListChecks size={14} /></span>
                    <div>
                        <span className={styles.statLabel}>Tarefas</span>
                                <span className={styles.statValue}>{advisor.tasksByStatus?.PENDING ?? advisor.tasksCount} Pendentes</span>
                                <div className={styles.statusBadges}>
                                  {advisor.tasksByStatus && Object.keys(advisor.tasksByStatus).map((s) => (
                                    <span key={s} className={styles.badge} style={{ background: getTaskStatusColor(s), color: '#fff' }}>
                                      {statusLabel(s)} {advisor.tasksByStatus?.[s] ?? 0}
                                    </span>
                                  ))}
                                </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!advisors.length ? <p className={styles.emptyText}>Nenhum orientador encontrado.</p> : null}
          </div>
        </article>
      </section>
    </div>
  );
}
