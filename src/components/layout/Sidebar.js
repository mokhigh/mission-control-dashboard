'use client';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Avatar,
  Collapse,
  Badge,
  alpha,
} from '@mui/material';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import RadioButtonCheckedRoundedIcon from '@mui/icons-material/RadioButtonCheckedRounded';
import { motion } from 'motion/react';
import { fetchProjects } from '@/services/api';

const SIDEBAR_WIDTH = 240;

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <DashboardRoundedIcon fontSize="small" />, href: '/dashboard' },
  { label: 'Projects', icon: <FolderOpenRoundedIcon fontSize="small" />, href: '/projects' },
  { label: 'Tasks', icon: <AssignmentRoundedIcon fontSize="small" />, href: '/tasks' },
  { label: 'Agents', icon: <SmartToyRoundedIcon fontSize="small" />, href: '/agents' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProjects().then(setProjects).catch(() => {});
  }, []);

  const isActive = (href) => pathname === href || pathname.startsWith(href + '/');

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
          backgroundColor: '#0d0d14',
          borderRight: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Logo */}
      <Box sx={{ px: 2.5, py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <RadioButtonCheckedRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />
        </Box>
        <Box>
          <Typography variant="body1" fontWeight={600} lineHeight={1.2} letterSpacing="-0.02em">
            Mission Control
          </Typography>
          <Typography variant="caption" color="text.secondary" lineHeight={1}>
            v0.1.0-alpha
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'divider' }} />

      {/* Main Nav */}
      <Box sx={{ px: 1, pt: 1.5, flex: 1, overflowY: 'auto' }}>
        <List disablePadding>
          {NAV_ITEMS.map((item) => (
            <ListItemButton
              key={item.href}
              selected={isActive(item.href)}
              onClick={() => router.push(item.href)}
              sx={{ mb: 0.25 }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 30,
                  color: isActive(item.href) ? 'primary.main' : 'text.secondary',
                }}
              >
                {item.badge ? (
                  <Badge badgeContent={item.badge} color="primary" sx={{ '& .MuiBadge-badge': { fontSize: 9, height: 16, minWidth: 16 } }}>
                    {item.icon}
                  </Badge>
                ) : item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.8125rem',
                  fontWeight: isActive(item.href) ? 500 : 400,
                  color: isActive(item.href) ? 'text.primary' : 'text.secondary',
                }}
              />
            </ListItemButton>
          ))}
        </List>

        {/* Projects section */}
        <Box sx={{ mt: 2 }}>
          <ListItemButton
            onClick={() => setProjectsOpen(!projectsOpen)}
            sx={{ borderRadius: 2, mx: 1, px: 1.25, py: 0.5 }}
          >
            <ListItemText
              primary="Projects"
              primaryTypographyProps={{ fontSize: '0.6875rem', fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em' }}
            />
            {projectsOpen ? (
              <ExpandLessRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            ) : (
              <ExpandMoreRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            )}
          </ListItemButton>
          <Collapse in={projectsOpen}>
            <List disablePadding sx={{ mt: 0.25 }}>
              {projects.map((project, idx) => {
                const active = pathname.includes(project._id);
                const COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
                const accent = COLORS[idx % COLORS.length];
                return (
                  <motion.div
                    key={project._id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ListItemButton
                      selected={active}
                      onClick={() => router.push(`/projects/${project._id}`)}
                      sx={{ py: 0.75, mb: 0.25 }}
                    >
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <Box
                          sx={{
                            width: 18,
                            height: 18,
                            borderRadius: '5px',
                            backgroundColor: alpha(accent, 0.2),
                            border: '1px solid',
                            borderColor: alpha(accent, 0.4),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '0.5625rem',
                              fontWeight: 700,
                              color: accent,
                              lineHeight: 1,
                            }}
                          >
                            {project.name[0]}
                          </Typography>
                        </Box>
                      </ListItemIcon>
                      <ListItemText
                        primary={project.name}
                        primaryTypographyProps={{
                          fontSize: '0.8125rem',
                          fontWeight: active ? 500 : 400,
                          color: active ? 'text.primary' : 'text.secondary',
                          noWrap: true,
                        }}
                      />
                    </ListItemButton>
                  </motion.div>
                );
              })}
            </List>
          </Collapse>
        </Box>
      </Box>

      {/* User section */}
      <Divider sx={{ borderColor: 'divider' }} />
      <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar
          sx={{
            width: 28,
            height: 28,
            fontSize: '0.75rem',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            fontWeight: 600,
          }}
        >
          M
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={500} color="text.primary" noWrap>
            Mission Admin
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            admin@missioncontrol.dev
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
}
