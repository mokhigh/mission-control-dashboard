'use client';
import { Box, Typography, alpha } from '@mui/material';
import { motion } from 'motion/react';
import GlassCard from './GlassCard';

export default function MetricCard({ label, value, sub, icon, color = '#6366f1', trend }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <GlassCard sx={{ p: 2.5 }} hover>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={500} textTransform="uppercase" letterSpacing="0.06em">
              {label}
            </Typography>
            <Typography
              variant="h4"
              fontWeight={700}
              letterSpacing="-0.03em"
              sx={{ mt: 0.75, mb: 0.5, color: 'text.primary', fontSize: '1.75rem' }}
            >
              {value}
            </Typography>
            {sub && (
              <Typography variant="caption" color="text.secondary">
                {sub}
              </Typography>
            )}
          </Box>
          {icon && (
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '10px',
                backgroundColor: alpha(color, 0.12),
                border: `1px solid ${alpha(color, 0.2)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color,
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          )}
        </Box>
      </GlassCard>
    </motion.div>
  );
}
