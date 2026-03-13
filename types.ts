
export interface Topic {
  id: string;
  name: string;
  isCompleted: boolean;
}

export interface Subject {
  id: string;
  name: string;
  syllabus: string[];
  examDate: string;
  priority: 'Low' | 'Medium' | 'High';
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface StudyTask {
  id: string;
  content: string;
  isCompleted: boolean;
  subjectId?: string;
}

export interface DailyPlan {
  date: string;
  tasks: StudyTask[];
  isRevision: boolean;
  mockTest?: boolean;
}

export interface StudyPlan {
  id: string;
  createdAt: string;
  days: DailyPlan[];
}

export type View = 'dashboard' | 'subjects' | 'planner' | 'tasks';
