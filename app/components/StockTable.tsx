'use client';

import React, { memo, useMemo, useCallback } from 'react';
import { DataGrid, GridColDef, GridSortModel, GridFilterModel, GridRowParams, GridToolbar } from '@mui/x-data-grid';
import { Box, Chip, CircularProgress } from '@mui/material';
import { Stock, SortConfig, FilterConfig } from '@/types/stock';

interface StockTableProps {
  stocks: Stock[];
  loading: boolean;
  onRowClick: (stock: Stock) => void;
  onSort?: (sortModel: GridSortModel) => void;
  onFilter?: (filterModel: GridFilterModel) => void;
}

const StockTable = memo(function StockTable({
  stocks,
  loading,
  onRowClick,
  onSort,
  onFilter
}: StockTableProps) {
  const formatCurrency = useCallback((value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }, []);

  const formatNumber = useCallback((value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  }, []);

  const formatPercent = useCallback((value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
  }, []);

  const getChangeColor = useCallback((change: number) => {
    return change > 0 ? '#4caf50' : change < 0 ? '#f44336' : '#757575'; // green, red, gray
  }, []);

  const columns: GridColDef[] = useMemo(() => [
    {
      field: 'symbol',
      headerName: 'Symbol',
      width: 100,
      sortable: true,
      renderCell: (params) => (
        <Box sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          {params.value}
        </Box>
      )
    },
    {
      field: 'name',
      headerName: 'Company',
      width: 200,
      flex: 1,
      sortable: true
    },
    {
      field: 'price',
      headerName: 'Price',
      width: 120,
      type: 'number',
      sortable: true,
      renderCell: (params) => (
        <Box sx={{ fontWeight: 'bold' }}>
          {formatCurrency(params.value)}
        </Box>
      )
    },
    {
      field: 'change',
      headerName: 'Change',
      width: 100,
      type: 'number',
      sortable: true,
      renderCell: (params) => (
        <Box sx={{ color: getChangeColor(params.value), fontWeight: 'bold' }}>
          {params.value > 0 ? '+' : ''}{formatCurrency(params.value)}
        </Box>
      )
    },
    {
      field: 'changePercent',
      headerName: 'Change %',
      width: 120,
      type: 'number',
      sortable: true,
      renderCell: (params) => (
        <Chip
          label={formatPercent(params.value)}
          size="small"
          sx={{
            backgroundColor: getChangeColor(params.value),
            color: 'white',
            fontWeight: 'bold',
            minWidth: '80px'
          }}
        />
      )
    },
    {
      field: 'volume',
      headerName: 'Volume',
      width: 120,
      type: 'number',
      sortable: true,
      renderCell: (params) => formatNumber(params.value)
    },
    {
      field: 'high',
      headerName: 'High',
      width: 100,
      type: 'number',
      sortable: true,
      renderCell: (params) => formatCurrency(params.value)
    },
    {
      field: 'low',
      headerName: 'Low',
      width: 100,
      type: 'number',
      sortable: true,
      renderCell: (params) => formatCurrency(params.value)
    }
  ], [formatCurrency, formatNumber, formatPercent, getChangeColor]);

  const handleRowClick = useCallback((params: GridRowParams) => {
    onRowClick(params.row as Stock);
  }, [onRowClick]);

  if (loading && stocks.length === 0) {
    return (
      <Box
        data-testid="loading-state"
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: 400
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: { xs: 400, sm: 500, md: 600 },
        width: '100%'
      }}
      data-testid="stock-table"
      role="region"
      aria-label="Stock market data table"
    >
      <DataGrid
        rows={stocks}
        columns={columns}
        getRowId={(row) => row.symbol}
        loading={loading}
        onRowClick={handleRowClick}
        onSortModelChange={onSort}
        onFilterModelChange={onFilter}
        initialState={{
          pagination: {
            paginationModel: { page: 0, pageSize: 25 }
          },
          sorting: {
            sortModel: [{ field: 'changePercent', sort: 'desc' }]
          },
          filter: {
            filterModel: {
              items: []
            }
          },
          columns: {
            columnVisibilityModel: {
              // Hide some columns on mobile
              volume: false,
              high: false,
              low: false
            }
          }
        }}
        pageSizeOptions={[10, 25, 50]}
        disableRowSelectionOnClick
        slots={{
          toolbar: GridToolbar
        }}
        slotProps={{
          toolbar: {
            showQuickFilter: true,
            quickFilterProps: {
              debounceMs: 500,
              'aria-label': 'Filter stocks'
            }
          }
        }}
        aria-label="Interactive table showing stock market data with sortable columns"
        sx={{
          '& .MuiDataGrid-row:hover': {
            backgroundColor: 'action.hover',
            cursor: 'pointer'
          },
          '& .MuiDataGrid-cell:focus': {
            outline: 'none'
          },
          '& .MuiDataGrid-row:focus': {
            outline: 'none'
          },
          // Mobile responsiveness
          '& .MuiDataGrid-columnHeaders': {
            fontSize: { xs: '0.75rem', sm: '0.875rem' }
          },
          '& .MuiDataGrid-cell': {
            fontSize: { xs: '0.75rem', sm: '0.875rem' },
            padding: { xs: '4px', sm: '8px' }
          },
          // Hide columns on small screens
          '@media (max-width: 600px)': {
            '& .MuiDataGrid-column--volume': {
              display: 'none'
            },
            '& .MuiDataGrid-column--high': {
              display: 'none'
            },
            '& .MuiDataGrid-column--low': {
              display: 'none'
            }
          }
        }}
      />
    </Box>
  );
});

export default StockTable;