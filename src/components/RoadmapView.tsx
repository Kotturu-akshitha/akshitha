import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderGit2,
  Play,
  Search,
} from 'lucide-react';
import type { CareerOSState, SkillStatus, WorkspaceTab } from '../types';
import { computeReadinessMetrics } from '../utils/analytics';

interface RoadmapViewProps {
  state: CareerOSState;
  onUpdateSkillStatus: (skillId: string, status: SkillStatus) => void;
  onToggleSubModule: (skillId: string, subModuleId: string) => void;
  onStartFocusForSkill: (skillId: string, subModuleTitle?: string) => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

const STATUS_LABELS: Record<SkillStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  mastered: 'Mastered',
};

export function RoadmapView({
  state,
  onUpdateSkillStatus,
  onToggleSubModule,
  onStartFocusForSkill,
  onNavigate,
}: RoadmapViewProps) {
  const [filter, setFilter] = useState<'all' | SkillStatus>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    state.skills.forEach((s) => {
      if (s.status === 'in_progress') initial[s.id] = true;
    });
    return initial;
  });

  const metrics = computeReadinessMetrics(state);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredSkills = state.skills.filter((skill) => {
    const matchesStatus = filter === 'all' || skill.status === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      skill.title.toLowerCase().includes(q) ||
      skill.category.toLowerCase().includes(q) ||
      skill.subModules.some((m) => m.title.toLowerCase().includes(q));
    return matchesStatus && matchesQuery;
  });

  const statusTextColor = (status: SkillStatus) => {
    if (status === 'mastered') return 'text-emerald-600 dark:text-emerald-400';
    if (status === 'in_progress') return 'text-amber-600 dark:text-amber-400';
    return 'text-slate-500 dark:text-slate-400';
  };

  return (
    <div className="space-y-6">
      {/* Readiness Header */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Target Career Path · {state.profile.targetRole}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">
              Learning &amp; Upskilling Roadmap
            </h2>
          </div>
          <div className="flex items-center gap-6 font-mono text-xs tabular-nums">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Readiness </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {metrics.overallReadinessPct}%
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Modules </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {metrics.completedSubModules}/{metrics.totalSubModules}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Hours </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {metrics.loggedHours}h / {metrics.estimatedHours}h
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
            style={{ width: `${metrics.overallReadinessPct}%` }}
          />
        </div>

        {/* Filter Bar + Search */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-[#1F2532] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1016] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            {(['all', 'in_progress', 'not_started', 'mastered'] as const).map((tab) => {
              const count =
                tab === 'all'
                  ? state.skills.length
                  : state.skills.filter((s) => s.status === tab).length;
              const label = tab === 'all' ? 'All' : STATUS_LABELS[tab];
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab
                      ? 'bg-white dark:bg-[#1A1F2B] text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills or modules..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </section>

      {/* Milestones List */}
      {filteredSkills.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-10 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No roadmap skills match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="mt-3 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSkills.map((skill) => {
            const isExpanded = Boolean(expandedIds[skill.id]);
            const doneSubs = skill.subModules.filter((m) => m.completed).length;
            const totalSubs = skill.subModules.length;
            const subPct = totalSubs > 0 ? Math.round((doneSubs / totalSubs) * 100) : 0;
            const linkedProject = state.projects.find((p) => p.skillId === skill.id);

            return (
              <article
                key={skill.id}
                className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] overflow-hidden"
              >
                {/* Header Row */}
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => toggleExpand(skill.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    <span className="mt-0.5 text-slate-400 dark:text-slate-500 shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">
                          {String(skill.order).padStart(2, '0')}.
                        </span>
                        <span>{skill.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${statusTextColor(skill.status)}`}>
                          {STATUS_LABELS[skill.status]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {skill.loggedHours}h / {skill.estimatedHours}h
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                        {skill.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {skill.description}
                      </p>
                    </div>
                  </button>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center gap-3 shrink-0 pl-7 lg:pl-0">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1016] border border-slate-200 dark:border-slate-800">
                      {(['not_started', 'in_progress', 'mastered'] as SkillStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateSkillStatus(skill.id, st)}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                            skill.status === st
                              ? 'bg-white dark:bg-[#1A1F2B] text-slate-900 dark:text-slate-100 shadow-xs'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          {STATUS_LABELS[st]}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartFocusForSkill(skill.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Study</span>
                    </button>
                  </div>
                </div>

                {/* Thin progress strip */}
                <div className="px-5 pb-3 flex items-center gap-3">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        skill.status === 'mastered'
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : 'bg-indigo-600 dark:bg-indigo-400'
                      }`}
                      style={{ width: `${subPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {doneSubs}/{totalSubs} sub-modules ({subPct}%)
                  </span>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-slate-200 dark:border-[#1F2532] grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Sub-modules */}
                    <div className="lg:col-span-7 space-y-2.5">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Sub-Module Checklist
                      </p>
                      <ul className="divide-y divide-slate-100 dark:divide-[#1A202C]">
                        {skill.subModules.map((sub) => (
                          <li
                            key={sub.id}
                            className="py-2 flex items-center justify-between gap-3"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleSubModule(skill.id, sub.id)}
                              className="flex items-start gap-2.5 text-left flex-1 group"
                            >
                              <CheckCircle2
                                className={`w-4 h-4 mt-0.5 shrink-0 transition-colors ${
                                  sub.completed
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-300 dark:text-slate-600 group-hover:text-slate-400'
                                }`}
                              />
                              <span
                                className={`text-sm ${
                                  sub.completed
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                {sub.title}
                              </span>
                            </button>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                                {sub.estimatedHours}h
                              </span>
                              {!sub.completed && (
                                <button
                                  type="button"
                                  onClick={() => onStartFocusForSkill(skill.id, sub.title)}
                                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                                >
                                  Focus
                                </button>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Curated Resources + Proof of Work prompt */}
                    <div className="lg:col-span-5 space-y-5 lg:border-l lg:border-slate-200 dark:lg:border-[#1F2532] lg:pl-6">
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Curated Resources
                        </p>
                        <ul className="space-y-2">
                          {skill.resources.map((res) => (
                            <li key={res.id}>
                              <a
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                              >
                                <span className="truncate">
                                  {res.type} · {res.title}
                                </span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {linkedProject && (
                        <div className="pt-4 border-t border-slate-200 dark:border-[#1F2532] space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <FolderGit2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                              <span>Linked Proof-of-Work</span>
                            </span>
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                              {linkedProject.status === 'shipped'
                                ? 'Shipped'
                                : linkedProject.status === 'building'
                                  ? 'Building'
                                  : 'Not Started'}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {linkedProject.title}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {linkedProject.description}
                          </p>
                          <button
                            type="button"
                            onClick={() => onNavigate('showcase')}
                            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            Manage in Showcase
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
