'use client';
import { useState, useEffect } from 'react';
import {
  Box,
  Grid2,
  Typography,
  alpha,
  Skeleton,
} from '@mui/material';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded';
import { motion } from 'motion/react';
import AppShell from '@/components/layout/AppShell';
import MetricCard from '@/components/ui/MetricCard';
import TaskTable from '@/components/tasks/TaskTable';
import AgentStatusGrid from '@/components/agents/AgentStatusGrid';
import GlassCard from '@/components/ui/GlassCard';
import { fetchMetrics, fetchTasks, fetchAgents, fetchProjects } from '@/services/api';
import { useSSE } from '@/hooks/useSSE';
import { BarChart } from '@mui/x-charts/BarChart';
import { LineChart } from '@mui/x-charts/LineChart';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CHART_COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

function computeWeeklyVolume(tasks, projects) {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);

  const dayStarts = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });

  const projectMap = Object.fromEntries(projects.map((p) => [String(p._id), p.name]));
  const counts = {};

  for (const task of tasks) {
    const created = new Date(task.createdAt);
    const dayIndex = dayStarts.findIndex((start, i) => {
      const next = i < 6 ? dayStarts[i + 1] : new Date(start.getTime() + 86400000);
      return created >= start && created < next;
    });
    if (dayIndex === -1) continue;
    const pid = String(task.projectId?._id ?? task.projectId);
    if (!counts[pid]) counts[pid] = [0, 0, 0, 0, 0, 0, 0];
    counts[pid][dayIndex]++;
  }

  return Object.entries(counts)
    .filter(([pid]) => projectMap[pid])
    .map(([pid, data], i) => ({
      data,
      label: projectMap[pid],
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [agents, setAgents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchMetrics(), fetchTasks(), fetchAgents(), fetchProjects()]).then(
      ([m, t, a, p]) => {
        setMetrics(m);
        setTasks(t);
        setAgents(a);
        setProjects(p);
        setLoading(false);
      }
    );
  }, []);

  useSSE({
    'task.created': (task) => {
      setTasks((prev) => [task, ...prev]);
      setMetrics((prev) => prev ? { ...prev, totalTasks: (prev.totalTasks ?? 0) + 1 } : prev);
    },
    'task.updated': (task) => {
      setTasks((prev) =>
        prev.map((t) => String(t._id) === String(task._id) ? { ...t, ...task } : t)
      );
    },
    'deployment.created': () => fetchMetrics().then(setMetrics),
    'deployment.updated': () => fetchMetrics().then(setMetrics),
  });

  const runningAgents = agents.filter((a) => a.status === 'running');
  const recentTasks = tasks.slice(0, 6);

  return (
    <AppShell title="Dashboard" subtitle="Global overview">
      {/* Metric cards */}
      <Grid2 container spacing={1.5} sx={{ mb: 3 }}>
        {[
          {
            label: 'Total Tasks',
            value: metrics?.totalTasks ?? '—',
            sub: `${metrics?.completedTasks ?? 0} completed`,
            icon: <AssignmentRoundedIcon sx={{ fontSize: 18 }} />,
            color: '#6366f1',
          },
          {
            label: 'Success Rate',
            value: metrics ? `${metrics.successRate}%` : '—',
            sub: 'Last 30 days',
            icon: <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18 }} />,
            color: '#10b981',
          },
          {
            label: 'Active Agents',
            value: metrics?.activeAgents ?? '—',
            sub: 'Currently running',
            icon: <SmartToyRoundedIcon sx={{ fontSize: 18 }} />,
            color: '#f59e0b',
          },
          {
            label: 'Pending Approvals',
            value: metrics?.pendingApprovals ?? '—',
            sub: 'Awaiting review',
            icon: <PendingActionsRoundedIcon sx={{ fontSize: 18 }} />,
            color: '#22d3ee',
          },
          {
            label: 'Deployed Today',
            value: metrics?.deployedToday ?? '—',
            sub: 'Across all projects',
            icon: <RocketLaunchRoundedIcon sx={{ fontSize: 18 }} />,
            color: '#8b5cf6',
          },
          {
            label: 'Avg Exec Time',
            value: metrics ? `${metrics.avgExecutionTime}s` : '—',
            sub: 'Per task',
            icon: <SpeedRoundedIcon sx={{ fontSize: 18 }} />,
            color: '#64748b',
          },
        ].map((card, i) => (
          <Grid2 size={{ xs: 6, sm: 4, md: 2 }} key={card.label}>
            <MetricCard {...card} />
          </Grid2>
        ))}
      </Grid2>

      <Grid2 container spacing={2} sx={{ mb: 3 }}>
        {/* Task status distribution */}
        <Grid2 size={{ xs: 12, md: 7 }}>
          <GlassCard sx={{ p: 2.5 }}>
            <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 2 }}>
              Weekly Task Volume
            </Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} animation="wave" />
            ) : (() => {
              const series = computeWeeklyVolume(tasks, projects);
              return series.length > 0 ? (
                <BarChart
                  height={200}
                  xAxis={[{ data: DAYS, scaleType: 'band' }]}
                  series={series}
                  sx={{
                    '& .MuiChartsAxis-tick': { stroke: '#1e1e2e' },
                    '& .MuiChartsAxis-line': { stroke: '#1e1e2e' },
                    '& .MuiChartsAxis-tickLabel': { fill: '#475569', fontSize: 11 },
                    '& .MuiChartsLegend-label': { fill: '#64748b', fontSize: 11 },
                  }}
                  slotProps={{ legend: { position: { vertical: 'top', horizontal: 'right' } } }}
                />
              ) : (
                <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="caption" color="text.secondary">No tasks this week</Typography>
                </Box>
              );
            })()}
          </GlassCard>
        </Grid2>

        {/* Active agents quick view */}
        <Grid2 size={{ xs: 12, md: 5 }}>
          <GlassCard sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
              Agent Activity
            </Typography>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} height={48} sx={{ mb: 0.5 }} animation="wave" />)
            ) : (
              agents.slice(0, 6).map((agent) => (
                <Box
                  key={agent._id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    py: 0.875,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { borderBottom: 'none' },
                  }}
                >
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor:
                        agent.status === 'running' ? '#f59e0b' :
                        agent.status === 'failed' ? '#ef4444' : '#334155',
                      filter: agent.status === 'running' ? 'drop-shadow(0 0 3px #f59e0b)' : 'none',
                      flexShrink: 0,
                    }}
                  />
                  <Typography variant="caption" color="text.primary" fontWeight={500} sx={{ flex: 1 }} noWrap>
                    {agent.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                    {agent.status}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {agent.tasksHandled}
                  </Typography>
                </Box>
              ))
            )}
          </GlassCard>
        </Grid2>
      </Grid2>

      {/* Recent tasks */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
          Recent Tasks
        </Typography>
        <TaskTable tasks={recentTasks} loading={loading} projects={projects} />
      </Box>
    </AppShell>
  );
}
