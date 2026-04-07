'use client';
import { Box, alpha } from '@mui/material';

export default function GlassCard({ children, sx = {}, hover = false, ...props }) {
  return (
    <Box
      sx={{
        backgroundColor: '#111118',
        border: '1px solid #1e1e2e',
        borderRadius: '14px',
        overflow: 'hidden',
        transition: hover ? 'border-color 0.2s, box-shadow 0.2s' : undefined,
        ...(hover && {
          '&:hover': {
            borderColor: alpha('#6366f1', 0.4),
            boxShadow: `0 0 0 1px ${alpha('#6366f1', 0.12)}, 0 8px 32px ${alpha('#000', 0.4)}`,
          },
        }),
        ...sx,
      }}
      {...props}
    >
      {children}
    </Box>
  );
}
