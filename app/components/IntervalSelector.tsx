'use client';

import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Chip
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

interface IntervalSelectorProps {
  value: number;
  onChange: (interval: number) => void;
  disabled?: boolean;
}

const INTERVAL_OPTIONS = [
  { value: 10, label: '10 seconds' },
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
  { value: 300, label: '5 minutes' },
  { value: 0, label: 'Manual only' }
];

export default function IntervalSelector({
  value,
  onChange,
  disabled = false
}: IntervalSelectorProps) {
  const handleChange = (event: any) => {
    onChange(Number(event.target.value));
  };

  const getStatusChip = () => {
    if (value === 0) {
      return (
        <Chip
          icon={<AccessTimeIcon />}
          label="Manual Refresh"
          size="small"
          color="default"
          variant="outlined"
        />
      );
    }

    return (
      <Chip
        icon={<AccessTimeIcon />}
        label="Auto Refresh"
        size="small"
        color="success"
        variant="filled"
      />
    );
  };

  return (
    <Box
      data-testid="interval-selector"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        minWidth: 200
      }}
    >
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel id="interval-select-label">Refresh Rate</InputLabel>
        <Select
          labelId="interval-select-label"
          value={value}
          onChange={handleChange}
          disabled={disabled}
          label="Refresh Rate"
          data-testid="interval-select"
        >
          {INTERVAL_OPTIONS.map((option) => (
            <MenuItem
              key={option.value}
              value={option.value}
              data-testid={`interval-option-${option.value}`}
            >
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {getStatusChip()}

      {value > 0 && (
        <Typography variant="caption" color="text.secondary">
          Updates every {INTERVAL_OPTIONS.find(opt => opt.value === value)?.label.toLowerCase()}
        </Typography>
      )}
    </Box>
  );
}