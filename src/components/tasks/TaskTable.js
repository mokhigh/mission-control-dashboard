'use client';
import { useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputAdornment,
  TextField,
  Stack,
  Skeleton,
  alpha,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';

const MotionTableRow = motion.create(TableRow);
import StatusChip from '@/components/ui/StatusChip';
import PriorityChip from '@/components/ui/PriorityChip';
import GlassCard from '@/components/ui/GlassCard';

const STATUSES = ['all', 'pending', 'running', 'review', 'approved', 'deployed', 'failed'];

function formatRelative(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function TaskTable({ tasks, loading, projectId: filterProjectId, projects = [] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState(filterProjectId ?? 'all');

  const filtered = (tasks ?? []).filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getProjectName = (id) => {
    if (typeof id === 'object' && id?.name) return id.name;
    return projects.find((p) => p._id === id)?.name ?? id;
  };
  const getAgentNames = (agents) => {
    if (!agents?.length) return '—';
    return agents.map((a) => (typeof a === 'object' ? a.name : a)).join(', ');
  };

  return (
    <GlassCard>
      {/* Filters */}
      <Box sx={{ px: 2.5, py: 2, display: 'flex', gap: 1.5, flexWrap: 'wrap', borderBottom: '1px solid', borderColor: 'divider' }}>
        <TextField
          size="small"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
          sx={{ width: 220 }}
        />
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} displayEmpty>
            {STATUSES.map((s) => (
              <MenuItem key={s} value={s} sx={{ fontSize: '0.8125rem', textTransform: 'capitalize' }}>
                {s === 'all' ? 'All statuses' : s}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {!filterProjectId && (
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <Select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} displayEmpty>
              <MenuItem value="all" sx={{ fontSize: '0.8125rem' }}>All projects</MenuItem>
              {projects.map((p) => (
                <MenuItem key={p._id} value={p._id} sx={{ fontSize: '0.8125rem' }}>
                  {p.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            {filtered.length} task{filtered.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Task</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Agents</TableCell>
              <TableCell>Updated</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton animation="wave" height={20} /></TableCell>
                    ))}
                  </TableRow>
                ))
              : filtered.map((task, idx) => (
                  <MotionTableRow
                    key={task._id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.25 }}
                    onClick={() => router.push(`/tasks/${task._id}`)}
                    style={{ cursor: 'pointer' }}
                    hover
                  >
                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        color="text.primary"
                        sx={{
                          maxWidth: 340,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {task.title}
                      </Typography>
                    </TableCell>
                    <TableCell><StatusChip status={task.status} /></TableCell>
                    <TableCell><PriorityChip priority={task.priority} /></TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {getProjectName(task.projectId)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 180, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {getAgentNames(task.assignedAgents)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {formatRelative(task.updatedAt)}
                      </Typography>
                    </TableCell>
                  </MotionTableRow>
                ))}
            {!loading && filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="text.secondary">
                    No tasks match your filters
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </GlassCard>
  );
}
