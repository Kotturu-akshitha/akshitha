export type SkillStatus = 'not_started' | 'in_progress' | 'mastered';

export type ProjectStatus = 'not_started' | 'building' | 'shipped';

export type CareerLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type WorkspaceTab = 'overview' | 'discover' | 'roadmap' | 'focus' | 'showcase';

export interface SubModule {
  id: string;
  title: string;
  estimatedHours: number;
  completed: boolean;
}

export interface LearningResource {
  id: string;
  title: string;
  url: string;
  type: 'Docs' | 'Guide' | 'Course' | 'Paper';
}

export interface SkillMilestone {
  id: string;
  order: number;
  title: string;
  category: string;
  description: string;
  status: SkillStatus;
  estimatedHours: number;
  loggedHours: number;
  subModules: SubModule[];
  resources: LearningResource[];
}

export interface StudyLog {
  id: string;
  date: string; // YYYY-MM-DD local
  timestamp: string; // ISO string
  skillId: string;
  skillTitle: string;
  subModuleTitle?: string;
  durationMinutes: number;
  mode: 'Pomodoro' | 'Deep Work' | 'Sprint' | 'Manual';
  reflection: string;
  confidence: 1 | 2 | 3 | 4 | 5;
}

export interface ProofProject {
  id: string;
  skillId: string;
  skillTitle: string;
  title: string;
  description: string;
  status: ProjectStatus;
  githubUrl: string;
  liveDemoUrl: string;
  deliverables: { id: string; label: string; done: boolean }[];
  architectureNotes: string;
  updatedAt: string;
}

export interface SkillGapItem {
  id: string;
  area: string;
  currentBaseline: string;
  targetBenchmark: string;
  priority: 'High' | 'Medium' | 'Foundation';
  gapHours: number;
  recommendation: string;
}

export interface StudentProfile {
  name: string;
  targetRole: string;
  currentLevel: CareerLevel;
  timelineMonths: number;
  weeklyTargetHours: number;
  backgroundNote: string;
  onboarded: boolean;
}

export interface CoachRecommendation {
  headline: string;
  rationale: string;
  nextSkillId: string;
  nextSkillTitle: string;
  nextSubModule: string;
  estimatedMinutes: number;
  practiceProblem: string;
  projectMilestone: string;
  readinessInsight: string;
  generatedAt: string;
}

export interface CareerOSState {
  profile: StudentProfile;
  gapSummary: string;
  skillGaps: SkillGapItem[];
  skills: SkillMilestone[];
  studyLogs: StudyLog[];
  projects: ProofProject[];
  coach: CoachRecommendation;
}
