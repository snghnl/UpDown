'use client';

import React, { memo, useMemo } from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Paper,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { PriceHistory, Timeframe } from '@/types/stock';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ChartModalProps {
  open: boolean;
  onClose: () => void;
  symbol: string;
  stockName: string;
  data: PriceHistory[];
  loading: boolean;
  timeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

const ChartModal = memo(function ChartModal({
  open,
  onClose,
  symbol,
  stockName,
  data,
  loading,
  timeframe,
  onTimeframeChange
}: ChartModalProps) {
  const chartData = useMemo(() => ({
    labels: data.map(item => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Close Price',
        data: data.map(item => item.close),
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointBackgroundColor: '#1976d2',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }
    ]
  }), [data]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: `${symbol} - ${stockName}`,
        font: {
          size: 16,
          weight: 'bold' as const
        }
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#1976d2',
        borderWidth: 1,
        cornerRadius: 6,
        displayColors: false,
        callbacks: {
          title: function(context: any) {
            return `Date: ${context[0].label}`;
          },
          label: function(context: any) {
            const price = context.parsed.y;
            const dataIndex = context.dataIndex;
            const dataset = context.dataset.data;

            let changeText = '';
            if (dataIndex > 0) {
              const prevPrice = dataset[dataIndex - 1];
              const change = price - prevPrice;
              const changePercent = ((change / prevPrice) * 100);
              const sign = change >= 0 ? '+' : '';
              changeText = `\nChange: ${sign}$${change.toFixed(2)} (${sign}${changePercent.toFixed(2)}%)`;
            }

            return `Price: $${price.toFixed(2)}${changeText}`;
          },
          footer: function(context: any) {
            return 'Click and drag to zoom • Double-click to reset';
          }
        }
      }
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Date'
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Price ($)'
        },
        ticks: {
          callback: function(value: any) {
            return `$${value.toFixed(2)}`;
          }
        }
      }
    }
  }), [symbol, stockName]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="chart-modal-title"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Paper
        sx={{
          position: 'relative',
          width: '90vw',
          maxWidth: 900,
          height: '70vh',
          maxHeight: 600,
          p: 3,
          outline: 'none',
          borderRadius: 2
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography id="chart-modal-title" variant="h6" component="h2">
            {symbol} Price Chart
          </Typography>
          <IconButton
            onClick={onClose}
            data-testid="close-button"
            sx={{
              position: 'absolute',
              right: 8,
              top: 8
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Timeframe Selection */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <ToggleButtonGroup
            value={timeframe}
            exclusive
            onChange={(_, newTimeframe) => {
              if (newTimeframe) {
                onTimeframeChange(newTimeframe as Timeframe);
              }
            }}
            aria-label="timeframe selection"
            size="small"
          >
            <ToggleButton value="1M" aria-label="1 month">
              1M
            </ToggleButton>
            <ToggleButton value="3M" aria-label="3 months">
              3M
            </ToggleButton>
            <ToggleButton value="6M" aria-label="6 months">
              6M
            </ToggleButton>
            <ToggleButton value="1Y" aria-label="1 year">
              1Y
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {loading ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: 'calc(100% - 80px)'
            }}
          >
            <CircularProgress size={60} />
          </Box>
        ) : data.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: 'calc(100% - 80px)'
            }}
          >
            <Typography variant="body1" color="text.secondary">
              No chart data available
            </Typography>
          </Box>
        ) : (
          <Box sx={{ height: 'calc(100% - 80px)' }}>
            <Line data={chartData} options={chartOptions} />
          </Box>
        )}
      </Paper>
    </Modal>
  );
});

export default ChartModal;