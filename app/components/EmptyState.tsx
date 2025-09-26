'use client';

import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import RefreshIcon from '@mui/icons-material/Refresh';

interface EmptyStateProps {
  variant: 'search' | 'data' | 'error';
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  searchQuery?: string;
}

export default function EmptyState({
  variant,
  title,
  message,
  actionLabel,
  onAction,
  searchQuery
}: EmptyStateProps) {
  const getIcon = () => {
    switch (variant) {
      case 'search':
        return <SearchOffIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />;
      case 'data':
        return <TrendingUpIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />;
      case 'error':
        return <RefreshIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />;
      default:
        return <SearchOffIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />;
    }
  };

  const getSuggestions = () => {
    if (variant === 'search' && searchQuery) {
      return (
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Suggestions:
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            • Try searching for popular stocks like "AAPL", "GOOGL", "MSFT"
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            • Use company names like "Apple", "Microsoft", "Tesla"
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            • Check spelling and try shorter terms
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            • Remove special characters and extra spaces
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Paper
      sx={{
        p: 4,
        textAlign: 'center',
        minHeight: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}
      elevation={0}
      variant="outlined"
    >
      {getIcon()}

      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 400 }}>
        {message}
      </Typography>

      {searchQuery && (
        <Typography variant="body2" sx={{ mb: 2 }}>
          No results found for <strong>"{searchQuery}"</strong>
        </Typography>
      )}

      {getSuggestions()}

      {actionLabel && onAction && (
        <Button
          variant="contained"
          onClick={onAction}
          sx={{ mt: 3 }}
          startIcon={variant === 'error' ? <RefreshIcon /> : <TrendingUpIcon />}
        >
          {actionLabel}
        </Button>
      )}
    </Paper>
  );
}