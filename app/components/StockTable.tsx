'use client';

import React from 'react';
import { DataGrid, GridColDef, GridSortModel, GridFilterModel, GridRowParams } from '@mui/x-data-grid';
import { Box, Chip, CircularProgress } from '@mui/material';
import { Stock, SortConfig, FilterConfig } from '@/types/stock';

interface StockTableProps {
  stocks: Stock[];
  loading: boolean;
  onRowClick: (stock: Stock) => void;
  onSort?: (sortModel: GridSortModel) => void;
  onFilter?: (filterModel: GridFilterModel) => void;
}

export default function StockTable({
  stocks,
  loading,
  onRowClick,
  onSort,
  onFilter
}: StockTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatPercent = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getChangeColor = (change: number) => {
    return change > 0 ? '#4caf50' : change < 0 ? '#f44336' : '#757575'; // green, red, gray
  };

  const columns: GridColDef[] = [
    {
      field: 'symbol',
      headerName: 'Symbol',
      width: 100,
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
      flex: 1
    },
    {
      field: 'price',
      headerName: 'Price',
      width: 120,
      type: 'number',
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
      renderCell: (params) => formatNumber(params.value)
    },
    {
      field: 'high',
      headerName: 'High',
      width: 100,
      type: 'number',
      renderCell: (params) => formatCurrency(params.value)
    },
    {
      field: 'low',
      headerName: 'Low',
      width: 100,
      type: 'number',
      renderCell: (params) => formatCurrency(params.value)
    }
  ];

  const handleRowClick = (params: GridRowParams) => {
    onRowClick(params.row as Stock);
  };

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
    <Box sx={{ height: 600, width: '100%' }} data-testid="stock-table">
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
          }
        }}
        pageSizeOptions={[10, 25, 50]}
        disableRowSelectionOnClick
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
          }
        }}
      />
    </Box>
  );
}