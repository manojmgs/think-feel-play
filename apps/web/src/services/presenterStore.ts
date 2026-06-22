export type PresentedTaskLite = {
  id: string;
  title: string;
  type: 'poem' | 'story' | 'task' | 'quiz';
  content: string;
  instructions?: string;
  mediaUrl?: string;
  mediaType?: 'audio' | 'video' | 'image';
  responseType: 'video' | 'audio' | 'text' | 'none';
  dueDate?: Date;
  assignedBy: { type: 'teacher' | 'parent' | 'system'; name: string };
  status: 'new' | 'in-progress' | 'submitted' | 'reviewed';
  createdAt: Date;
};

let tasks: PresentedTaskLite[] = [];
const subscribers: Array<(tasks: PresentedTaskLite[]) => void> = [];

export function getTasks() {
  return [...tasks];
}

export function subscribe(fn: (t: PresentedTaskLite[]) => void) {
  subscribers.push(fn);
  fn(getTasks());
  return () => {
    const idx = subscribers.indexOf(fn);
    if (idx >= 0) subscribers.splice(idx, 1);
  };
}

export function addTask(task: PresentedTaskLite) {
  tasks = [task, ...tasks];
  subscribers.forEach(s => s(getTasks()));
}

export function clearAll() {
  tasks = [];
  subscribers.forEach(s => s(getTasks()));
}
