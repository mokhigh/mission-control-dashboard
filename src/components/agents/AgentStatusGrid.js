'use client';
import { Box, Grid2, Typography, Chip, alpha, Tooltip } from '@mui/material';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { motion } from 'motion/react';
import GlassCard from '@/components/ui/GlassCard';

const TYPE_COLORS = {
  orchestrator: '#8b5cf6',
  backend: '#22d3ee',
  frontend: '#f59e0b',
  devops: '#10b981',
  reviewer: '#6366f1',
  custom: '#64748b',
};

const STATUS_DOT = {
  running: '#f59e0b',
  idle: '#475569',
  failed: '#ef4444',
  success: '#10b981',
};

export default function AgentStatusGrid({ agents, projects = [] }) {
  if (!agents?.length) return null;

  const getProjectName = (id) => {
    if (!id) return 'Global';
    if (typeof id === 'object' && id?.name) return id.name;
    return projects.find((p) => p._id === id)?.name ?? id;
  };

  return (
    <Grid2 container spacing={1.5}>
      {agents.map((agent, idx) => {
        const typeColor = TYPE_COLORS[agent.type] ?? '#64748b';
        const statusColor = STATUS_DOT[agent.status] ?? '#475569';

        return (
          <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={agent._id}>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05, duration: 0.25 }}
              style={{ height: '100%' }}
            >
              <GlassCard hover sx={{ p: 2, height: '100%', cursor: 'default' }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      backgroundColor: alpha(typeColor, 0.12),
                      border: `1px solid ${alpha(typeColor, 0.25)}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: typeColor,
                    }}
                  >
                    <SmartToyRoundedIcon sx={{ fontSize: 18 }} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                      <Tooltip title={`Status: ${agent.status}`}>
                        <FiberManualRecordIcon
                          sx={{
                            fontSize: 8,
                            color: statusColor,
                            filter: agent.status === 'running' ? `drop-shadow(0 0 3px ${statusColor})` : 'none',
                          }}
                        />
                      </Tooltip>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        color="text.primary"
                        noWrap
                        sx={{ fontSize: '0.8125rem' }}
                      >
                        {agent.name}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', mb: 1 }}>
                      {getProjectName(agent.projectId)}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      <Chip
                        label={agent.type}
                        size="small"
                        sx={{
                          fontSize: '0.625rem',
                          height: 18,
                          color: typeColor,
                          backgroundColor: alpha(typeColor, 0.1),
                          border: `1px solid ${alpha(typeColor, 0.2)}`,
                          '& .MuiChip-label': { px: 0.75 },
                        }}
                      />
                      <Chip
                        label={agent.model.replace('claude-', '')}
                        size="small"
                        sx={{
                          fontSize: '0.625rem',
                          height: 18,
                          color: '#64748b',
                          backgroundColor: alpha('#64748b', 0.08),
                          border: `1px solid ${alpha('#64748b', 0.15)}`,
                          '& .MuiChip-label': { px: 0.75 },
                        }}
                      />
                    </Box>
                    {agent.capabilities?.length > 0 && (
                      <Box sx={{ mt: 0.75, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {agent.capabilities.slice(0, 3).map((cap) => (
                          <Chip
                            key={cap}
                            label={cap}
                            size="small"
                            sx={{
                              fontSize: '0.5625rem',
                              height: 16,
                              color: alpha(typeColor, 0.85),
                              backgroundColor: alpha(typeColor, 0.06),
                              border: `1px solid ${alpha(typeColor, 0.12)}`,
                              '& .MuiChip-label': { px: 0.625 },
                            }}
                          />
                        ))}
                        {agent.capabilities.length > 3 && (
                          <Tooltip title={agent.capabilities.slice(3).join(', ')}>
                            <Chip
                              label={`+${agent.capabilities.length - 3}`}
                              size="small"
                              sx={{
                                fontSize: '0.5625rem',
                                height: 16,
                                color: '#64748b',
                                backgroundColor: alpha('#64748b', 0.06),
                                border: `1px solid ${alpha('#64748b', 0.12)}`,
                                '& .MuiChip-label': { px: 0.625 },
                              }}
                            />
                          </Tooltip>
                        )}
                      </Box>
                    )}
                  </Box>
                </Box>
                <Box
                  sx={{
                    mt: 1.5,
                    pt: 1.5,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Tasks handled
                    </Typography>
                    <Typography variant="body2" fontWeight={600} color="text.primary">
                      {agent.tasksHandled}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Status
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight={500}
                      sx={{ color: statusColor, textTransform: 'capitalize' }}
                    >
                      {agent.status}
                    </Typography>
                  </Box>
                </Box>
              </GlassCard>
            </motion.div>
          </Grid2>
        );
      })}
    </Grid2>
  );
}
