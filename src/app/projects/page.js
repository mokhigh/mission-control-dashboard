'use client';
import { useState, useEffect } from 'react';
import {
  Box,
  Grid2,
  Typography,
  Chip,
  alpha,
  Button,
} from '@mui/material';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';
import StorageRoundedIcon from '@mui/icons-material/StorageRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import AppShell from '@/components/layout/AppShell';
import GlassCard from '@/components/ui/GlassCard';
import { fetchProjects } from '@/services/api';

const ACCENT_COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects().then((p) => {
      setProjects(p);
      setLoading(false);
    });
  }, []);

  return (
    <AppShell title="Projects" subtitle={`${projects.length} projects`}>
      <Grid2 container spacing={2}>
        {projects.map((project, idx) => {
          const accent = ACCENT_COLORS[idx % ACCENT_COLORS.length];
          return (
            <Grid2 size={{ xs: 12, md: 6, lg: 4 }} key={project._id}>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08, duration: 0.3 }}
                style={{ height: '100%' }}
              >
                <GlassCard hover sx={{ p: 0, height: '100%', cursor: 'pointer' }} onClick={() => router.push(`/projects/${project._id}`)}>
                  {/* Top accent line */}
                  <Box sx={{ height: 3, background: `linear-gradient(90deg, ${accent}, transparent)`, borderRadius: '14px 14px 0 0' }} />

                  <Box sx={{ p: 2.5 }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '10px',
                          backgroundColor: alpha(accent, 0.12),
                          border: `1px solid ${alpha(accent, 0.25)}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: accent,
                          flexShrink: 0,
                        }}
                      >
                        <FolderOpenRoundedIcon />
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body1" fontWeight={600} color="text.primary" noWrap>
                          {project.name}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.75, mt: 0.5 }}>
                          <Chip
                            label={project.type}
                            size="small"
                            sx={{
                              fontSize: '0.625rem',
                              height: 18,
                              color: accent,
                              backgroundColor: alpha(accent, 0.1),
                              border: `1px solid ${alpha(accent, 0.2)}`,
                              '& .MuiChip-label': { px: 0.75 },
                            }}
                          />
                          <Chip
                            label={project.slug}
                            size="small"
                            sx={{
                              fontSize: '0.625rem',
                              height: 18,
                              color: '#475569',
                              backgroundColor: alpha('#475569', 0.08),
                              '& .MuiChip-label': { px: 0.75 },
                              fontFamily: 'monospace',
                            }}
                          />
                        </Box>
                      </Box>
                    </Box>

                    {/* Stats row */}
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 0,
                        mb: 2,
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      {[
                        { icon: <AssignmentRoundedIcon sx={{ fontSize: 13 }} />, label: 'Tasks', value: project.taskCount },
                        { icon: <SmartToyRoundedIcon sx={{ fontSize: 13 }} />, label: 'Agents', value: project.agentCount },
                        { icon: <StorageRoundedIcon sx={{ fontSize: 13 }} />, label: 'Repos', value: project.repositories.length },
                      ].map((stat, i) => (
                        <Box
                          key={stat.label}
                          sx={{
                            flex: 1,
                            py: 1.25,
                            px: 1,
                            textAlign: 'center',
                            borderRight: i < 2 ? '1px solid' : 'none',
                            borderColor: 'divider',
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'center', color: 'text.secondary', mb: 0.25 }}>
                            {stat.icon}
                          </Box>
                          <Typography variant="body2" fontWeight={700} color="text.primary">
                            {stat.value}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {stat.label}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    {/* Success rate */}
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                        <Typography variant="caption" color="text.secondary">Success rate</Typography>
                        <Typography variant="caption" fontWeight={600} sx={{ color: accent }}>
                          {project.successRate}%
                        </Typography>
                      </Box>
                      <Box sx={{ height: 4, borderRadius: 2, backgroundColor: alpha('#ffffff', 0.06) }}>
                        <Box
                          sx={{
                            height: '100%',
                            borderRadius: 2,
                            width: `${project.successRate}%`,
                            background: `linear-gradient(90deg, ${accent}, ${alpha(accent, 0.6)})`,
                            transition: 'width 0.8s ease',
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Repos */}
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
                      {project.repositories.slice(0, 2).map((repo) => (
                        <Chip
                          key={repo.name}
                          icon={<GitHubIcon sx={{ fontSize: '11px !important' }} />}
                          label={repo.name}
                          size="small"
                          sx={{
                            fontSize: '0.625rem',
                            height: 20,
                            color: '#475569',
                            backgroundColor: alpha('#475569', 0.06),
                            border: `1px solid ${alpha('#475569', 0.12)}`,
                            '& .MuiChip-label': { px: 0.75 },
                            '& .MuiChip-icon': { color: '#475569', ml: 0.5 },
                          }}
                        />
                      ))}
                      {project.repositories.length > 2 && (
                        <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                          +{project.repositories.length - 2} more
                        </Typography>
                      )}
                    </Box>

                    {/* Environments */}
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {project.environments.map((env) => (
                        <Chip
                          key={env.name}
                          label={env.name}
                          size="small"
                          sx={{
                            fontSize: '0.625rem',
                            height: 18,
                            color: env.name === 'prod' ? '#ef4444' : env.name === 'staging' ? '#f59e0b' : '#10b981',
                            backgroundColor: alpha(env.name === 'prod' ? '#ef4444' : env.name === 'staging' ? '#f59e0b' : '#10b981', 0.08),
                            '& .MuiChip-label': { px: 0.75 },
                          }}
                        />
                      ))}
                    </Box>
                  </Box>

                  <Box sx={{ px: 2.5, pb: 2, borderTop: '1px solid', borderColor: 'divider', pt: 1.5, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      size="small"
                      endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 13 }} />}
                      sx={{ color: accent, fontSize: '0.75rem', fontWeight: 500, p: 0, minWidth: 0, '&:hover': { background: 'none', opacity: 0.8 } }}
                    >
                      View project
                    </Button>
                  </Box>
                </GlassCard>
              </motion.div>
            </Grid2>
          );
        })}
      </Grid2>
    </AppShell>
  );
}
