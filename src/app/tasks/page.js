'use client';
import { useState, useEffect } from 'react';
import AppShell from '@/components/layout/AppShell';
import TaskTable from '@/components/tasks/TaskTable';
import { fetchTasks, fetchProjects } from '@/services/api';
import { useSSE } from '@/hooks/useSSE';

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTasks(), fetchProjects()]).then(([t, p]) => {
      setTasks(t);
      setProjects(p);
      setLoading(false);
    });
  }, []);

  useSSE({
    'task.created': (task) => setTasks((prev) => [task, ...prev]),
    'task.updated': (task) =>
      setTasks((prev) =>
        prev.map((t) => String(t._id) === String(task._id) ? { ...t, ...task } : t)
      ),
  });

  return (
    <AppShell title="Tasks" subtitle={`${tasks.length} total`}>
      <TaskTable tasks={tasks} loading={loading} projects={projects} />
    </AppShell>
  );
}
