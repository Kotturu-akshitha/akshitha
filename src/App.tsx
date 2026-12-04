import { useCallback, useEffect, useState } from 'react';
import {
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map as MapIcon,
  Menu,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { DiscoverView } from './components/DiscoverView';
import { FocusTrackerView, type TimerState } from './components/FocusTrackerView';
import { OverviewView } from './components/OverviewView';
import { RoadmapView } from './components/RoadmapView';
import { ShowcaseView } from './components/ShowcaseView';
import { INITIAL_SEED_STATE, formatLocalDate } from './data/seedData';
import type {
  CareerOSState,
  ProofProject,
  SkillGapItem,
  SkillMilestone,
  SkillStatus,
  StudentProfile,
  StudyLog,
  WorkspaceTab,
} from './types';
import { computeReadinessMetrics } from './utils/analytics';

const STORAGE_KEY = 'careeros_state_v1';
const THEME_KEY = 'careeros_theme_v1';
const AVATAR_PATH = '/src/assets/images/avatar_student_profile_1796369645816.jpg';

function loadInitialState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_STATE;
    const parsed = JSON.parse(raw) as CareerOSState;
    if (!parsed || !Array.isArray(parsed.skills) || !parsed.profile) {
      return INITIAL_SEED_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_SEED_STATE;
  }
}

function loadInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: MapIcon },
  { id: 'focus', label: 'Focus & Logs', icon: Timer },
  { id: 'showcase', label: 'Showcase', icon: FolderGit2 },
];

export default function App() {
  const [state, setState] = useState<CareerOSState>(loadInitialState);
  const [theme, setTheme] = useState<'dark' | 'light'>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // AI Coach state
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  // Focus Timer state (persists across tab switches)
  const [timer, setTimer] = useState<TimerState>(() => ({
    skillId:
      loadInitialState().skills.find((s) => s.status === 'in_progress')?.id ??
      loadInitialState().skills[0]?.id ??
      '',
    subModuleTitle: '',
    mode: 'Deep Work',
    plannedMinutes: 50,
    secondsLeft: 50 * 60,
    running: false,
    hasStarted: false,
  }));
  const [showReflectionModal, setShowReflectionModal] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  // Persist workspace state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Countdown tick
  useEffect(() => {
    if (!timer.running) return;
    const interval = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.running) return prev;
        if (prev.secondsLeft <= 1) {
          setShowReflectionModal(true);
          setActiveTab('focus');
          return { ...prev, secondsLeft: 0, running: false };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timer.running]);

  const metrics = computeReadinessMetrics(state);

  const handleRefreshCoach = useCallback(
    async (overrideState?: CareerOSState) => {
      const targetState = overrideState ?? state;
      setCoachLoading(true);
      setCoachError(null);
      try {
        const res = await fetch('/api/coach/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profile: targetState.profile,
            skills: targetState.skills,
            recentLogs: targetState.studyLogs.slice(0, 8),
            projects: targetState.projects,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not generate coach recommendation.');
        }
        setState((prev) => ({
          ...prev,
          coach: data,
        }));
      } catch (err) {
        setCoachError(
          err instanceof Error ? err.message : 'Unable to connect to AI Study Coach.'
        );
      } finally {
        setCoachLoading(false);
      }
    },
    [state]
  );

  const handleStartFocusForSkill = (
    skillId: string,
    subModuleTitle?: string,
    minutes = 50
  ) => {
    setTimer({
      skillId,
      subModuleTitle: subModuleTitle ?? '',
      mode: minutes <= 25 ? 'Pomodoro' : 'Deep Work',
      plannedMinutes: minutes,
      secondsLeft: minutes * 60,
      running: true,
      hasStarted: true,
    });
    setShowReflectionModal(false);
    setActiveTab('focus');
  };

  const handleToggleSubModule = (skillId: string, subModuleId: string) => {
    setState((prev) => {
      const updatedSkills = prev.skills.map((skill) => {
        if (skill.id !== skillId) return skill;
        const subModules = skill.subModules.map((m) =>
          m.id === subModuleId ? { ...m, completed: !m.completed } : m
        );
        const allDone = subModules.length > 0 && subModules.every((m) => m.completed);
        const anyDone = subModules.some((m) => m.completed);
        let status: SkillStatus = skill.status;
        if (allDone) status = 'mastered';
        else if (anyDone && skill.status === 'not_started') status = 'in_progress';
        else if (!allDone && skill.status === 'mastered') status = 'in_progress';
        return { ...skill, subModules, status };
      });
      return { ...prev, skills: updatedSkills };
    });
  };

  const handleUpdateSkillStatus = (skillId: string, status: SkillStatus) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === skillId ? { ...s, status } : s)),
    }));
  };

  const handleLogSession = (entry: Omit<StudyLog, 'id' | 'date' | 'timestamp'>) => {
    const now = new Date();
    const newLog: StudyLog = {
      ...entry,
      id: `log-${Date.now()}`,
      date: formatLocalDate(now),
      timestamp: now.toISOString(),
    };
    const hoursAdded = Number((entry.durationMinutes / 60).toFixed(2));

    setState((prev) => ({
      ...prev,
      studyLogs: [newLog, ...prev.studyLogs],
      skills: prev.skills.map((s) => {
        if (s.id !== entry.skillId) return s;
        return {
          ...s,
          loggedHours: Number((s.loggedHours + hoursAdded).toFixed(1)),
          status: s.status === 'not_started' ? 'in_progress' : s.status,
        };
      }),
    }));
  };

  const handleDeleteLog = (logId: string) => {
    setState((prev) => {
      const target = prev.studyLogs.find((l) => l.id === logId);
      const hoursRemoved = target ? Number((target.durationMinutes / 60).toFixed(2)) : 0;
      return {
        ...prev,
        studyLogs: prev.studyLogs.filter((l) => l.id !== logId),
        skills: prev.skills.map((s) =>
          target && s.id === target.skillId
            ? { ...s, loggedHours: Math.max(0, Number((s.loggedHours - hoursRemoved).toFixed(1))) }
            : s
        ),
      };
    });
  };

  const handleUpdateProfile = (profile: StudentProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleApplyGeneratedRoadmap = (
    profile: StudentProfile,
    gapSummary: string,
    skillGaps: SkillGapItem[],
    skills: SkillMilestone[],
    projects: ProofProject[]
  ) => {
    const firstSkill = skills[0];
    const nextState: CareerOSState = {
      ...state,
      profile,
      gapSummary,
      skillGaps,
      skills,
      projects,
      coach: {
        headline: firstSkill
          ? `Begin ${firstSkill.title}`
          : `Start ${profile.targetRole} Roadmap`,
        rationale: gapSummary,
        nextSkillId: firstSkill?.id ?? '',
        nextSkillTitle: firstSkill?.title ?? profile.targetRole,
        nextSubModule: firstSkill?.subModules[0]?.title ?? 'Core Foundations',
        estimatedMinutes: 45,
        practiceProblem:
          projects[0]?.description ??
          `Set up a clean starter repository for ${projects[0]?.title ?? 'your first milestone project'}.`,
        projectMilestone: projects[0]?.title ?? 'Initialize first Proof-of-Work repo',
        readinessInsight: `0 of ${skills.length} milestones mastered in your newly generated ${profile.timelineMonths}-month plan.`,
        generatedAt: new Date().toISOString(),
      },
    };
    setState(nextState);
    setTimer((prev) => ({
      ...prev,
      skillId: firstSkill?.id ?? '',
      subModuleTitle: firstSkill?.subModules[0]?.title ?? '',
      running: false,
      hasStarted: false,
      secondsLeft: prev.plannedMinutes * 60,
    }));
    setActiveTab('roadmap');
  };

  const handleUpdateProject = (project: ProofProject) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === project.id ? project : p)),
    }));
  };

  const handleAddProject = (project: Omit<ProofProject, 'id' | 'updatedAt'>) => {
    const created: ProofProject = {
      ...project,
      id: `proj-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      projects: [created, ...prev.projects],
    }));
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_SEED_STATE);
    setConfirmReset(false);
    setTimer({
      skillId:
        INITIAL_SEED_STATE.skills.find((s) => s.status === 'in_progress')?.id ??
        INITIAL_SEED_STATE.skills[0]?.id ??
        '',
      subModuleTitle: '',
      mode: 'Deep Work',
      plannedMinutes: 50,
      secondsLeft: 50 * 60,
      running: false,
      hasStarted: false,
    });
    setActiveTab('overview');
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview';
  const timerMins = Math.floor(timer.secondsLeft / 60);
  const timerSecs = timer.secondsLeft % 60;
  const timerClock = `${String(timerMins).padStart(2, '0')}:${String(timerSecs).padStart(2, '0')}`;

  const initials = state.profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#0B0D11] dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Workspace Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col justify-between border-r border-slate-200 dark:border-[#1B202C] bg-white dark:bg-[#0F1218] transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 space-y-6">
          {/* Brand */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setActiveTab('overview');
                setMobileMenuOpen(false);
              }}
              className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap"
            >
              CareerOS
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Target Career Summary */}
          <div className="pb-5 border-b border-slate-200 dark:border-[#1B202C] space-y-2">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Active Career Track
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {state.profile.targetRole}
            </p>
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <span>{metrics.overallReadinessPct}% ready</span>
              <span>{metrics.currentStreakDays}d streak</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
                style={{ width: `${metrics.overallReadinessPct}%` }}
              />
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Workspace Navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-100 dark:bg-[#191E28] text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#141821] hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Active Running Timer Dock in Sidebar */}
          {timer.hasStarted && (
            <div className="rounded-lg border border-slate-200 dark:border-[#1F2532] bg-slate-50 dark:bg-[#131720] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  {timer.running ? 'Focus Active' : 'Focus Paused'}
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {timerClock}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTimer((p) => ({ ...p, running: !p.running }))}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
                >
                  {timer.running ? (
                    <>
                      <Pause className="w-3 h-3" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" />
                      <span>Resume</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('focus')}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  Open
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Footer: Profile, Theme & Reset */}
        <div className="p-4 border-t border-slate-200 dark:border-[#1B202C] space-y-3">
          <div className="flex items-center gap-3">
            {avatarFailed ? (
              <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white font-display text-xs font-semibold flex items-center justify-center shrink-0">
                {initials || 'ST'}
              </div>
            ) : (
              <img
                src={AVATAR_PATH}
                alt={state.profile.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {state.profile.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {state.profile.currentLevel} · {state.profile.timelineMonths}mo plan
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </>
              )}
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="px-2 py-1 text-[11px] font-medium rounded-md bg-red-600 text-white hover:bg-red-500"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Demo</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Contextual Workspace Header */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-8 border-b border-slate-200 dark:border-[#1B202C] bg-white/90 dark:bg-[#0B0D11]/90 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">
                {state.profile.targetRole}
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('focus')}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{timer.running ? `Focus ${timerClock}` : 'Start Focus'}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView
              state={state}
              coachLoading={coachLoading}
              coachError={coachError}
              onRefreshCoach={() => handleRefreshCoach()}
              onStartFocusForSkill={handleStartFocusForSkill}
              onToggleSubModule={handleToggleSubModule}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'discover' && (
            <DiscoverView
              state={state}
              onUpdateProfile={handleUpdateProfile}
              onApplyGeneratedRoadmap={handleApplyGeneratedRoadmap}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapView
              state={state}
              onUpdateSkillStatus={handleUpdateSkillStatus}
              onToggleSubModule={handleToggleSubModule}
              onStartFocusForSkill={handleStartFocusForSkill}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'focus' && (
            <FocusTrackerView
              state={state}
              timer={timer}
              showReflectionModal={showReflectionModal}
              onSetTimerConfig={(patch) => setTimer((prev) => ({ ...prev, ...patch }))}
              onToggleTimerRun={() =>
                setTimer((prev) => ({
                  ...prev,
                  running: !prev.running,
                  hasStarted: true,
                }))
              }
              onResetTimer={() =>
                setTimer((prev) => ({
                  ...prev,
                  secondsLeft: prev.plannedMinutes * 60,
                  running: false,
                  hasStarted: false,
                }))
              }
              onOpenReflectionComposer={() => setShowReflectionModal(true)}
              onCloseReflectionComposer={() => setShowReflectionModal(false)}
              onLogSession={handleLogSession}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'showcase' && (
            <ShowcaseView
              state={state}
              onUpdateProject={handleUpdateProject}
              onAddProject={handleAddProject}
            />
          )}
        </main>
      </div>
    </div>
  );
}
