'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Alert,
  Fab,
  Snackbar,
  AppBar,
  Toolbar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import SearchBar from '@/components/SearchBar';
import StockTable from '@/components/StockTable';
import IntervalSelector from '@/components/IntervalSelector';
import ChartModal from '@/components/ChartModal';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import EmptyState from '@/components/EmptyState';
import {
  useStockQuotes,
  useStockSearch,
  useStockHistory,
} from '@/hooks/useStockData';
import { Stock, PriceHistory } from '@/types/stock';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
});

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([
    'AAPL',
    'GOOGL',
    'MSFT',
    'AMZN',
    'TSLA',
  ]);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [chartModal, setChartModal] = useState<{
    open: boolean;
    symbol: string;
    stockName: string;
    timeframe: '1M' | '3M' | '6M' | '1Y';
  }>({
    open: false,
    symbol: '',
    stockName: '',
    timeframe: '3M',
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Data fetching hooks
  const {
    stocks: stocksData,
    loading: stocksLoading,
    error: stocksError,
    refresh: refetchStocks,
  } = useStockQuotes(selectedSymbols, refreshInterval);

  const { results: searchResults, loading: searchLoading } =
    useStockSearch(searchQuery);

  const { history: historyData, loading: historyLoading } = useStockHistory(
    chartModal.open ? chartModal.symbol : '',
    chartModal.timeframe
  );

  // Auto-refresh effect with user feedback
  useEffect(() => {
    if (refreshInterval > 0) {
      const interval = setInterval(() => {
        refetchStocks();
        setSnackbar({
          open: true,
          message: `Auto-refreshed stock data (${refreshInterval}s interval)`,
          severity: 'info',
        });
      }, refreshInterval * 1000);

      return () => clearInterval(interval);
    }
  }, [refreshInterval, refetchStocks]);

  // Manual refresh
  const handleManualRefresh = useCallback(() => {
    refetchStocks();
    setSnackbar({
      open: true,
      message: 'Stock data refreshed',
      severity: 'success',
    });
  }, [refetchStocks]);

  // Search functionality
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // Stock row click handler
  const handleStockClick = useCallback((stock: Stock) => {
    setChartModal({
      open: true,
      symbol: stock.symbol,
      stockName: stock.name,
      timeframe: '3M',
    });
  }, []);

  // Chart modal handlers
  const handleCloseChart = useCallback(() => {
    setChartModal((prev) => ({ ...prev, open: false }));
  }, []);

  const handleTimeframeChange = useCallback(
    (timeframe: '1M' | '3M' | '6M' | '1Y') => {
      setChartModal((prev) => ({ ...prev, timeframe }));
    },
    []
  );

  // Snackbar handler
  const handleCloseSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  // Get display data (filtered by search if applicable)
  const displayStocks = React.useMemo(() => {
    if (!stocksData) return [];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();

      // First, try to match with search results from API
      if (searchResults && searchResults.length > 0) {
        return stocksData.filter((stock) =>
          searchResults.some((result) => result.symbol === stock.symbol)
        );
      }

      // Fallback to local filtering if no API results
      return stocksData.filter(
        (stock) =>
          stock.symbol.toLowerCase().includes(query) ||
          stock.name.toLowerCase().includes(query)
      );
    }

    return stocksData;
  }, [stocksData, searchResults, searchQuery]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <AppBar position="static" elevation={1}>
        <Toolbar>
          <TrendingUpIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            UpDown - Real-Time Stock Dashboard
          </Typography>
          <Tooltip
            title="Manual Refresh"
            disableHoverListener={stocksLoading}
            disableFocusListener={stocksLoading}
            disableTouchListener={stocksLoading}
          >
            <span style={{ display: 'inline-flex' }}>
              <IconButton
                color="inherit"
                onClick={handleManualRefresh}
                disabled={stocksLoading}
              >
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Stock Market Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Track real-time stock prices and analyze market trends
          </Typography>
        </Box>

        {/* Controls Section */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'stretch', md: 'center' },
              gap: 3,
            }}
          >
            <Box sx={{ flex: 1 }}>
              <SearchBar
                onSearch={handleSearch}
                placeholder="Search stocks by name or symbol..."
                debounceMs={300}
              />
            </Box>
            <IntervalSelector
              value={refreshInterval}
              onChange={setRefreshInterval}
              disabled={stocksLoading}
            />
          </Box>
        </Paper>

        {/* Error Display */}
        {stocksError && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            action={
              <IconButton
                aria-label="close"
                color="inherit"
                size="small"
                onClick={() => refetchStocks()}
              >
                <RefreshIcon />
              </IconButton>
            }
          >
            <strong>Error loading stock data:</strong> {stocksError}
          </Alert>
        )}

        {/* Search Error Display */}
        {searchQuery && searchLoading && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Searching for stocks...
          </Alert>
        )}

        {/* No Results Display */}
        {searchQuery && !searchLoading && displayStocks.length === 0 && (
          <EmptyState
            variant="search"
            title="No stocks found"
            message="We couldn't find any stocks matching your search criteria."
            searchQuery={searchQuery}
            actionLabel="Clear Search"
            onAction={() => setSearchQuery('')}
          />
        )}

        {/* Stock Table */}
        {stocksLoading && displayStocks.length === 0 ? (
          <LoadingSkeleton variant="table" rows={10} />
        ) : (
          <Paper sx={{ mb: 3 }}>
            <StockTable
              stocks={displayStocks}
              loading={stocksLoading}
              onRowClick={handleStockClick}
            />
          </Paper>
        )}

        {/* Stats Summary */}
        {stocksLoading && displayStocks.length === 0 ? (
          <LoadingSkeleton variant="stats" />
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: 2,
            }}
          >
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {displayStocks.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Stocks Tracked
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {displayStocks.filter((s) => s.change > 0).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Gaining
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error.main">
                {displayStocks.filter((s) => s.change < 0).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Declining
              </Typography>
            </Paper>
          </Box>
        )}

        {/* Floating Action Button for Quick Refresh */}
        <Fab
          color="primary"
          aria-label="refresh"
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
          }}
          onClick={handleManualRefresh}
          disabled={stocksLoading}
        >
          <RefreshIcon />
        </Fab>
      </Container>

      {/* Chart Modal */}
      <ChartModal
        open={chartModal.open}
        onClose={handleCloseChart}
        symbol={chartModal.symbol}
        stockName={chartModal.stockName}
        data={historyData || []}
        loading={historyLoading}
        timeframe={chartModal.timeframe}
        onTimeframeChange={handleTimeframeChange}
      />

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}
