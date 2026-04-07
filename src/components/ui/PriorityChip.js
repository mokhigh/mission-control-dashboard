'use client';
import { Chip, alpha } from '@mui/material';

const PRIORITY_CONFIG = {
  low:      { color: '#64748b' },
  medium:   { color: '#f59e0b' },
  high:     { color: '#f97316' },
  critical: { color: '#ef4444' },
};

export default function PriorityChip({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.medium;
  return (
    <Chip
      label={priority}
      size="small"
      sx={{
        color: cfg.color,
        backgroundColor: alpha(cfg.color, 0.1),
        border: `1px solid ${alpha(cfg.color, 0.2)}`,
        fontSize: '0.6875rem',
        fontWeight: 500,
        height: 20,
        textTransform: 'capitalize',
        '& .MuiChip-label': { px: 1 },
      }}
    />
  );
}
