'use client';
import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Collapse,
  IconButton,
  Chip,
  alpha,
  Skeleton,
} from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import TerminalRoundedIcon from '@mui/icons-material/TerminalRounded';
import { motion, AnimatePresence } from 'motion/react';

const LEVEL_COLORS = {
  info:  { color: '#94a3b8', dot: '#3b82f6' },
  warn:  { color: '#fbbf24', dot: '#f59e0b' },
  error: { color: '#f87171', dot: '#ef4444' },
  debug: { color: '#64748b', dot: '#475569' },
};

function LogLine({ log, index }) {
  const cfg = LEVEL_COLORS[log.level] ?? LEVEL_COLORS.info;
  const time = new Date(log.timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02, duration: 0.2 }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          px: 2,
          py: 0.5,
          fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
          fontSize: '0.75rem',
          lineHeight: 1.6,
          '&:hover': { backgroundColor: alpha('#ffffff', 0.02) },
        }}
      >
        <Typography
          sx={{ color: '#334155', fontSize: '0.6875rem', fontFamily: 'inherit', flexShrink: 0, mt: 0.1 }}
        >
          {time}
        </Typography>
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: cfg.dot,
            flexShrink: 0,
            mt: 0.6,
            filter: log.level === 'error' ? `drop-shadow(0 0 2px ${cfg.dot})` : 'none',
          }}
        />
        <Typography
          sx={{
            color: cfg.color,
            fontFamily: 'inherit',
            fontSize: '0.75rem',
            flex: 1,
            wordBreak: 'break-all',
          }}
        >
          {log.message}
        </Typography>
        {log.meta && Object.keys(log.meta).length > 0 && (
          <Typography sx={{ color: '#334155', fontFamily: 'inherit', fontSize: '0.6875rem', flexShrink: 0 }}>
            {JSON.stringify(log.meta)}
          </Typography>
        )}
      </Box>
    </motion.div>
  );
}

function ExecutionLogGroup({ execution, logs }) {
  const [open, setOpen] = useState(true);
  const agent = typeof execution.agentId === 'object' ? execution.agentId : null;
  const hasErrors = logs.some((l) => l.level === 'error');

  const duration = execution.finishedAt && execution.startedAt
    ? Math.round((new Date(execution.finishedAt) - new Date(execution.startedAt)) / 1000)
    : null;

  return (
    <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
      <Box
        onClick={() => setOpen(!open)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1.25,
          cursor: 'pointer',
          backgroundColor: alpha('#ffffff', 0.015),
          '&:hover': { backgroundColor: alpha('#ffffff', 0.03) },
          borderBottom: open ? '1px solid' : 'none',
          borderColor: 'divider',
        }}
      >
        <TerminalRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
        <Typography variant="body2" fontWeight={500} color="text.primary" sx={{ flex: 1 }}>
          {agent?.name ?? execution.agentId}
        </Typography>
        {hasErrors && (
          <Chip label="errors" size="small" sx={{ fontSize: '0.625rem', height: 18, color: '#ef4444', backgroundColor: alpha('#ef4444', 0.1), border: `1px solid ${alpha('#ef4444', 0.2)}`, '& .MuiChip-label': { px: 0.75 } }} />
        )}
        <Chip
          label={execution.status}
          size="small"
          sx={{
            fontSize: '0.625rem',
            height: 18,
            color: execution.status === 'success' ? '#10b981' : execution.status === 'error' ? '#ef4444' : execution.status === 'running' ? '#f59e0b' : '#64748b',
            backgroundColor: alpha(execution.status === 'success' ? '#10b981' : execution.status === 'error' ? '#ef4444' : execution.status === 'running' ? '#f59e0b' : '#64748b', 0.1),
            '& .MuiChip-label': { px: 0.75 },
          }}
        />
        {duration && (
          <Typography variant="caption" color="text.secondary">
            {duration}s
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary">
          {logs.length} lines
        </Typography>
        {open ? (
          <ExpandLessRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
        ) : (
          <ExpandMoreRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
        )}
      </Box>
      <Collapse in={open}>
        <Box
          sx={{
            backgroundColor: '#080810',
            borderBottom: open ? '1px solid' : 'none',
            borderColor: 'divider',
            py: 0.5,
          }}
        >
          {logs.map((log, i) => (
            <LogLine key={log._id} log={log} index={i} />
          ))}
          {execution.status === 'running' && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 0.5 }}>
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: '#f59e0b',
                  animation: 'pulse 1.5s ease-in-out infinite',
                  '@keyframes pulse': {
                    '0%, 100%': { opacity: 1 },
                    '50%': { opacity: 0.3 },
                  },
                }}
              />
              <Typography sx={{ color: '#475569', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                agent is processing...
              </Typography>
            </Box>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}

export default function LogsViewer({ executions, logsByExecution, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logsByExecution]);

  if (loading) {
    return (
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} animation="wave" height={20} />
        ))}
      </Box>
    );
  }

  if (!executions?.length) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No executions yet for this task
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#0a0a12', borderRadius: '0 0 14px 14px', overflow: 'hidden' }}>
      {executions.map((exec) => (
        <ExecutionLogGroup
          key={exec._id}
          execution={exec}
          logs={logsByExecution[exec._id] ?? []}
        />
      ))}
      <div ref={bottomRef} />
    </Box>
  );
}
