'use client';
import { useState, useEffect } from 'react';
import AppShell from '@/components/layout/AppShell';
import TaskTable from '@/components/tasks/TaskTable';
import { fetchTasks, fetchProjects } from '@/services/api';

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

    const interval = setInterval(() => {
      fetchTasks().then(setTasks);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppShell title="Tasks" subtitle={`${tasks.length} total`}>
      <TaskTable tasks={tasks} loading={loading} projects={projects} />
    </AppShell>
  );
}
