'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Grid2,
  Typography,
  Chip,
  Tabs,
  Tab,
  alpha,
  Button,
  Divider,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import { motion } from 'motion/react';
import AppShell from '@/components/layout/AppShell';
import GlassCard from '@/components/ui/GlassCard';
import TaskTable from '@/components/tasks/TaskTable';
import AgentStatusGrid from '@/components/agents/AgentStatusGrid';
import MetricCard from '@/components/ui/MetricCard';
import { fetchProject, fetchTasks, fetchAgents, fetchMetrics } from '@/services/api';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ACCENT_COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [agents, setAgents] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchProject(id),
      fetchTasks({ projectId: id }),
      fetchAgents({ projectId: id }),
      fetchMetrics(id),
    ]).then(([p, t, a, m]) => {
      setProject(p);
      setTasks(t);
      setAgents(a);
      setMetrics(m);
      setLoading(false);
    });
  }, [id]);

  if (!loading && !project) {
    return (
      <AppShell title="Project not found">
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => router.push('/projects')}>
          Back to Projects
        </Button>
      </AppShell>
    );
  }

  const accent = '#6366f1';

  return (
    <AppShell
      title={project?.name ?? 'Loading...'}
      subtitle={project?.type}
      actions={
        <Button
          size="small"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => router.push('/projects')}
          sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}
        >
          Back
        </Button>
      }
    >
      {project && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {/* Metrics */}
          <Grid2 container spacing={1.5} sx={{ mb: 3 }}>
            <Grid2 size={{ xs: 6, sm: 4 }}>
              <MetricCard
                label="Tasks Completed"
                value={metrics?.tasksCompleted ?? '—'}
                icon={<AssignmentRoundedIcon sx={{ fontSize: 18 }} />}
                color={accent}
              />
            </Grid2>
            <Grid2 size={{ xs: 6, sm: 4 }}>
              <MetricCard
                label="Success Rate"
                value={metrics ? `${metrics.successRate}%` : '—'}
                icon={<CheckCircleOutlineRoundedIcon sx={{ fontSize: 18 }} />}
                color="#10b981"
              />
            </Grid2>
            <Grid2 size={{ xs: 6, sm: 4 }}>
              <MetricCard
                label="Avg Exec Time"
                value={metrics ? `${metrics.avgExecutionTime}s` : '—'}
                icon={<SpeedRoundedIcon sx={{ fontSize: 18 }} />}
                color="#f59e0b"
              />
            </Grid2>
          </Grid2>

          {/* Charts */}
          <Grid2 container spacing={2} sx={{ mb: 3 }}>
            <Grid2 size={{ xs: 12, md: 7 }}>
              <GlassCard sx={{ p: 2.5 }}>
                <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Weekly Tasks
                </Typography>
                <BarChart
                  height={180}
                  xAxis={[{ data: DAYS, scaleType: 'band' }]}
                  series={[{ data: metrics?.weeklyTasks ?? [], color: accent, label: 'Tasks' }]}
                  sx={{
                    '& .MuiChartsAxis-tickLabel': { fill: '#475569', fontSize: 11 },
                    '& .MuiChartsAxis-line': { stroke: '#1e1e2e' },
                    '& .MuiChartsAxis-tick': { stroke: '#1e1e2e' },
                    '& .MuiChartsLegend-label': { fill: '#64748b', fontSize: 11 },
                  }}
                />
              </GlassCard>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 5 }}>
              <GlassCard sx={{ p: 2.5 }}>
                <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Agent Usage
                </Typography>
                {metrics?.agentUsage && (
                  <PieChart
                    height={180}
                    series={[{
                      data: metrics.agentUsage.map((a, i) => ({
                        id: i,
                        value: a.tasks,
                        label: a.agent.split(':').pop(),
                        color: [accent, '#22d3ee', '#10b981', '#f59e0b', '#8b5cf6'][i % 5],
                      })),
                      innerRadius: 40,
                      paddingAngle: 2,
                      cornerRadius: 4,
                    }]}
                    sx={{ '& .MuiChartsLegend-label': { fill: '#64748b', fontSize: 10 } }}
                    slotProps={{ legend: { position: { vertical: 'middle', horizontal: 'right' }, itemMarkWidth: 8, itemMarkHeight: 8, labelStyle: { fontSize: 10 } } }}
                  />
                )}
              </GlassCard>
            </Grid2>
          </Grid2>

          {/* Repos & config */}
          <Grid2 container spacing={2} sx={{ mb: 3 }}>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <GlassCard sx={{ p: 2.5 }}>
                <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Repositories
                </Typography>
                {project.repositories.map((repo) => (
                  <Box
                    key={repo.name}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      py: 1,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 'none' },
                    }}
                  >
                    <GitHubIcon sx={{ fontSize: 14, color: 'text.secondary', flexShrink: 0 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={500} color="text.primary" noWrap>
                        {repo.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                        {repo.url}
                      </Typography>
                    </Box>
                    <Chip
                      label={repo.branch}
                      size="small"
                      sx={{
                        fontSize: '0.625rem',
                        height: 18,
                        color: accent,
                        backgroundColor: alpha(accent, 0.1),
                        fontFamily: 'monospace',
                        '& .MuiChip-label': { px: 0.75 },
                      }}
                    />
                  </Box>
                ))}
              </GlassCard>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <GlassCard sx={{ p: 2.5 }}>
                <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Environments
                </Typography>
                {project.environments.map((env) => {
                  const envColor = env.name === 'prod' ? '#ef4444' : env.name === 'staging' ? '#f59e0b' : '#10b981';
                  return (
                    <Box
                      key={env.name}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        py: 1,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '&:last-child': { borderBottom: 'none' },
                      }}
                    >
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: envColor, flexShrink: 0 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={500} color="text.primary" textTransform="capitalize">
                          {env.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                          {env.url}
                        </Typography>
                      </Box>
                      {project.config.autoApproveEnvs.includes(env.name) && (
                        <Chip
                          label="auto-approve"
                          size="small"
                          sx={{
                            fontSize: '0.625rem',
                            height: 18,
                            color: '#10b981',
                            backgroundColor: alpha('#10b981', 0.1),
                            '& .MuiChip-label': { px: 0.75 },
                          }}
                        />
                      )}
                    </Box>
                  );
                })}
              </GlassCard>
            </Grid2>
          </Grid2>

          {/* Tabs: Tasks / Agents */}
          <Box>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              sx={{
                mb: 2,
                '& .MuiTabs-indicator': { backgroundColor: accent },
                '& .Mui-selected': { color: `${accent} !important` },
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Tab label={`Tasks (${tasks.length})`} />
              <Tab label={`Agents (${agents.length})`} />
            </Tabs>

            {tab === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                <TaskTable tasks={tasks} loading={loading} projectId={id} projects={project ? [project] : []} />
              </motion.div>
            )}
            {tab === 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                <AgentStatusGrid agents={agents} projects={project ? [project] : []} />
              </motion.div>
            )}
          </Box>
        </motion.div>
      )}
    </AppShell>
  );
}
