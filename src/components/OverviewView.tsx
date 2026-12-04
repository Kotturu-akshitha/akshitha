import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderGit2,
  Play,
  RefreshCw,
  Target,
} from 'lucide-react';
import type { CareerOSState, WorkspaceTab } from '../types';
import {
  computeReadinessMetrics,
  getHeatmapWeeks,
  getLast7DaysSeries,
} from '../utils/analytics';
import { ProgressRing } from './ProgressRing';

interface OverviewViewProps {
  state: CareerOSState;
  coachLoading: boolean;
  coachError: string | null;
  onRefreshCoach: () => void;
  onStartFocusForSkill: (skillId: string, subModuleTitle?: string, minutes?: number) => void;
  onToggleSubModule: (skillId: string, subModuleId: string) => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

export function OverviewView({
  state,
  coachLoading,
  coachError,
  onRefreshCoach,
  onStartFocusForSkill,
  onToggleSubModule,
  onNavigate,
}: OverviewViewProps) {
  const metrics = computeReadinessMetrics(state);
  const dailySeries = getLast7DaysSeries(state.studyLogs);
  const maxDailyMins = Math.max(60, ...dailySeries.map((d) => d.minutes));
  const heatmapWeeks = getHeatmapWeeks(state.studyLogs, 12);
  const activeSkills = state.skills.filter((s) => s.status === 'in_progress');
  const recentLogs = state.studyLogs.slice(0, 5);
  const nextBuildProject =
    state.projects.find((p) => p.status === 'building') ??
    state.projects.find((p) => p.status === 'not_started');

  const heatColor = (level: 0 | 1 | 2 | 3 | 4) => {
    switch (level) {
      case 0:
        return 'bg-slate-100 dark:bg-[#191E28]';
      case 1:
        return 'bg-indigo-200 dark:bg-indigo-950';
      case 2:
        return 'bg-indigo-400 dark:bg-indigo-800';
      case 3:
        return 'bg-indigo-500 dark:bg-indigo-600';
      case 4:
        return 'bg-indigo-700 dark:bg-indigo-400';
    }
  };

  return (
    <div className="space-y-8">
      {/* Focal Anchor: AI Study Coach & What's Next */}
      <section
        aria-label="What's Next AI Study Coach"
        className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              <span>AI Study Coach</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 dark:text-slate-400">
                What&apos;s Next for {state.profile.targetRole}
              </span>
            </div>

            {coachLoading ? (
              <div className="space-y-3 py-2" aria-busy="true">
                <div className="h-7 w-3/4 rounded-md bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-4 w-full rounded-md bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
                <div className="h-4 w-5/6 rounded-md bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
              </div>
            ) : (
              <>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                  {state.coach.headline}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {state.coach.rationale}
                </p>
              </>
            )}

            {coachError && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                {coachError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onRefreshCoach}
              disabled={coachLoading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${coachLoading ? 'animate-spin' : ''}`} />
              <span>{coachLoading ? 'Analyzing Logs...' : 'Refresh Recommendation'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onStartFocusForSkill(
                  state.coach.nextSkillId || activeSkills[0]?.id || state.skills[0]?.id,
                  state.coach.nextSubModule,
                  state.coach.estimatedMinutes || 50
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start {state.coach.estimatedMinutes || 50}m Focus</span>
            </button>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-[#1F2532] grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Recommended Topic
            </p>
            <p className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
              {state.coach.nextSkillTitle}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {state.coach.nextSubModule}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Today&apos;s Practice Drill
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {state.coach.practiceProblem}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Portfolio Milestone
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {state.coach.projectMilestone}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section
        aria-label="Career Readiness Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Career Readiness
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {metrics.overallReadinessPct}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {metrics.masteredSkills} of {metrics.totalSkills} skills mastered
            </p>
          </div>
          <ProgressRing value={metrics.overallReadinessPct} size={68} strokeWidth={6} label="Career Readiness" />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Focused Study Hours
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.loggedHours}h
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.weeklyHoursLogged}h this week · {state.profile.weeklyTargetHours}h weekly goal
          </p>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
              style={{
                width: `${Math.min(100, (metrics.weeklyHoursLogged / Math.max(1, state.profile.weeklyTargetHours)) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Study Consistency Streak
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.currentStreakDays} {metrics.currentStreakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Longest run: {metrics.longestStreakDays} days · {state.studyLogs.length} sessions logged
          </p>
          <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {metrics.currentStreakDays > 0
              ? 'Active streak maintained'
              : 'Log a session today to start a streak'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Proof-of-Work Portfolio
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.shippedProjects} / {metrics.totalProjects}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Shipped projects with verified links
          </p>
          <button
            type="button"
            onClick={() => onNavigate('showcase')}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
          >
            <span>Open Showcase</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Consistency & Reflections */}
        <div className="xl:col-span-7 space-y-6">
          {/* 7-Day Bar Chart + 12-Week Heatmap */}
          <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Study Consistency
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Last 7 days focus output &amp; 12-week cadence
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('focus')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                Open Focus Timer
              </button>
            </div>

            {/* 7-day bar chart */}
            <div className="mt-6 grid grid-cols-7 gap-3 items-end h-36 pt-4">
              {dailySeries.map((day) => {
                const heightPct = day.minutes > 0 ? Math.max(10, Math.round((day.minutes / maxDailyMins) * 100)) : 4;
                return (
                  <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 opacity-80 group-hover:opacity-100">
                      {day.minutes > 0 ? `${day.minutes}m` : '0m'}
                    </span>
                    <div className="w-full max-w-[36px] flex-1 flex items-end">
                      <div
                        className={`w-full rounded-md transition-all duration-200 ${
                          day.minutes > 0
                            ? 'bg-indigo-600 dark:bg-indigo-500 group-hover:bg-indigo-500 dark:group-hover:bg-indigo-400'
                            : 'bg-slate-100 dark:bg-slate-800/80'
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${day.date}: ${day.minutes} minutes`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 12-Week Heatmap */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-[#1F2532]">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
                <span>12-Week Study Heatmap</span>
                <div className="flex items-center gap-1.5">
                  <span>Less</span>
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-100 dark:bg-[#191E28]" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-200 dark:bg-indigo-950" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-400 dark:bg-indigo-800" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500 dark:bg-indigo-600" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-700 dark:bg-indigo-400" />
                  <span>More</span>
                </div>
              </div>
              <div className="grid grid-cols-12 gap-1.5">
                {heatmapWeeks.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                    {week.map((cell) => (
                      <div
                        key={cell.date}
                        title={`${cell.date}: ${cell.minutes}m studied`}
                        className={`h-3 w-full rounded-[3px] ${heatColor(cell.level)}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recent Study Reflections */}
          <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Recent Study Reflections
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Captured takeaways tied directly to your roadmap
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('focus')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                View All Logs
              </button>
            </div>

            {recentLogs.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No study sessions logged yet.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('focus')}
                  className="mt-3 px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  Log First Session
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-[#1F2532]">
                {recentLogs.map((log) => (
                  <div key={log.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                        <span>{log.skillTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          {log.mode}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums flex items-center gap-2">
                        <span>{log.durationMinutes}m</span>
                        <span aria-hidden="true">·</span>
                        <span>{log.date}</span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {log.reflection}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Active Milestones + Next Project */}
        <div className="xl:col-span-5 space-y-6">
          {/* Active Milestones */}
          <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Active Roadmap Focus
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Check off sub-modules as you master them
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                Full Roadmap
              </button>
            </div>

            {activeSkills.length === 0 ? (
              <div className="py-6 text-center">
                <Target className="w-6 h-6 mx-auto text-slate-400" />
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  No skills currently marked In Progress.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="mt-3 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Pick Next Milestone
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-[#1F2532]">
                {activeSkills.map((skill) => {
                  const doneCount = skill.subModules.filter((m) => m.completed).length;
                  const pct =
                    skill.subModules.length > 0
                      ? Math.round((doneCount / skill.subModules.length) * 100)
                      : 0;
                  return (
                    <div key={skill.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {skill.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {skill.category} · {skill.loggedHours}h / {skill.estimatedHours}h · {doneCount}/{skill.subModules.length} modules
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onStartFocusForSkill(skill.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Focus</span>
                        </button>
                      </div>

                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <ul className="space-y-1.5">
                        {skill.subModules.map((sub) => (
                          <li key={sub.id}>
                            <button
                              type="button"
                              onClick={() => onToggleSubModule(skill.id, sub.id)}
                              className="w-full flex items-start gap-2.5 text-left py-1 text-xs group"
                            >
                              <CheckCircle2
                                className={`w-4 h-4 mt-0.5 shrink-0 transition-colors ${
                                  sub.completed
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-300 dark:text-slate-600 group-hover:text-slate-400'
                                }`}
                              />
                              <span
                                className={
                                  sub.completed
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'
                                }
                              >
                                {sub.title}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Next Proof-of-Work Deliverable */}
          {nextBuildProject && (
            <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <FolderGit2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Proof-of-Work In Progress</span>
                </div>
                <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  {nextBuildProject.status === 'building' ? 'Building' : 'Queued'}
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {nextBuildProject.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {nextBuildProject.description}
              </p>
              <div className="pt-2 flex items-center justify-between gap-4 border-t border-slate-200 dark:border-[#1F2532]">
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {nextBuildProject.deliverables.filter((d) => d.done).length} of{' '}
                  {nextBuildProject.deliverables.length} deliverables done
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('showcase')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                >
                  <span>Update Project</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
