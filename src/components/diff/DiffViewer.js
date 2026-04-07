'use client';
import { useState } from 'react';
import {
  Box,
  Typography,
  Collapse,
  Chip,
  alpha,
} from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { motion } from 'motion/react';

function DiffLine({ line, lineNum }) {
  const bg =
    line.type === 'add'
      ? alpha('#10b981', 0.08)
      : line.type === 'remove'
      ? alpha('#ef4444', 0.08)
      : 'transparent';

  const color =
    line.type === 'add'
      ? '#4ade80'
      : line.type === 'remove'
      ? '#f87171'
      : '#94a3b8';

  const prefix =
    line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';

  return (
    <Box
      sx={{
        display: 'flex',
        backgroundColor: bg,
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        fontSize: '0.75rem',
        lineHeight: 1.7,
        borderLeft: '2px solid',
        borderColor:
          line.type === 'add'
            ? alpha('#10b981', 0.5)
            : line.type === 'remove'
            ? alpha('#ef4444', 0.5)
            : 'transparent',
      }}
    >
      <Box
        sx={{
          width: 48,
          px: 1,
          color: '#334155',
          userSelect: 'none',
          flexShrink: 0,
          textAlign: 'right',
          borderRight: '1px solid #1a1a2e',
        }}
      >
        {lineNum}
      </Box>
      <Box
        sx={{
          width: 20,
          px: 0.5,
          color: color,
          userSelect: 'none',
          flexShrink: 0,
          textAlign: 'center',
          borderRight: '1px solid #1a1a2e',
        }}
      >
        {prefix}
      </Box>
      <Box sx={{ px: 1.5, flex: 1, color, whiteSpace: 'pre', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {line.content || ' '}
      </Box>
    </Box>
  );
}

function FileBlock({ file, index }) {
  const [open, setOpen] = useState(true);

  const fileName = file.path.split('/').pop();
  const dirPath = file.path.includes('/') ? file.path.substring(0, file.path.lastIndexOf('/')) : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <Box
        sx={{
          border: '1px solid #1e1e2e',
          borderRadius: '10px',
          overflow: 'hidden',
          mb: 1.5,
        }}
      >
        {/* File header */}
        <Box
          onClick={() => setOpen(!open)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2,
            py: 1.25,
            backgroundColor: '#0f0f18',
            cursor: 'pointer',
            '&:hover': { backgroundColor: '#111120' },
            borderBottom: open ? '1px solid #1e1e2e' : 'none',
          }}
        >
          <InsertDriveFileOutlinedIcon sx={{ fontSize: 14, color: '#475569' }} />
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
              {dirPath && (
                <Typography sx={{ fontSize: '0.75rem', color: '#475569', fontFamily: 'monospace' }}>
                  {dirPath}/
                </Typography>
              )}
              <Typography sx={{ fontSize: '0.8125rem', color: '#e2e8f0', fontFamily: 'monospace', fontWeight: 500 }}>
                {fileName}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
              <AddRoundedIcon sx={{ fontSize: 10, color: '#10b981' }} />
              <Typography sx={{ fontSize: '0.6875rem', color: '#10b981', fontFamily: 'monospace' }}>
                {file.additions}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
              <RemoveRoundedIcon sx={{ fontSize: 10, color: '#ef4444' }} />
              <Typography sx={{ fontSize: '0.6875rem', color: '#ef4444', fontFamily: 'monospace' }}>
                {file.deletions}
              </Typography>
            </Box>
          </Box>
          {open ? (
            <ExpandLessRoundedIcon sx={{ fontSize: 14, color: '#475569' }} />
          ) : (
            <ExpandMoreRoundedIcon sx={{ fontSize: 14, color: '#475569' }} />
          )}
        </Box>

        <Collapse in={open}>
          <Box sx={{ backgroundColor: '#07070f', overflowX: 'auto' }}>
            {file.hunks?.map((hunk, hi) => (
              <Box key={hi}>
                {/* Hunk header */}
                <Box
                  sx={{
                    px: 2,
                    py: 0.375,
                    backgroundColor: alpha('#22d3ee', 0.05),
                    borderTop: hi > 0 ? '1px solid #1e1e2e' : 'none',
                    borderBottom: '1px solid #1e1e2e',
                    fontFamily: 'monospace',
                    fontSize: '0.6875rem',
                    color: '#22d3ee',
                  }}
                >
                  {hunk.header}
                </Box>
                {hunk.lines?.map((line, li) => (
                  <DiffLine key={li} line={line} lineNum={li + 1} />
                ))}
              </Box>
            ))}
          </Box>
        </Collapse>
      </Box>
    </motion.div>
  );
}

export default function DiffViewer({ files, commitHash, diffSummary }) {
  if (!files?.length) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No diff available
        </Typography>
      </Box>
    );
  }

  const totalAdditions = files.reduce((s, f) => s + f.additions, 0);
  const totalDeletions = files.reduce((s, f) => s + f.deletions, 0);

  return (
    <Box>
      {/* Diff summary bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 2,
          px: 0.5,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="caption" color="text.secondary">
          {files.length} file{files.length !== 1 ? 's' : ''} changed
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#10b981', fontFamily: 'monospace' }}>
            +{totalAdditions}
          </Typography>
          <Typography variant="caption" sx={{ color: '#ef4444', fontFamily: 'monospace' }}>
            -{totalDeletions}
          </Typography>
        </Box>
        {commitHash && (
          <Chip
            label={commitHash}
            size="small"
            sx={{
              fontFamily: 'monospace',
              fontSize: '0.6875rem',
              height: 20,
              color: '#64748b',
              backgroundColor: alpha('#64748b', 0.08),
              border: `1px solid ${alpha('#64748b', 0.15)}`,
              '& .MuiChip-label': { px: 1 },
            }}
          />
        )}
      </Box>

      {files.map((file, i) => (
        <FileBlock key={file.path} file={file} index={i} />
      ))}
    </Box>
  );
}
