import { getToken, clearToken } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL;

async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    clearToken();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error ${res.status}`);
  }

  return res.json();
}

// ── Auth ────────────────────────────────────────────────────────────────────

export async function login(username, password) {
  const res = await fetch(`${API}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Login failed');
  }
  return res.json();
}

// ── Projects ────────────────────────────────────────────────────────────────

export async function fetchProjects() {
  const { data } = await apiFetch('/projects');
  return data;
}

export async function fetchProject(id) {
  const { data } = await apiFetch(`/projects/${id}`);
  return data;
}

// ── Tasks ───────────────────────────────────────────────────────────────────

export async function fetchTasks({ projectId, status } = {}) {
  const params = new URLSearchParams();
  if (projectId) params.set('projectId', projectId);
  if (status) params.set('status', status);
  const qs = params.toString();
  const { data } = await apiFetch(`/tasks${qs ? `?${qs}` : ''}`);
  return data;
}

export async function fetchTask(id) {
  const { data } = await apiFetch(`/tasks/${id}`);
  return data;
}

export async function updateTaskStatus(id, status) {
  const { data } = await apiFetch(`/tasks/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data;
}

// ── Agents ──────────────────────────────────────────────────────────────────

export async function fetchAgents() {
  const { data } = await apiFetch('/agents');
  return data;
}

export async function fetchAgent(id) {
  const { data } = await apiFetch(`/agents/${id}`);
  return data;
}

// ── Executions ──────────────────────────────────────────────────────────────

export async function fetchExecutionsByTask(taskId) {
  const { data } = await apiFetch(`/executions/task/${taskId}`);
  return data;
}

// ── Logs ────────────────────────────────────────────────────────────────────

export async function fetchLogsByExecution(executionId) {
  const { data } = await apiFetch(`/logs/${executionId}`);
  return data;
}

// ── Deployments ─────────────────────────────────────────────────────────────

export async function fetchDeploymentsByTask(taskId) {
  const { data } = await apiFetch('/deployments');
  // API returns all deployments; filter client-side by taskId
  return data.filter((d) => d.taskId === taskId || d.taskId?._id === taskId);
}

export async function approveDeployment(deploymentId) {
  const { data } = await apiFetch(`/deployments/${deploymentId}/approve`, {
    method: 'POST',
  });
  return data;
}

export async function rejectDeployment(deploymentId, reason) {
  const { data } = await apiFetch(`/deployments/${deploymentId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return data;
}

// ── Metrics (computed client-side — no API endpoint) ────────────────────────

export async function fetchMetrics(projectId) {
  const [tasks, agents, deployments] = await Promise.all([
    projectId ? fetchTasks({ projectId }) : fetchTasks(),
    fetchAgents(),
    apiFetch('/deployments').then((r) => r.data),
  ]);

  const completedTasks = tasks.filter((t) =>
    ['approved', 'deployed'].includes(t.status)
  ).length;
  const failedTasks = tasks.filter((t) => t.status === 'failed').length;
  const totalFinished = completedTasks + failedTasks;
  const successRate = totalFinished > 0
    ? Math.round((completedTasks / totalFinished) * 1000) / 10
    : 0;
  const activeAgents = agents.filter((a) => a.status === 'running').length;
  const pendingApprovals = deployments.filter((d) => d.status === 'pending').length;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const deployedToday = deployments.filter(
    (d) => d.status === 'approved' && new Date(d.approvedAt) >= todayStart
  ).length;

  if (projectId) {
    return {
      tasksCompleted: completedTasks,
      successRate,
      avgExecutionTime: 0,
    };
  }

  return {
    totalTasks: tasks.length,
    completedTasks,
    successRate,
    avgExecutionTime: 0,
    activeAgents,
    pendingApprovals,
    deployedToday,
  };
}
