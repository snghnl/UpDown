'use client';

import React from 'react';
import { Box, Skeleton, Paper, Grid } from '@mui/material';

interface LoadingSkeletonProps {
  variant?: 'table' | 'chart' | 'stats' | 'search';
  rows?: number;
}

export default function LoadingSkeleton({
  variant = 'table',
  rows = 5
}: LoadingSkeletonProps) {
  if (variant === 'table') {
    return (
      <Paper sx={{ p: 2, mb: 3 }}>
        {/* Table header skeleton */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <Skeleton variant="rectangular" width="10%" height={40} />
          <Skeleton variant="rectangular" width="30%" height={40} />
          <Skeleton variant="rectangular" width="15%" height={40} />
          <Skeleton variant="rectangular" width="15%" height={40} />
          <Skeleton variant="rectangular" width="15%" height={40} />
          <Skeleton variant="rectangular" width="15%" height={40} />
        </Box>

        {/* Table rows skeleton */}
        {Array.from({ length: rows }).map((_, index) => (
          <Box key={index} sx={{ display: 'flex', gap: 2, mb: 1 }}>
            <Skeleton variant="text" width="10%" height={32} />
            <Skeleton variant="text" width="30%" height={32} />
            <Skeleton variant="text" width="15%" height={32} />
            <Skeleton variant="text" width="15%" height={32} />
            <Skeleton variant="rectangular" width="15%" height={24} sx={{ borderRadius: 1 }} />
            <Skeleton variant="text" width="15%" height={32} />
          </Box>
        ))}
      </Paper>
    );
  }

  if (variant === 'chart') {
    return (
      <Paper sx={{ p: 3, height: 400 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Skeleton variant="text" width="40%" height={32} />
          <Skeleton variant="rectangular" width={200} height={32} />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <Skeleton variant="rectangular" width={300} height={32} />
        </Box>
        <Skeleton variant="rectangular" width="100%" height={300} />
      </Paper>
    );
  }

  if (variant === 'stats') {
    return (
      <Grid container spacing={2}>
        {Array.from({ length: 3 }).map((_, index) => (
          <Grid item xs={12} sm={4} key={index}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Skeleton variant="text" width="60%" height={32} sx={{ mx: 'auto' }} />
              <Skeleton variant="text" width="40%" height={20} sx={{ mx: 'auto' }} />
            </Paper>
          </Grid>
        ))}
      </Grid>
    );
  }

  if (variant === 'search') {
    return (
      <Box sx={{ width: '100%', maxWidth: 600, mb: 3 }}>
        <Skeleton variant="rectangular" width="100%" height={56} sx={{ borderRadius: 1 }} />
      </Box>
    );
  }

  return null;
}