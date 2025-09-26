'use client';

import React, { useState, useEffect } from 'react';
import { TextField, InputAdornment, Box, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

interface SearchBarProps {
  onSearch: (query: string) => void;
  initialValue?: string;
  debounceMs?: number;
  placeholder?: string;
}

export default function SearchBar({
  onSearch,
  initialValue = '',
  debounceMs = 300,
  placeholder = 'Search stocks by name or symbol...'
}: SearchBarProps) {
  const [inputValue, setInputValue] = useState(initialValue);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      const trimmedValue = inputValue.trim();
      // Limit input to 50 characters
      const limitedValue = trimmedValue.slice(0, 50);
      onSearch(limitedValue);
    }, debounceMs);

    return () => {
      clearTimeout(handler);
    };
  }, [inputValue, debounceMs, onSearch]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    // Limit input to 50 characters
    const limitedValue = value.slice(0, 50);
    setInputValue(limitedValue);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 600, mb: 3 }}>
      <TextField
        data-testid="search-input"
        fullWidth
        variant="outlined"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        aria-label="Search stocks by name or symbol"
        aria-describedby="search-help-text"
        inputProps={{
          'aria-label': 'Stock search input',
          maxLength: 50
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start" data-testid="input-adornment">
              <SearchIcon color="action" aria-hidden="true" />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            backgroundColor: 'background.paper',
            '&:hover fieldset': {
              borderColor: 'primary.main',
            },
            '&.Mui-focused fieldset': {
              borderColor: 'primary.main',
            },
          },
        }}
      />
      <Typography
        id="search-help-text"
        variant="caption"
        color="text.secondary"
        sx={{ mt: 1, display: 'block', sr: 'sr-only' }}
      >
        Search for stocks by entering a company name or stock symbol. Maximum 50 characters.
      </Typography>
    </Box>
  );
}