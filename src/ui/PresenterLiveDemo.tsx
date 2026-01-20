import React, { useEffect, useState } from 'react';
import TaskPusher, { PushedTask } from '../components/dashboard/teacher/TaskPusher';
import PresenterSpace, { PresentedTask } from '../components/kid/PresenterSpace';
import { addTask, subscribe, getTasks } from '../services/presenterStore';

// Adapter: convert PushedTask -> PresentedTask (minimal mapping for demo)
function toPresented(task: any): PresentedTask {
  return {
    id: task.id,
    title: task.title,
    type: task.type === 'poem' ? 'poem' : 'task',
    content: task.content || task.instructions || '',
    instructions: task.instructions,
    mediaUrl: task.mediaUrl,
    mediaType: task.responseType === 'audio' ? 'audio' : undefined,
    responseType: task.responseType || 'video',
    dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    assignedBy: { type: 'teacher', name: 'Demo Teacher' },
    status: 'new',
    createdAt: new Date(),
  };
}

export default function PresenterLiveDemo() {
  const [teacherTasks, setTeacherTasks] = useState<any[]>(getTasks());
  const [kidTasks, setKidTasks] = useState<PresentedTask[]>([]);

  useEffect(() => {
    const unsub = subscribe(tt => {
      setTeacherTasks(tt);
      setKidTasks(tt.map(toPresented));
    });
    return unsub;
  }, []);

  const handleTeacherCreate = (task: any) => {
    // Add minimal fields and push to store
    const t = {
      id: `task-${Date.now()}`,
      title: task.title || 'Untitled',
      type: task.type || 'poem',
      content: task.content || task.instructions || '',
      instructions: task.instructions,
      responseType: task.responseType || 'video',
      mediaUrl: task.mediaUrl,
      dueDate: task.dueDate,
      createdAt: new Date(),
      // Required by PresentedTaskLite
      assignedBy: { type: 'teacher', name: 'Demo Teacher' },
      status: 'new',
    };
    addTask(t);
  };

  return (
    <div style={{ display: 'flex', gap: 16, padding: 20 }}>
      <div style={{ flex: 1 }}>
        <h3>Teacher (TaskPusher - Demo)</h3>
        <p style={{ color: '#666' }}>Create tasks on the left; they will appear on the kid view on the right.</p>
        <TaskPusher teacherId="demo-teacher" students={[]} onTaskCreated={(t) => handleTeacherCreate(t)} />

        <div style={{ marginTop: 12 }}>
          <h4>Raw store (teacher tasks)</h4>
          <pre style={{ background: '#f6f6f6', padding: 8 }}>{JSON.stringify(teacherTasks, null, 2)}</pre>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <h3>Kid (PresenterSpace - Demo)</h3>
        <div style={{ border: '1px solid #eee', padding: 12, borderRadius: 8 }}>
          <PresenterSpace childId="demo-child" childName="Demo Kid" ageGroup="6-9" tasks={kidTasks} onTaskComplete={(id, sub) => {
            alert(`Task submitted: ${id}`);
          }} />
        </div>
      </div>
    </div>
  );
}
