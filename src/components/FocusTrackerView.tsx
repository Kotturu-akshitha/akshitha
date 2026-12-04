import { useState } from 'react';
import { Check, Pause, Play, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import type { CareerOSState, StudyLog } from '../types';
import {
  computeReadinessMetrics,
  getHeatmapWeeks,
  getLast7DaysSeries,
} from '../utils/analytics';

export interface TimerState {
  skillId: string;
  subModuleTitle: string;
  mode: 'Pomodoro' | 'Deep Work' | 'Sprint';
  plannedMinutes: number;
  secondsLeft: number;
  running: boolean;
  hasStarted: boolean;
}

interface FocusTrackerViewProps {
  state: CareerOSState;
  timer: TimerState;
  showReflectionModal: boolean;
  onSetTimerConfig: (patch: Partial<TimerState>) => void;
  onToggleTimerRun: () => void;
  onResetTimer: () => void;
  onOpenReflectionComposer: () => void;
  onCloseReflectionComposer: () => void;
  onLogSession: (entry: Omit<StudyLog, 'id' | 'date' | 'timestamp'>) => void;
  onDeleteLog: (logId: string) => void;
}

export function FocusTrackerView({
  state,
  timer,
  showReflectionModal,
  onSetTimerConfig,
  onToggleTimerRun,
  onResetTimer,
  onOpenReflectionComposer,
  onCloseReflectionComposer,
  onLogSession,
  onDeleteLog,
}: FocusTrackerViewProps) {
  const [reflection, setReflection] = useState('');
  const [confidence, setConfidence] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualSkillId, setManualSkillId] = useState(
    timer.skillId || state.skills[0]?.id || ''
  );
  const [manualMinutes, setManualMinutes] = useState(45);
  const [manualReflection, setManualReflection] = useState('');
  const [manualConfidence, setManualConfidence] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [logSearch, setLogSearch] = useState('');
  const [logSkillFilter, setLogSkillFilter] = useState('all');

  const metrics = computeReadinessMetrics(state);
  const dailySeries = getLast7DaysSeries(state.studyLogs);
  const maxDailyMins = Math.max(60, ...dailySeries.map((d) => d.minutes));
  const heatmapWeeks = getHeatmapWeeks(state.studyLogs, 12);

  const selectedSkill =
    state.skills.find((s) => s.id === timer.skillId) ?? state.skills[0];

  const mins = Math.floor(timer.secondsLeft / 60);
  const secs = timer.secondsLeft % 60;
  const formattedClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const totalSeconds = Math.max(60, timer.plannedMinutes * 60);
  const elapsedSeconds = Math.max(0, totalSeconds - timer.secondsLeft);
  const progressPct = Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100));

  const elapsedMinutesForLog = Math.max(
    1,
    timer.secondsLeft === 0
      ? timer.plannedMinutes
      : Math.round(elapsedSeconds / 60) || timer.plannedMinutes
  );

  const selectPreset = (mode: 'Pomodoro' | 'Deep Work' | 'Sprint', minutes: number) => {
    onSetTimerConfig({
      mode,
      plannedMinutes: minutes,
      secondsLeft: minutes * 60,
      running: false,
      hasStarted: false,
    });
  };

  const handleSaveTimerReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill) return;
    onLogSession({
      skillId: selectedSkill.id,
      skillTitle: selectedSkill.title,
      subModuleTitle: timer.subModuleTitle || undefined,
      durationMinutes: elapsedMinutesForLog,
      mode: timer.mode,
      reflection:
        reflection.trim() ||
        `Completed a ${elapsedMinutesForLog}-minute ${timer.mode} study block on ${selectedSkill.title}.`,
      confidence,
    });
    setReflection('');
    setConfidence(4);
    onCloseReflectionComposer();
    onResetTimer();
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const skill = state.skills.find((s) => s.id === manualSkillId) ?? state.skills[0];
    if (!skill) return;
    onLogSession({
      skillId: skill.id,
      skillTitle: skill.title,
      durationMinutes: Math.max(5, manualMinutes),
      mode: 'Manual',
      reflection:
        manualReflection.trim() || `Logged ${manualMinutes}m self-study on ${skill.title}.`,
      confidence: manualConfidence,
    });
    setManualReflection('');
    setManualOpen(false);
  };

  const filteredLogs = state.studyLogs.filter((log) => {
    const matchesSkill = logSkillFilter === 'all' || log.skillId === logSkillFilter;
    const q = logSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      log.reflection.toLowerCase().includes(q) ||
      log.skillTitle.toLowerCase().includes(q) ||
      (log.subModuleTitle ?? '').toLowerCase().includes(q);
    return matchesSkill && matchesQ;
  });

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
      {/* Top Grid: Focus Timer + Consistency */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Focus Timer Studio */}
        <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Focus Timer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Log focused hours directly to your roadmap skill
              </p>
            </div>
            <button
              type="button"
              onClick={() => setManualOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Manual Log</span>
            </button>
          </div>

          {/* Mode Presets */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1016] border border-slate-200 dark:border-slate-800">
            {[
              { mode: 'Pomodoro' as const, mins: 25, label: 'Pomodoro 25m' },
              { mode: 'Deep Work' as const, mins: 50, label: 'Deep Work 50m' },
              { mode: 'Sprint' as const, mins: 15, label: 'Sprint 15m' },
            ].map((p) => (
              <button
                key={p.mode}
                type="button"
                onClick={() => selectPreset(p.mode, p.mins)}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  timer.mode === p.mode && timer.plannedMinutes === p.mins
                    ? 'bg-white dark:bg-[#1A1F2B] text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Countdown Display */}
          <div className="py-6 px-4 rounded-xl bg-slate-50 dark:bg-[#0D1016] border border-slate-200 dark:border-[#1E2430] text-center space-y-4">
            <p className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
              {formattedClock}
            </p>
            <div className="h-1.5 w-full max-w-xs mx-auto rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onToggleTimerRun}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap"
              >
                {timer.running ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>{timer.hasStarted ? 'Resume' : 'Start Focus'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onResetTimer}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={onOpenReflectionComposer}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Complete &amp; Log</span>
              </button>
            </div>
          </div>

          {/* Skill + Sub-module Target */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Target Roadmap Skill
              </label>
              <select
                value={selectedSkill?.id ?? ''}
                onChange={(e) =>
                  onSetTimerConfig({ skillId: e.target.value, subModuleTitle: '' })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {state.skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedSkill && selectedSkill.subModules.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Sub-Module Focus (Optional)
                </label>
                <select
                  value={timer.subModuleTitle}
                  onChange={(e) => onSetTimerConfig({ subModuleTitle: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">General study on {selectedSkill.title}</option>
                  {selectedSkill.subModules.map((sub) => (
                    <option key={sub.id} value={sub.title}>
                      {sub.completed ? '✓ ' : ''}
                      {sub.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Post-Session Reflection Box */}
          {showReflectionModal && (
            <form
              onSubmit={handleSaveTimerReflection}
              className="pt-5 border-t border-slate-200 dark:border-[#1F2532] space-y-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Session Reflection · {elapsedMinutesForLog}m
                </p>
                <button
                  type="button"
                  onClick={onCloseReflectionComposer}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>
              <textarea
                rows={3}
                required
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Summarize key takeaways, bugs solved, or concepts clarified..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 dark:text-slate-400">Confidence:</span>
                  {([1, 2, 3, 4, 5] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setConfidence(level)}
                      className={`w-7 h-7 rounded-md text-xs font-mono font-medium transition-colors ${
                        confidence === level
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 whitespace-nowrap"
                >
                  Save Session Log
                </button>
              </div>
            </form>
          )}

          {/* Manual Session Form */}
          {manualOpen && (
            <form
              onSubmit={handleSaveManual}
              className="pt-5 border-t border-slate-200 dark:border-[#1F2532] space-y-3"
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Log Offline / Manual Study Session
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <select
                    value={manualSkillId}
                    onChange={(e) => setManualSkillId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {state.skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={manualMinutes}
                    onChange={(e) => setManualMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
                    aria-label="Duration in minutes"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                required
                value={manualReflection}
                onChange={(e) => setManualReflection(e.target.value)}
                placeholder="Key takeaway from this session..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500">Confidence:</span>
                  {([1, 2, 3, 4, 5] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setManualConfidence(lvl)}
                      className={`w-6 h-6 rounded text-xs font-mono ${
                        manualConfidence === lvl
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setManualOpen(false)}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
                  >
                    Add Entry
                  </button>
                </div>
              </div>
            </form>
          )}
        </section>

        {/* Consistency Analytics */}
        <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6 space-y-6">
          <div className="grid grid-cols-3 gap-4 pb-5 border-b border-slate-200 dark:border-[#1F2532]">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Active Streak</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {metrics.currentStreakDays}d
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">This Week</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {metrics.weeklyHoursLogged}h / {state.profile.weeklyTargetHours}h
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Logged</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {metrics.loggedHours}h
              </p>
            </div>
          </div>

          {/* 7-day bar chart */}
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-3">
              Daily Focus Minutes (Last 7 Days)
            </p>
            <div className="grid grid-cols-7 gap-3 items-end h-36 pt-2">
              {dailySeries.map((day) => {
                const heightPct =
                  day.minutes > 0
                    ? Math.max(10, Math.round((day.minutes / maxDailyMins) * 100))
                    : 4;
                return (
                  <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      {day.minutes > 0 ? `${day.minutes}m` : '0m'}
                    </span>
                    <div className="w-full max-w-[36px] flex-1 flex items-end">
                      <div
                        className={`w-full rounded-md ${
                          day.minutes > 0
                            ? 'bg-indigo-600 dark:bg-indigo-500'
                            : 'bg-slate-100 dark:bg-slate-800/80'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-slate-600 dark:text-slate-400">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 12-week heatmap */}
          <div className="pt-5 border-t border-slate-200 dark:border-[#1F2532]">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
              <span>12-Week Consistency Grid</span>
              <span>Longest streak: {metrics.longestStreakDays} days</span>
            </div>
            <div className="grid grid-cols-12 gap-1.5">
              {heatmapWeeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                  {week.map((cell) => (
                    <div
                      key={cell.date}
                      title={`${cell.date}: ${cell.minutes}m`}
                      className={`h-3.5 w-full rounded-[3px] ${heatColor(cell.level)}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Study Log History */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Study Session History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {state.studyLogs.length} total sessions recorded across your roadmap
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={logSkillFilter}
              onChange={(e) => setLogSkillFilter(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="all">All Skills</option>
              {state.skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search reflections..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No study logs match your filter.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-[#1F2532]">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {log.skillTitle}
                    </span>
                    {log.subModuleTitle && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{log.subModuleTitle}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{log.mode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Confidence {log.confidence}/5
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {log.reflection}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  <span>{log.durationMinutes}m</span>
                  <span>{log.date}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    aria-label="Delete study log"
                    className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
