'use client';
import { Chip, alpha } from '@mui/material';

const STATUS_CONFIG = {
  pending:  { label: 'Pending',  color: '#64748b', bg: alpha('#64748b', 0.12) },
  running:  { label: 'Running',  color: '#f59e0b', bg: alpha('#f59e0b', 0.12) },
  review:   { label: 'Review',   color: '#22d3ee', bg: alpha('#22d3ee', 0.12) },
  approved: { label: 'Approved', color: '#10b981', bg: alpha('#10b981', 0.12) },
  deployed: { label: 'Deployed', color: '#6366f1', bg: alpha('#6366f1', 0.12) },
  failed:   { label: 'Failed',   color: '#ef4444', bg: alpha('#ef4444', 0.12) },
  // agent statuses
  idle:     { label: 'Idle',     color: '#64748b', bg: alpha('#64748b', 0.10) },
  success:  { label: 'Success',  color: '#10b981', bg: alpha('#10b981', 0.12) },
  error:    { label: 'Error',    color: '#ef4444', bg: alpha('#ef4444', 0.12) },
  queued:   { label: 'Queued',   color: '#f59e0b', bg: alpha('#f59e0b', 0.10) },
};

export default function StatusChip({ status, size = 'small' }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, color: '#64748b', bg: alpha('#64748b', 0.1) };
  return (
    <Chip
      label={cfg.label}
      size={size}
      sx={{
        color: cfg.color,
        backgroundColor: cfg.bg,
        border: `1px solid ${alpha(cfg.color, 0.25)}`,
        fontWeight: 500,
        fontSize: '0.6875rem',
        height: 20,
        '& .MuiChip-label': { px: 1 },
      }}
    />
  );
}
