import { useState } from 'react';
import { ArrowRight, Check, Compass, Loader2 } from 'lucide-react';
import { ROLE_OPTIONS } from '../data/seedData';
import type {
  CareerLevel,
  CareerOSState,
  ProofProject,
  SkillGapItem,
  SkillMilestone,
  StudentProfile,
} from '../types';

interface GeneratedRoadmapPayload {
  summary: string;
  gapAreas: Array<{
    area: string;
    currentBaseline: string;
    targetBenchmark: string;
    priority: 'High' | 'Medium' | 'Foundation';
    gapHours: number;
    recommendation: string;
  }>;
  skills: Array<{
    title: string;
    category: string;
    description: string;
    estimatedHours: number;
    subModules: Array<{ title: string; estimatedHours: number }>;
    resources: Array<{ title: string; url: string; type: string }>;
    project: {
      title: string;
      description: string;
      deliverables: string[];
    };
  }>;
}

interface DiscoverViewProps {
  state: CareerOSState;
  onUpdateProfile: (profile: StudentProfile) => void;
  onApplyGeneratedRoadmap: (
    profile: StudentProfile,
    summary: string,
    gaps: SkillGapItem[],
    skills: SkillMilestone[],
    projects: ProofProject[]
  ) => void;
}

export function DiscoverView({
  state,
  onUpdateProfile,
  onApplyGeneratedRoadmap,
}: DiscoverViewProps) {
  const [name, setName] = useState(state.profile.name);
  const [targetRole, setTargetRole] = useState(state.profile.targetRole);
  const [currentLevel, setCurrentLevel] = useState<CareerLevel>(state.profile.currentLevel);
  const [timelineMonths, setTimelineMonths] = useState(state.profile.timelineMonths);
  const [weeklyTargetHours, setWeeklyTargetHours] = useState(state.profile.weeklyTargetHours);
  const [backgroundNote, setBackgroundNote] = useState(state.profile.backgroundNote);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<GeneratedRoadmapPayload | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveProfileOnly = () => {
    onUpdateProfile({
      name: name.trim() || 'Student',
      targetRole: targetRole.trim() || 'Full-Stack AI Engineer',
      currentLevel,
      timelineMonths,
      weeklyTargetHours,
      backgroundNote: backgroundNote.trim(),
      onboarded: true,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleGenerateSkillGap = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    setPreview(null);

    try {
      const response = await fetch('/api/roadmap/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: targetRole.trim() || 'Full-Stack AI Engineer',
          currentLevel,
          timelineMonths,
          weeklyHours: weeklyTargetHours,
          backgroundNote: backgroundNote.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate personalized skill gap analysis.');
      }
      setPreview(data as GeneratedRoadmapPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach skill-gap service.');
    } finally {
      setGenerating(false);
    }
  };

  const handleApplyPreview = () => {
    if (!preview) return;
    const nowIso = new Date().toISOString();
    const updatedProfile: StudentProfile = {
      name: name.trim() || 'Student',
      targetRole: targetRole.trim() || 'Full-Stack AI Engineer',
      currentLevel,
      timelineMonths,
      weeklyTargetHours,
      backgroundNote: backgroundNote.trim(),
      onboarded: true,
    };

    const gaps: SkillGapItem[] = (preview.gapAreas ?? []).map((g, i) => ({
      id: `gap-gen-${Date.now()}-${i}`,
      area: g.area,
      currentBaseline: g.currentBaseline,
      targetBenchmark: g.targetBenchmark,
      priority: g.priority === 'High' || g.priority === 'Medium' ? g.priority : 'Foundation',
      gapHours: Math.max(4, Number(g.gapHours) || 12),
      recommendation: g.recommendation,
    }));

    const newSkills: SkillMilestone[] = [];
    const newProjects: ProofProject[] = [];

    (preview.skills ?? []).forEach((s, idx) => {
      const skillId = `skill-gen-${Date.now()}-${idx}`;
      newSkills.push({
        id: skillId,
        order: idx + 1,
        title: s.title,
        category: s.category,
        description: s.description,
        status: idx === 0 ? 'in_progress' : 'not_started',
        estimatedHours: Math.max(6, Number(s.estimatedHours) || 16),
        loggedHours: 0,
        subModules: (s.subModules ?? []).map((m, mIdx) => ({
          id: `sm-gen-${Date.now()}-${idx}-${mIdx}`,
          title: m.title,
          estimatedHours: Math.max(1, Number(m.estimatedHours) || 3),
          completed: false,
        })),
        resources: (s.resources ?? []).map((r, rIdx) => ({
          id: `res-gen-${Date.now()}-${idx}-${rIdx}`,
          title: r.title,
          url: r.url,
          type:
            r.type === 'Docs' || r.type === 'Guide' || r.type === 'Course' || r.type === 'Paper'
              ? r.type
              : 'Docs',
        })),
      });

      newProjects.push({
        id: `proj-gen-${Date.now()}-${idx}`,
        skillId,
        skillTitle: s.title,
        title: s.project?.title || `${s.title} Capstone`,
        description: s.project?.description || s.description,
        status: 'not_started',
        githubUrl: '',
        liveDemoUrl: '',
        deliverables: (s.project?.deliverables ?? []).map((d, dIdx) => ({
          id: `del-gen-${Date.now()}-${idx}-${dIdx}`,
          label: d,
          done: false,
        })),
        architectureNotes: '',
        updatedAt: nowIso,
      });
    });

    onApplyGeneratedRoadmap(updatedProfile, preview.summary, gaps, newSkills, newProjects);
    setPreview(null);
  };

  const priorityColor = (p: SkillGapItem['priority']) => {
    if (p === 'High') return 'text-red-600 dark:text-red-400';
    if (p === 'Medium') return 'text-amber-600 dark:text-amber-400';
    return 'text-indigo-600 dark:text-indigo-400';
  };

  return (
    <div className="space-y-8">
      {/* Onboarding / Calibration Form */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-[#1F2532]">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Goal Discovery &amp; Role Calibration
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Define your target role, baseline, and weekly budget to map exact skill gaps.
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              Profile preferences saved
            </span>
          )}
        </div>

        <form onSubmit={handleGenerateSkillGap} className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Student Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Target Career Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                list="careeros-role-presets"
                placeholder="e.g. Full-Stack AI Engineer"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <datalist id="careeros-role-presets">
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Current Skill Level
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1016] border border-slate-200 dark:border-slate-800">
                {(['Beginner', 'Intermediate', 'Advanced'] as CareerLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCurrentLevel(lvl)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      currentLevel === lvl
                        ? 'bg-white dark:bg-[#1A1F2B] text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Timeline (mo)
                </label>
                <select
                  value={timelineMonths}
                  onChange={(e) => setTimelineMonths(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={3}>3 mo</option>
                  <option value={6}>6 mo</option>
                  <option value={9}>9 mo</option>
                  <option value={12}>12 mo</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Hours / Week
                </label>
                <input
                  type="number"
                  min={2}
                  max={50}
                  value={weeklyTargetHours}
                  onChange={(e) => setWeeklyTargetHours(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Quick Role Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
              Quick role presets:
            </span>
            {ROLE_OPTIONS.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setTargetRole(role)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  targetRole === role
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Current Background &amp; Strengths
            </label>
            <textarea
              rows={2}
              value={backgroundNote}
              onChange={(e) => setBackgroundNote(e.target.value)}
              placeholder="e.g. Know Python and SQL basics; want to bridge into production APIs and analytics engineering."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleSaveProfileOnly}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Save Profile Settings
            </button>
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap disabled:opacity-60"
            >
              {generating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Compass className="w-3.5 h-3.5" />
              )}
              <span>
                {generating ? 'Generating Skill Gap...' : 'Generate AI Skill Gap & Roadmap'}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Preview of newly generated AI Roadmap before applying */}
      {preview && (
        <section className="rounded-xl border border-indigo-300 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Generated Blueprint Ready · {targetRole}
              </p>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                {preview.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={handleApplyPreview}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Apply to Roadmap &amp; Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {preview.skills.map((s, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>0{idx + 1}. {s.category}</span>
                  <span className="font-mono tabular-nums">{s.estimatedHours}h est.</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {s.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Project: {s.project.title}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Active Skill Gap Breakdown */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6 space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Personalized Skill Gap Breakdown
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {state.gapSummary}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#1F2532] text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4">Capability Area</th>
                <th className="py-2.5 px-4">Current Baseline</th>
                <th className="py-2.5 px-4">Target Hiring Bar</th>
                <th className="py-2.5 px-4">Priority</th>
                <th className="py-2.5 pl-4 text-right">Est. Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1F2532] text-sm">
              {state.skillGaps.map((gap) => (
                <tr
                  key={gap.id}
                  className="hover:bg-slate-50 dark:hover:bg-[#161A23] transition-colors align-top"
                >
                  <td className="py-3.5 pr-4 min-w-[200px]">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{gap.area}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {gap.recommendation}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 min-w-[180px]">
                    {gap.currentBaseline}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-200 min-w-[180px]">
                    {gap.targetBenchmark}
                  </td>
                  <td className={`py-3.5 px-4 text-xs font-medium whitespace-nowrap ${priorityColor(gap.priority)}`}>
                    {gap.priority}
                  </td>
                  <td className="py-3.5 pl-4 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {gap.gapHours}h
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
