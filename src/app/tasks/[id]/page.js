'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Grid2,
  Typography,
  Tabs,
  Tab,
  Button,
  Divider,
  Chip,
  alpha,
  Skeleton,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import TrelloIcon from '@mui/icons-material/ViewKanbanRounded';
import { motion } from 'motion/react';
import AppShell from '@/components/layout/AppShell';
import GlassCard from '@/components/ui/GlassCard';
import StatusChip from '@/components/ui/StatusChip';
import PriorityChip from '@/components/ui/PriorityChip';
import LogsViewer from '@/components/logs/LogsViewer';
import DiffViewer from '@/components/diff/DiffViewer';
import ApprovalPanel from '@/components/approval/ApprovalPanel';
import {
  fetchTask,
  fetchExecutionsByTask,
  fetchLogsByExecution,
  fetchDeploymentsByTask,
  fetchProject,
  fetchAgents,
} from '@/services/api';
import { useSSE } from '@/hooks/useSSE';

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function TaskDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [task, setTask] = useState(null);
  const [project, setProject] = useState(null);
  const [executions, setExecutions] = useState([]);
  const [logsByExecution, setLogsByExecution] = useState({});
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);

  async function reloadExecutions() {
    const execs = await fetchExecutionsByTask(id);
    setExecutions(execs);
    const logMap = {};
    await Promise.all(
      execs.map(async (exec) => {
        logMap[exec._id] = await fetchLogsByExecution(exec._id);
      })
    );
    setLogsByExecution(logMap);
  }

  useEffect(() => {
    async function load() {
      const [t, execs, deps] = await Promise.all([
        fetchTask(id),
        fetchExecutionsByTask(id),
        fetchDeploymentsByTask(id),
      ]);
      setTask(t);
      setExecutions(execs);
      setDeployments(deps);

      if (t?.projectId) {
        const projId = typeof t.projectId === 'object' ? t.projectId._id : t.projectId;
        fetchProject(projId).then(setProject).catch(() => {});
      }

      // Load logs for each execution
      const logMap = {};
      await Promise.all(
        execs.map(async (exec) => {
          logMap[exec._id] = await fetchLogsByExecution(exec._id);
        })
      );
      setLogsByExecution(logMap);
      setLoading(false);
    }
    load();
  }, [id]);

  useEffect(() => {
    if (!task) return;
    const isActive = ['running', 'in_progress', 'pending'].includes(task.status);
    if (!isActive) return;
    const interval = setInterval(reloadExecutions, 3000);
    return () => clearInterval(interval);
  }, [task?.status]);

  useSSE({
    'task.updated': (updated) => {
      if (String(updated._id) !== String(id)) return;
      setTask((prev) => ({ ...prev, ...updated }));
      reloadExecutions();
    },
    'deployment.created': (dep) => {
      const taskId = typeof dep.taskId === 'object' ? dep.taskId._id : dep.taskId;
      if (String(taskId) !== String(id)) return;
      setDeployments((prev) => [...prev, dep]);
    },
    'deployment.updated': (dep) => {
      setDeployments((prev) =>
        prev.map((d) => (String(d._id) === String(dep._id) ? { ...d, ...dep } : d))
      );
    },
  });

  // assignedAgents are populated by the API (objects with name/type)
  const assignedAgents = Array.isArray(task?.assignedAgents) ? task.assignedAgents.filter(Boolean) : [];
  const pendingDeployment = deployments.find((d) => d.status === 'pending');
  const hasDiff = deployments.some((d) => d.files?.length > 0);

  return (
    <AppShell
      title={task?.title ?? 'Loading...'}
      subtitle={project?.name}
      actions={
        <Button
          size="small"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => router.push('/tasks')}
          sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}
        >
          All tasks
        </Button>
      }
    >
      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Skeleton animation="wave" height={120} />
          <Skeleton animation="wave" height={300} />
        </Box>
      ) : task ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <Grid2 container spacing={2}>
            {/* Left: main content */}
            <Grid2 size={{ xs: 12, md: 8 }}>
              {/* Task header card */}
              <GlassCard sx={{ p: 2.5, mb: 2 }}>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 1.5, flexWrap: 'wrap' }}>
                  <StatusChip status={task.status} />
                  <PriorityChip priority={task.priority} />
                  {task.source?.provider === 'trello' && (
                    <Chip
                      icon={<TrelloIcon sx={{ fontSize: '12px !important' }} />}
                      label={task.source.listName}
                      size="small"
                      sx={{
                        fontSize: '0.6875rem',
                        height: 20,
                        color: '#22d3ee',
                        backgroundColor: alpha('#22d3ee', 0.08),
                        border: `1px solid ${alpha('#22d3ee', 0.15)}`,
                        '& .MuiChip-label': { px: 0.75 },
                        '& .MuiChip-icon': { color: '#22d3ee', ml: 0.5 },
                      }}
                    />
                  )}
                </Box>
                <Typography variant="h6" fontWeight={600} color="text.primary" sx={{ mb: 1, fontSize: '1rem', letterSpacing: '-0.01em' }}>
                  {task.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {task.description}
                </Typography>

                {/* Approval panel if pending */}
                {(pendingDeployment || deployments.find((d) => ['approved', 'rejected'].includes(d.status))) && (
                  <Box sx={{ mt: 2 }}>
                    <ApprovalPanel
                      deployment={pendingDeployment ?? deployments[0]}
                      onUpdate={(updated) => {
                        setDeployments((prev) =>
                          prev.map((d) => (d._id === updated._id ? updated : d))
                        );
                        if (updated.status === 'approved') {
                          setTask((t) => ({ ...t, status: 'approved' }));
                        }
                      }}
                    />
                  </Box>
                )}
              </GlassCard>

              {/* Tabs: Logs / Diff */}
              <GlassCard>
                <Tabs
                  value={tab}
                  onChange={(_, v) => setTab(v)}
                  sx={{
                    px: 1,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '& .MuiTabs-indicator': { backgroundColor: '#6366f1' },
                    '& .Mui-selected': { color: '#6366f1 !important' },
                    '& .MuiTab-root': { minHeight: 44 },
                  }}
                >
                  <Tab label={`Execution Logs (${executions.length})`} />
                  {hasDiff && <Tab label="Code Diff" />}
                </Tabs>

                {tab === 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <LogsViewer
                      executions={executions}
                      logsByExecution={logsByExecution}
                      loading={false}
                    />
                  </motion.div>
                )}

                {tab === 1 && hasDiff && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Box sx={{ p: 2 }}>
                      {deployments.filter((d) => d.files?.length).map((dep) => (
                        <DiffViewer
                          key={dep._id}
                          files={dep.files}
                          commitHash={dep.commitHash}
                          diffSummary={dep.diffSummary}
                        />
                      ))}
                    </Box>
                  </motion.div>
                )}
              </GlassCard>
            </Grid2>

            {/* Right: sidebar metadata */}
            <Grid2 size={{ xs: 12, md: 4 }}>
              <GlassCard sx={{ p: 2, mb: 2 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em" sx={{ display: 'block', mb: 1.5 }}>
                  Details
                </Typography>
                {[
                  { label: 'Project', value: project?.name },
                  { label: 'Task ID', value: task._id, mono: true },
                  { label: 'Source', value: `Trello · ${task.source?.listName}` },
                  { label: 'Created', value: formatDate(task.createdAt) },
                  { label: 'Updated', value: formatDate(task.updatedAt) },
                ].map(({ label, value, mono }) => (
                  <Box
                    key={label}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      py: 0.875,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 'none' },
                      gap: 1,
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography
                      variant="caption"
                      color="text.primary"
                      fontWeight={500}
                      fontFamily={mono ? 'monospace' : 'inherit'}
                      sx={{ textAlign: 'right', wordBreak: 'break-all' }}
                    >
                      {value ?? '—'}
                    </Typography>
                  </Box>
                ))}
              </GlassCard>

              {/* Target repos */}
              {task.targetRepos?.length > 0 && (
                <GlassCard sx={{ p: 2, mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em" sx={{ display: 'block', mb: 1.5 }}>
                    Target Repositories
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {task.targetRepos.map((name) => (
                      <Chip
                        key={name}
                        label={name}
                        size="small"
                        sx={{
                          fontSize: '0.625rem',
                          height: 20,
                          color: '#6366f1',
                          backgroundColor: alpha('#6366f1', 0.08),
                          border: `1px solid ${alpha('#6366f1', 0.15)}`,
                          fontFamily: 'monospace',
                          '& .MuiChip-label': { px: 0.75 },
                        }}
                      />
                    ))}
                  </Box>
                </GlassCard>
              )}

              {/* Per-repo deployment results */}
              {deployments.some((d) => d.repoResults?.length > 0) && (
                <GlassCard sx={{ p: 2, mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em" sx={{ display: 'block', mb: 1.5 }}>
                    Repo Deployment Results
                  </Typography>
                  {deployments
                    .filter((d) => d.repoResults?.length > 0)
                    .flatMap((d) => d.repoResults)
                    .map((rr) => (
                      <Box
                        key={rr.repoName}
                        sx={{
                          py: 0.875,
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                          '&:last-child': { borderBottom: 'none' },
                        }}
                      >
                        <Typography variant="caption" color="text.primary" fontWeight={500} fontFamily="monospace">
                          {rr.repoName}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.25 }}>
                          {rr.branch && (
                            <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                              {rr.branch}
                            </Typography>
                          )}
                          {rr.commitHash && (
                            <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                              {rr.commitHash.slice(0, 8)}
                            </Typography>
                          )}
                        </Box>
                        {rr.diffSummary && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                            {rr.diffSummary}
                          </Typography>
                        )}
                      </Box>
                    ))}
                </GlassCard>
              )}

              {/* Assigned agents */}
              <GlassCard sx={{ p: 2, mb: 2 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em" sx={{ display: 'block', mb: 1.5 }}>
                  Assigned Agents
                </Typography>
                {assignedAgents.length === 0 ? (
                  <Typography variant="caption" color="text.secondary">No agents assigned yet</Typography>
                ) : (
                  assignedAgents.map((agent) => (
                    <Box
                      key={agent._id}
                      sx={{
                        py: 0.875,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '&:last-child': { borderBottom: 'none' },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: agent.status === 'running' ? '#f59e0b' : '#334155',
                            flexShrink: 0,
                          }}
                        />
                        <Typography variant="caption" color="text.primary" fontWeight={500} flex={1} noWrap>
                          {agent.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                          {agent.status}
                        </Typography>
                      </Box>
                      {agent.capabilities?.length > 0 && (
                        <Box sx={{ mt: 0.5, ml: 1.75, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {agent.capabilities.map((cap) => (
                            <Chip
                              key={cap}
                              label={cap}
                              size="small"
                              sx={{
                                fontSize: '0.5625rem',
                                height: 16,
                                color: '#8b5cf6',
                                backgroundColor: alpha('#8b5cf6', 0.08),
                                border: `1px solid ${alpha('#8b5cf6', 0.15)}`,
                                '& .MuiChip-label': { px: 0.625 },
                              }}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>
                  ))
                )}
              </GlassCard>

              {/* Executions summary */}
              {executions.length > 0 && (
                <GlassCard sx={{ p: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em" sx={{ display: 'block', mb: 1.5 }}>
                    Executions ({executions.length})
                  </Typography>
                  {executions.map((exec) => {
                    const agent = typeof exec.agentId === 'object' ? exec.agentId : null;
                    const duration = exec.finishedAt && exec.startedAt
                      ? Math.round((new Date(exec.finishedAt) - new Date(exec.startedAt)) / 1000)
                      : null;
                    return (
                      <Box
                        key={exec._id}
                        sx={{
                          py: 0.875,
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                          '&:last-child': { borderBottom: 'none' },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.25 }}>
                          <Typography variant="caption" color="text.primary" fontWeight={500} noWrap flex={1}>
                            {agent?.name ?? exec.agentId}
                          </Typography>
                          <StatusChip status={exec.status} />
                        </Box>
                        {duration && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AccessTimeRoundedIcon sx={{ fontSize: 10, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">{duration}s</Typography>
                          </Box>
                        )}
                      </Box>
                    );
                  })}
                </GlassCard>
              )}
            </Grid2>
          </Grid2>
        </motion.div>
      ) : (
        <Typography variant="body2" color="text.secondary">Task not found</Typography>
      )}
    </AppShell>
  );
}
