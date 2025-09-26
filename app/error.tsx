'use client';

import React from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Container,
  Alert
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import HomeIcon from '@mui/icons-material/Home';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const isNetworkError = error.message.includes('fetch') || error.message.includes('network');
  const isAPIError = error.message.includes('API') || error.message.includes('Rate limit');

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          py: 4
        }}
      >
        <Paper
          sx={{
            p: 4,
            textAlign: 'center',
            maxWidth: 600,
            width: '100%'
          }}
          elevation={3}
        >
          <ErrorOutlineIcon
            sx={{
              fontSize: 80,
              color: 'error.main',
              mb: 2
            }}
          />

          <Typography variant="h4" component="h1" gutterBottom>
            Oops! Something went wrong
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            We encountered an unexpected error while loading the stock dashboard.
          </Typography>

          {isNetworkError && (
            <Alert severity="warning" sx={{ mb: 3, textAlign: 'left' }}>
              <strong>Network Error:</strong> Please check your internet connection and try again.
            </Alert>
          )}

          {isAPIError && (
            <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
              <strong>API Error:</strong> The stock data service is temporarily unavailable. Please try again in a few moments.
            </Alert>
          )}

          <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
            <strong>Error Details:</strong> {error.message}
            {error.digest && (
              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                Error ID: {error.digest}
              </Typography>
            )}
          </Alert>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={reset}
              size="large"
            >
              Try Again
            </Button>

            <Button
              variant="outlined"
              startIcon={<HomeIcon />}
              onClick={() => window.location.href = '/'}
              size="large"
            >
              Go Home
            </Button>
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ mt: 3, display: 'block' }}>
            If this problem persists, please contact support or try refreshing the page.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
}