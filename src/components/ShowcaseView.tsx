import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Github,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import type { CareerOSState, ProjectStatus, ProofProject } from '../types';
import { computeReadinessMetrics } from '../utils/analytics';

interface ShowcaseViewProps {
  state: CareerOSState;
  onUpdateProject: (project: ProofProject) => void;
  onAddProject: (project: Omit<ProofProject, 'id' | 'updatedAt'>) => void;
}

const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  not_started: 'Not Started',
  building: 'Building',
  shipped: 'Shipped',
};

export function ShowcaseView({
  state,
  onUpdateProject,
  onAddProject,
}: ShowcaseViewProps) {
  const [filter, setFilter] = useState<'all' | ProjectStatus>('all');
  const [portfolioMode, setPortfolioMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingNew, setAddingNew] = useState(false);

  // Edit form state
  const [draftGithub, setDraftGithub] = useState('');
  const [draftDemo, setDraftDemo] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftStatus, setDraftStatus] = useState<ProjectStatus>('building');

  // New project form state
  const [newTitle, setNewTitle] = useState('');
  const [newSkillId, setNewSkillId] = useState(state.skills[0]?.id ?? '');
  const [newDesc, setNewDesc] = useState('');
  const [newGithub, setNewGithub] = useState('');
  const [newDemo, setNewDemo] = useState('');

  const metrics = computeReadinessMetrics(state);

  const openEditor = (p: ProofProject) => {
    setEditingId(p.id);
    setDraftGithub(p.githubUrl);
    setDraftDemo(p.liveDemoUrl);
    setDraftNotes(p.architectureNotes);
    setDraftStatus(p.status);
  };

  const handleSaveEdit = (p: ProofProject) => {
    onUpdateProject({
      ...p,
      githubUrl: draftGithub.trim(),
      liveDemoUrl: draftDemo.trim(),
      architectureNotes: draftNotes.trim(),
      status: draftStatus,
      updatedAt: new Date().toISOString(),
    });
    setEditingId(null);
  };

  const toggleDeliverable = (p: ProofProject, delId: string) => {
    const updatedDeliverables = p.deliverables.map((d) =>
      d.id === delId ? { ...d, done: !d.done } : d
    );
    const allDone =
      updatedDeliverables.length > 0 && updatedDeliverables.every((d) => d.done);
    onUpdateProject({
      ...p,
      deliverables: updatedDeliverables,
      status:
        allDone && p.status === 'not_started'
          ? 'building'
          : p.status === 'not_started' && updatedDeliverables.some((d) => d.done)
            ? 'building'
            : p.status,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const skill = state.skills.find((s) => s.id === newSkillId) ?? state.skills[0];
    if (!newTitle.trim() || !skill) return;
    onAddProject({
      skillId: skill.id,
      skillTitle: skill.title,
      title: newTitle.trim(),
      description: newDesc.trim() || `Hands-on Proof-of-Work project for ${skill.title}.`,
      status: newGithub.trim() || newDemo.trim() ? 'building' : 'not_started',
      githubUrl: newGithub.trim(),
      liveDemoUrl: newDemo.trim(),
      deliverables: [
        { id: `del-new-1-${Date.now()}`, label: 'Core implementation & README', done: false },
        { id: `del-new-2-${Date.now()}`, label: 'Automated tests & live deployment', done: false },
      ],
      architectureNotes: '',
    });
    setNewTitle('');
    setNewDesc('');
    setNewGithub('');
    setNewDemo('');
    setAddingNew(false);
  };

  const filteredProjects = state.projects.filter((p) => {
    if (portfolioMode) return p.status === 'shipped' || p.status === 'building';
    return filter === 'all' || p.status === filter;
  });

  const statusTextColor = (s: ProjectStatus) => {
    if (s === 'shipped') return 'text-emerald-600 dark:text-emerald-400';
    if (s === 'building') return 'text-amber-600 dark:text-amber-400';
    return 'text-slate-500 dark:text-slate-400';
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Proof-of-Work Portfolio · {state.profile.targetRole}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">
              {portfolioMode
                ? `${state.profile.name} — Verified Engineering Portfolio`
                : 'Build & Showcase Projects'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPortfolioMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                portfolioMode
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{portfolioMode ? 'Exit Portfolio View' : 'Portfolio View'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAddingNew((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Project</span>
            </button>
          </div>
        </div>

        {portfolioMode ? (
          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-[#1F2532] flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
            <span>{metrics.shippedProjects} Shipped Projects</span>
            <span>{metrics.masteredSkills} Skills Mastered</span>
            <span>{metrics.loggedHours}h Verified Study</span>
            <span>{metrics.overallReadinessPct}% Role Readiness</span>
          </div>
        ) : (
          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-[#1F2532] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1016] border border-slate-200 dark:border-slate-800">
              {(['all', 'building', 'shipped', 'not_started'] as const).map((tab) => {
                const count =
                  tab === 'all'
                    ? state.projects.length
                    : state.projects.filter((p) => p.status === tab).length;
                const label = tab === 'all' ? 'All' : PROJECT_STATUS_LABEL[tab];
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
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
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {metrics.shippedProjects} of {metrics.totalProjects} projects shipped
            </p>
          </div>
        )}
      </section>

      {/* Add Custom Project Form */}
      {addingNew && (
        <form
          onSubmit={handleCreateProject}
          className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Create Proof-of-Work Project
            </h3>
            <button
              type="button"
              onClick={() => setAddingNew(false)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Project Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Multi-Agent Research Evaluator"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Linked Skill Milestone
              </label>
              <select
                value={newSkillId}
                onChange={(e) => setNewSkillId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {state.skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Project Brief
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="What problem does this project prove you can solve?"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="url"
              value={newGithub}
              onChange={(e) => setNewGithub(e.target.value)}
              placeholder="GitHub Repository URL (optional)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
            <input
              type="url"
              value={newDemo}
              onChange={(e) => setNewDemo(e.target.value)}
              placeholder="Live Demo URL (optional)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddingNew(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
            >
              Create Project
            </button>
          </div>
        </form>
      )}

      {/* Project Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProjects.map((proj) => {
          const isEditing = editingId === proj.id;
          const doneCount = proj.deliverables.filter((d) => d.done).length;

          return (
            <article
              key={proj.id}
              className="rounded-xl border border-slate-200 dark:border-[#1F2532] bg-white dark:bg-[#12151C] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{proj.skillTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${statusTextColor(proj.status)}`}>
                        {PROJECT_STATUS_LABEL[proj.status]}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {proj.title}
                    </h3>
                  </div>

                  {!portfolioMode && (
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : openEditor(proj))}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>{isEditing ? 'Close' : 'Edit'}</span>
                    </button>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {proj.description}
                </p>

                {isEditing ? (
                  <div className="pt-3 border-t border-slate-200 dark:border-[#1F2532] space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Project Status
                      </label>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1016] border border-slate-200 dark:border-slate-800">
                        {(['not_started', 'building', 'shipped'] as ProjectStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setDraftStatus(st)}
                            className={`py-1.5 text-xs font-medium rounded-md ${
                              draftStatus === st
                                ? 'bg-white dark:bg-[#1A1F2B] text-slate-900 dark:text-slate-100 shadow-xs'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {PROJECT_STATUS_LABEL[st]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        GitHub Repository URL
                      </label>
                      <input
                        type="url"
                        value={draftGithub}
                        onChange={(e) => setDraftGithub(e.target.value)}
                        placeholder="https://github.com/username/repo"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Live Demo URL
                      </label>
                      <input
                        type="url"
                        value={draftDemo}
                        onChange={(e) => setDraftDemo(e.target.value)}
                        placeholder="https://your-demo.vercel.app"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Architecture &amp; Outcome Notes
                      </label>
                      <textarea
                        rows={2}
                        value={draftNotes}
                        onChange={(e) => setDraftNotes(e.target.value)}
                        placeholder="Key engineering trade-offs, benchmarks, or lessons learned..."
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1016] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(proj)}
                        className="px-4 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Deliverables */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Deliverables ({doneCount}/{proj.deliverables.length})
                      </p>
                      <ul className="space-y-1">
                        {proj.deliverables.map((del) => (
                          <li key={del.id}>
                            <button
                              type="button"
                              disabled={portfolioMode}
                              onClick={() => toggleDeliverable(proj, del.id)}
                              className="w-full flex items-start gap-2 text-left py-1 text-xs group disabled:cursor-default"
                            >
                              <CheckCircle2
                                className={`w-4 h-4 mt-0.5 shrink-0 ${
                                  del.done
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                              />
                              <span
                                className={
                                  del.done
                                    ? 'text-slate-500 dark:text-slate-400 line-through'
                                    : 'text-slate-700 dark:text-slate-200'
                                }
                              >
                                {del.label}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {proj.architectureNotes && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-[#1B202C]">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          Engineering Note:{' '}
                        </span>
                        {proj.architectureNotes}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Footer Links */}
              <div className="pt-4 border-t border-slate-200 dark:border-[#1F2532] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {proj.githubUrl ? (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub Repo</span>
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      No repo attached
                    </span>
                  )}

                  {proj.liveDemoUrl && (
                    <a
                      href={proj.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>

                {!portfolioMode && !isEditing && proj.status !== 'shipped' && (
                  <button
                    type="button"
                    onClick={() => openEditor(proj)}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Attach Links / Mark Shipped
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
