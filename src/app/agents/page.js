'use client';
import { useState, useEffect } from 'react';
import {
  Box,
  Grid2,
  Typography,
  Select,
  MenuItem,
  FormControl,
  Tabs,
  Tab,
  alpha,
} from '@mui/material';
import { motion } from 'motion/react';
import AppShell from '@/components/layout/AppShell';
import AgentStatusGrid from '@/components/agents/AgentStatusGrid';
import GlassCard from '@/components/ui/GlassCard';
import { fetchAgents, fetchProjects } from '@/services/api';

const TYPE_ORDER = ['orchestrator', 'backend', 'frontend', 'devops', 'reviewer', 'custom'];

export default function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');

  useEffect(() => {
    Promise.all([fetchAgents(), fetchProjects()]).then(([a, p]) => {
      setAgents(a);
      setProjects(p);
      setLoading(false);
    });

    const interval = setInterval(() => fetchAgents().then(setAgents), 6000);
    return () => clearInterval(interval);
  }, []);

  const filtered = agents.filter((a) => {
    if (typeFilter !== 'all' && a.type !== typeFilter) return false;
    if (projectFilter !== 'all') {
      if (projectFilter === 'global' && a.projectId !== null) return false;
      if (projectFilter !== 'global' && a.projectId !== projectFilter) return false;
    }
    return true;
  });

  const running = agents.filter((a) => a.status === 'running');
  const failed = agents.filter((a) => a.status === 'failed');
  const idle = agents.filter((a) => a.status === 'idle');

  return (
    <AppShell title="Agents" subtitle={`${agents.length} total`}>
      {/* Summary row */}
      <Grid2 container spacing={1.5} sx={{ mb: 3 }}>
        {[
          { label: 'Total', value: agents.length, color: '#6366f1' },
          { label: 'Running', value: running.length, color: '#f59e0b' },
          { label: 'Idle', value: idle.length, color: '#475569' },
          { label: 'Failed', value: failed.length, color: '#ef4444' },
        ].map((s, i) => (
          <Grid2 size={{ xs: 6, sm: 3 }} key={s.label}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.25 }}
            >
              <GlassCard sx={{ p: 2 }}>
                <Typography variant="caption" color="text.secondary" textTransform="uppercase" letterSpacing="0.06em" fontWeight={500}>
                  {s.label}
                </Typography>
                <Typography variant="h5" fontWeight={700} sx={{ color: s.color, mt: 0.5 }}>
                  {s.value}
                </Typography>
              </GlassCard>
            </motion.div>
          </Grid2>
        ))}
      </Grid2>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <MenuItem value="all" sx={{ fontSize: '0.8125rem' }}>All types</MenuItem>
            {TYPE_ORDER.map((t) => (
              <MenuItem key={t} value={t} sx={{ fontSize: '0.8125rem', textTransform: 'capitalize' }}>
                {t}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <MenuItem value="all" sx={{ fontSize: '0.8125rem' }}>All projects</MenuItem>
            <MenuItem value="global" sx={{ fontSize: '0.8125rem' }}>Global only</MenuItem>
            {projects.map((p) => (
              <MenuItem key={p._id} value={p._id} sx={{ fontSize: '0.8125rem' }}>
                {p.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            {filtered.length} agent{filtered.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
      </Box>

      {!loading && <AgentStatusGrid agents={filtered} />}
    </AppShell>
  );
}
