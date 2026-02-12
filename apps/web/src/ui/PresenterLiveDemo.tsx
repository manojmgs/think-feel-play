import React, { useEffect, useState } from 'react';
import TaskPusher from '../components/dashboard/teacher/TaskPusher';
import PresenterSpace, { PresentedTask } from '../components/kid/PresenterSpace';
import { addTask, subscribe, getTasks, PresentedTaskLite } from '../services/presenterStore';

// Adapter: convert PresentedTaskLite -> PresentedTask (minimal mapping for demo)
function toPresented(task: PresentedTaskLite): PresentedTask {
  return {
    id: task.id,
    title: task.title,
    type: task.type === 'poem' ? 'poem' : 'task',
    content: task.content || task.instructions || '',
    instructions: task.instructions,
    mediaUrl: task.mediaUrl,
    mediaType: task.mediaType,
    responseType: task.responseType || 'video',
    dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    assignedBy: { type: 'teacher', name: task.assignedBy.name },
    status: task.status,
    createdAt: task.createdAt || new Date(),
  };
}

export default function PresenterLiveDemo() {
  const [teacherTasks, setTeacherTasks] = useState<PresentedTaskLite[]>(getTasks());
  const [kidTasks, setKidTasks] = useState<PresentedTask[]>([]);

  // Shared presenter toggle state lifted here so teacher controls kid view in demo
  const [presenterEnabled, setPresenterEnabled] = useState<boolean>(true);

  useEffect(() => {
    const unsub = subscribe((tt: PresentedTaskLite[]) => {
      setTeacherTasks(tt);
      setKidTasks(tt.map(toPresented));
    });
    return unsub;
  }, []);

  const handleTeacherCreate = (task: Partial<PresentedTaskLite>) => {
    // Build a PresentedTaskLite and push to store
    const t: PresentedTaskLite = {
      id: `task-${Date.now()}`,
      title: task.title || 'Untitled',
      type: (task.type as PresentedTaskLite['type']) || 'poem',
      content: task.content || task.instructions || '',
      instructions: task.instructions,
      mediaUrl: task.mediaUrl,
      mediaType: task.mediaType,
      responseType: (task.responseType as PresentedTaskLite['responseType']) || 'video',
      dueDate: task.dueDate,
      assignedBy: { type: 'teacher', name: 'Demo Teacher' },
      // Normalize any external status to the store's allowed statuses
      status: 'new',
      createdAt: new Date(),
    };
    addTask(t);
  };

  return (
    <div style={{ display: 'flex', gap: 16, padding: 20 }}>
      <div style={{ flex: 1 }}>
        <h3>Teacher (TaskPusher - Demo)</h3>
        <p style={{ color: '#666' }}>Create tasks on the left; they will appear on the kid view on the right.</p>
        <TaskPusher
          teacherId="demo-teacher"
          students={[]}
          // TaskPusher may emit a broader task shape (e.g., draft/sent).
          // We adapt it into PresentedTaskLite in handleTeacherCreate.
          onTaskCreated={(t) => handleTeacherCreate(t as unknown as Partial<PresentedTaskLite>)}
          presenterEnabled={presenterEnabled}
          onPresenterEnabledChange={(v: boolean) => setPresenterEnabled(v)}
        />

        <div style={{ marginTop: 12 }}>
          <h4>Raw store (teacher tasks)</h4>
          <pre style={{ background: '#f6f6f6', padding: 8 }}>{JSON.stringify(teacherTasks, null, 2)}</pre>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <h3>Kid (PresenterSpace - Demo)</h3>
        <div style={{ border: '1px solid #eee', padding: 12, borderRadius: 8 }}>
          <PresenterSpace
            childId="demo-child"
            childName="Demo Kid"
            ageGroup="5-7"
            tasks={kidTasks}
            presenterEnabled={presenterEnabled}
            onTaskComplete={(id) => {
              alert(`Task submitted: ${id}`);
            }}
          />
        </div>
      </div>
    </div>
  );
}
