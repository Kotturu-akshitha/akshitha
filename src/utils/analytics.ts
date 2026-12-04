import type { CareerOSState, StudyLog } from '../types';
import { formatLocalDate } from '../data/seedData';

export interface ReadinessMetrics {
  overallReadinessPct: number;
  masteredSkills: number;
  inProgressSkills: number;
  totalSkills: number;
  completedSubModules: number;
  totalSubModules: number;
  loggedHours: number;
  estimatedHours: number;
  shippedProjects: number;
  totalProjects: number;
  currentStreakDays: number;
  longestStreakDays: number;
  weeklyHoursLogged: number;
}

export function computeReadinessMetrics(state: CareerOSState): ReadinessMetrics {
  const totalSkills = state.skills.length;
  const masteredSkills = state.skills.filter((s) => s.status === 'mastered').length;
  const inProgressSkills = state.skills.filter((s) => s.status === 'in_progress').length;

  const totalSubModules = state.skills.reduce((acc, s) => acc + s.subModules.length, 0);
  const completedSubModules = state.skills.reduce(
    (acc, s) => acc + s.subModules.filter((m) => m.completed).length,
    0
  );

  const loggedHours = Number(
    state.skills.reduce((acc, s) => acc + s.loggedHours, 0).toFixed(1)
  );
  const estimatedHours = state.skills.reduce((acc, s) => acc + s.estimatedHours, 0);

  const totalProjects = state.projects.length;
  const shippedProjects = state.projects.filter((p) => p.status === 'shipped').length;
  const buildingProjects = state.projects.filter((p) => p.status === 'building').length;

  // Weighted readiness: 55% submodule/skill mastery + 30% Proof-of-Work projects + 15% study hours ratio
  const subModuleScore = totalSubModules > 0 ? completedSubModules / totalSubModules : 0;
  const projectScore =
    totalProjects > 0 ? (shippedProjects + buildingProjects * 0.4) / totalProjects : 0;
  const hoursScore = estimatedHours > 0 ? Math.min(1, loggedHours / estimatedHours) : 0;

  const overallReadinessPct = Math.min(
    100,
    Math.round((subModuleScore * 0.55 + projectScore * 0.3 + hoursScore * 0.15) * 100)
  );

  const { currentStreakDays, longestStreakDays } = computeStreaks(state.studyLogs);
  const weeklyHoursLogged = computeWeeklyHours(state.studyLogs);

  return {
    overallReadinessPct,
    masteredSkills,
    inProgressSkills,
    totalSkills,
    completedSubModules,
    totalSubModules,
    loggedHours,
    estimatedHours,
    shippedProjects,
    totalProjects,
    currentStreakDays,
    longestStreakDays,
    weeklyHoursLogged,
  };
}

export function computeStreaks(logs: StudyLog[]): {
  currentStreakDays: number;
  longestStreakDays: number;
} {
  const uniqueDates = new Set(logs.map((l) => l.date));
  if (uniqueDates.size === 0) {
    return { currentStreakDays: 0, longestStreakDays: 0 };
  }

  // Current streak: count backwards from today or yesterday
  const today = new Date();
  const todayStr = formatLocalDate(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatLocalDate(yesterday);

  let currentStreakDays = 0;
  if (uniqueDates.has(todayStr) || uniqueDates.has(yesterdayStr)) {
    const cursor = new Date(uniqueDates.has(todayStr) ? today : yesterday);
    while (uniqueDates.has(formatLocalDate(cursor))) {
      currentStreakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  // Longest streak across all logged dates
  const sorted = Array.from(uniqueDates).sort();
  let longest = 0;
  let run = 0;
  let prevTime: number | null = null;
  for (const dStr of sorted) {
    const [y, m, d] = dStr.split('-').map(Number);
    const utcDay = Date.UTC(y, m - 1, d);
    if (prevTime !== null && utcDay - prevTime === 86400000) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prevTime = utcDay;
  }

  return {
    currentStreakDays,
    longestStreakDays: Math.max(longest, currentStreakDays),
  };
}

export function computeWeeklyHours(logs: StudyLog[]): number {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 6);
  const cutoffStr = formatLocalDate(cutoff);
  const mins = logs
    .filter((l) => l.date >= cutoffStr)
    .reduce((acc, l) => acc + l.durationMinutes, 0);
  return Number((mins / 60).toFixed(1));
}

export interface DailySeriesPoint {
  date: string;
  label: string;
  hours: number;
  minutes: number;
}

export function getLast7DaysSeries(logs: StudyLog[]): DailySeriesPoint[] {
  const map = new Map<string, number>();
  for (const l of logs) {
    map.set(l.date, (map.get(l.date) ?? 0) + l.durationMinutes);
  }

  const points: DailySeriesPoint[] = [];
  const formatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = formatLocalDate(d);
    const mins = map.get(key) ?? 0;
    points.push({
      date: key,
      label: i === 0 ? 'Today' : formatter.format(d),
      minutes: mins,
      hours: Number((mins / 60).toFixed(2)),
    });
  }
  return points;
}

export interface HeatmapCell {
  date: string;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function getHeatmapWeeks(logs: StudyLog[], numWeeks = 12): HeatmapCell[][] {
  const map = new Map<string, number>();
  for (const l of logs) {
    map.set(l.date, (map.get(l.date) ?? 0) + l.durationMinutes);
  }

  const totalDays = numWeeks * 7;
  const today = new Date();
  const cells: HeatmapCell[] = [];

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatLocalDate(d);
    const mins = map.get(key) ?? 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (mins > 0 && mins < 30) level = 1;
    else if (mins >= 30 && mins < 60) level = 2;
    else if (mins >= 60 && mins < 90) level = 3;
    else if (mins >= 90) level = 4;

    cells.push({ date: key, minutes: mins, level });
  }

  const weeks: HeatmapCell[][] = [];
  for (let w = 0; w < numWeeks; w++) {
    weeks.push(cells.slice(w * 7, w * 7 + 7));
  }
  return weeks;
}

export function formatMinutesAsHours(minutes: number): string {
  const hrs = minutes / 60;
  return `${hrs.toFixed(1)}h`;
}
