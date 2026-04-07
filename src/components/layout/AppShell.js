'use client';
import { Box } from '@mui/material';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell({ title, subtitle, actions, children }) {
  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        <Topbar title={title} subtitle={subtitle} actions={actions} />
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 3,
            '&::-webkit-scrollbar': { width: 6 },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': { background: '#1e1e2e', borderRadius: 3 },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
