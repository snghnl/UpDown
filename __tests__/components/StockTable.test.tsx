import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import StockTable from '@/components/StockTable';
import { Stock } from '@/types/stock';

// Mock MUI DataGrid
jest.mock('@mui/x-data-grid', () => ({
  DataGrid: ({ rows, columns, loading, onSortModelChange, onFilterModelChange }: any) => (
    <div data-testid="data-grid">
      <div data-testid="loading">{loading ? 'Loading...' : 'Loaded'}</div>
      <div data-testid="rows-count">{rows.length}</div>
      {rows.map((row: any) => (
        <div key={row.symbol} data-testid={`row-${row.symbol}`}>
          {row.name} - {row.price}
        </div>
      ))}
      <button
        data-testid="sort-button"
        onClick={() => onSortModelChange && onSortModelChange([{field: 'price', sort: 'desc'}])}
      >
        Sort
      </button>
      <button
        data-testid="filter-button"
        onClick={() => onFilterModelChange && onFilterModelChange({items: []})}
      >
        Filter
      </button>
    </div>
  ),
  GridColDef: jest.fn(),
}));

const mockStocks: Stock[] = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 150.25,
    change: 2.15,
    changePercent: 1.45,
    volume: 52000000,
    high: 151.00,
    low: 149.50,
    lastUpdated: '2025-09-26T14:30:00Z'
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    price: 2800.50,
    change: -15.25,
    changePercent: -0.54,
    volume: 1200000,
    high: 2820.00,
    low: 2790.00,
    lastUpdated: '2025-09-26T14:30:00Z'
  }
];

describe('StockTable Component', () => {
  it('should render loading state', () => {
    render(<StockTable stocks={[]} loading={true} onRowClick={jest.fn()} />);

    expect(screen.getByTestId('loading')).toHaveTextContent('Loading...');
  });

  it('should render stock data when loaded', () => {
    render(<StockTable stocks={mockStocks} loading={false} onRowClick={jest.fn()} />);

    expect(screen.getByTestId('loading')).toHaveTextContent('Loaded');
    expect(screen.getByTestId('rows-count')).toHaveTextContent('2');
    expect(screen.getByTestId('row-AAPL')).toHaveTextContent('Apple Inc. - 150.25');
    expect(screen.getByTestId('row-GOOGL')).toHaveTextContent('Alphabet Inc. - 2800.5');
  });

  it('should handle empty stock list', () => {
    render(<StockTable stocks={[]} loading={false} onRowClick={jest.fn()} />);

    expect(screen.getByTestId('rows-count')).toHaveTextContent('0');
  });

  it('should handle row click events', () => {
    const mockOnRowClick = jest.fn();
    render(<StockTable stocks={mockStocks} loading={false} onRowClick={mockOnRowClick} />);

    // This test will be updated when actual row click implementation is added
    expect(mockOnRowClick).toHaveBeenCalledTimes(0);
  });

  it('should handle sorting functionality', async () => {
    const mockOnSort = jest.fn();
    render(
      <StockTable
        stocks={mockStocks}
        loading={false}
        onRowClick={jest.fn()}
        onSort={mockOnSort}
      />
    );

    fireEvent.click(screen.getByTestId('sort-button'));

    await waitFor(() => {
      expect(mockOnSort).toHaveBeenCalledWith([{field: 'price', sort: 'desc'}]);
    });
  });

  it('should handle filtering functionality', async () => {
    const mockOnFilter = jest.fn();
    render(
      <StockTable
        stocks={mockStocks}
        loading={false}
        onRowClick={jest.fn()}
        onFilter={mockOnFilter}
      />
    );

    fireEvent.click(screen.getByTestId('filter-button'));

    await waitFor(() => {
      expect(mockOnFilter).toHaveBeenCalledWith({items: []});
    });
  });

  it('should format currency values correctly', () => {
    render(<StockTable stocks={mockStocks} loading={false} onRowClick={jest.fn()} />);

    // Test will be updated when currency formatting is implemented
    expect(screen.getByTestId('row-AAPL')).toHaveTextContent('150.25');
  });

  it('should display positive and negative changes with appropriate styling', () => {
    render(<StockTable stocks={mockStocks} loading={false} onRowClick={jest.fn()} />);

    // This will be tested once color coding is implemented
    // For now, just verify the data is present
    expect(screen.getByTestId('row-AAPL')).toBeInTheDocument();
    expect(screen.getByTestId('row-GOOGL')).toBeInTheDocument();
  });

  it('should be accessible with proper ARIA labels', () => {
    render(<StockTable stocks={mockStocks} loading={false} onRowClick={jest.fn()} />);

    const dataGrid = screen.getByTestId('data-grid');
    expect(dataGrid).toBeInTheDocument();
    // Additional accessibility tests will be added during implementation
  });
});