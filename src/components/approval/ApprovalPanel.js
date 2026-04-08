'use client';
import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Divider,
  alpha,
  CircularProgress,
} from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded';
import { motion, AnimatePresence } from 'motion/react';
import { approveDeployment, rejectDeployment } from '@/services/api';

export default function ApprovalPanel({ deployment, onUpdate }) {
  const [loading, setLoading] = useState(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');

  if (!deployment) return null;

  if (deployment.status === 'approved') {
    return (
      <Box
        sx={{
          p: 2.5,
          borderRadius: '12px',
          backgroundColor: alpha('#10b981', 0.06),
          border: `1px solid ${alpha('#10b981', 0.2)}`,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            backgroundColor: alpha('#10b981', 0.15),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#10b981',
          }}
        >
          <CheckRoundedIcon sx={{ fontSize: 18 }} />
        </Box>
        <Box>
          <Typography variant="body2" fontWeight={600} color="#10b981">
            Approved for deployment
          </Typography>
          <Typography variant="caption" color="text.secondary">
            By {deployment.approvedBy} ·{' '}
            {deployment.approvedAt ? new Date(deployment.approvedAt).toLocaleString() : ''}
          </Typography>
        </Box>
      </Box>
    );
  }

  if (deployment.status === 'rejected') {
    return (
      <Box
        sx={{
          p: 2.5,
          borderRadius: '12px',
          backgroundColor: alpha('#ef4444', 0.06),
          border: `1px solid ${alpha('#ef4444', 0.2)}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75 }}>
          <CloseRoundedIcon sx={{ fontSize: 18, color: '#ef4444' }} />
          <Typography variant="body2" fontWeight={600} color="#ef4444">
            Deployment rejected
          </Typography>
        </Box>
        {deployment.rejectionReason && (
          <Typography variant="caption" color="text.secondary">
            Reason: {deployment.rejectionReason}
          </Typography>
        )}
      </Box>
    );
  }

  if (deployment.status !== 'pending') return null;

  const handleApprove = async () => {
    setLoading('approve');
    try {
      const updated = await approveDeployment(deployment._id);
      onUpdate?.(updated);
    } finally {
      setLoading(null);
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) return;
    setLoading('reject');
    try {
      const updated = await rejectDeployment(deployment._id, reason);
      onUpdate?.(updated);
    } finally {
      setLoading(null);
      setRejecting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        sx={{
          p: 2.5,
          borderRadius: '12px',
          backgroundColor: alpha('#6366f1', 0.04),
          border: `1px solid ${alpha('#6366f1', 0.2)}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <RocketLaunchRoundedIcon sx={{ fontSize: 18, color: '#6366f1' }} />
          <Box>
            <Typography variant="body2" fontWeight={600} color="text.primary">
              Pending approval
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Deploy to {deployment.environment} · {deployment.commitHash}
            </Typography>
          </Box>
        </Box>

        {/* Per-repo results */}
        {deployment.repoResults?.length > 0 && (
          <Box sx={{ mb: 1.5, pl: 0.25 }}>
            {deployment.repoResults.map((rr) => (
              <Box key={rr.repoName} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#6366f1', flexShrink: 0 }} />
                <Typography variant="caption" color="text.primary" fontWeight={500} fontFamily="monospace">
                  {rr.repoName}
                </Typography>
                {rr.branch && (
                  <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                    {rr.branch}
                  </Typography>
                )}
                {rr.commitHash && (
                  <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                    {rr.commitHash.slice(0, 8)}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        )}

        {deployment.diffSummary && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5, pl: 0.25 }}>
            {deployment.diffSummary}
          </Typography>
        )}

        <AnimatePresence>
          {rejecting && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Box sx={{ mb: 1.5 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  size="small"
                  placeholder="Reason for rejection..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  sx={{ mb: 1 }}
                />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    variant="contained"
                    color="error"
                    onClick={handleReject}
                    disabled={!reason.trim() || loading === 'reject'}
                    startIcon={loading === 'reject' ? <CircularProgress size={12} color="inherit" /> : <CloseRoundedIcon />}
                  >
                    Confirm Reject
                  </Button>
                  <Button
                    size="small"
                    variant="text"
                    onClick={() => { setRejecting(false); setReason(''); }}
                    sx={{ color: 'text.secondary' }}
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {!rejecting && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              color="success"
              onClick={handleApprove}
              disabled={loading === 'approve'}
              startIcon={loading === 'approve' ? <CircularProgress size={12} color="inherit" /> : <CheckRoundedIcon />}
              sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
            >
              Approve
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => setRejecting(true)}
              startIcon={<CloseRoundedIcon />}
              sx={{ borderColor: alpha('#ef4444', 0.3), '&:hover': { borderColor: '#ef4444' } }}
            >
              Reject
            </Button>
          </Box>
        )}
      </Box>
    </motion.div>
  );
}
