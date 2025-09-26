import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ChartModal from '@/components/ChartModal';
import { PriceHistory } from '@/types/stock';

// Mock Chart.js
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: any) => (
    <div data-testid="line-chart">
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
      <div data-testid="chart-options">{JSON.stringify(options)}</div>
    </div>
  ),
}));

// Mock MUI Modal
jest.mock('@mui/material/Modal', () => {
  return function MockModal({ open, onClose, children }: any) {
    return open ? (
      <div data-testid="modal">
        <button data-testid="close-button" onClick={onClose}>
          Close
        </button>
        {children}
      </div>
    ) : null;
  };
});

const mockHistoryData: PriceHistory[] = [
  {
    symbol: 'AAPL',
    date: '2025-09-24',
    close: 148.50,
    high: 150.00,
    low: 147.00,
    volume: 50000000
  },
  {
    symbol: 'AAPL',
    date: '2025-09-25',
    close: 149.75,
    high: 151.25,
    low: 148.50,
    volume: 48000000
  },
];

describe('ChartModal Component', () => {
  it('should not render when closed', () => {
    render(
      <ChartModal
        open={false}
        onClose={jest.fn()}
        symbol="AAPL"
        stockName="Apple Inc."
        data={mockHistoryData}
        loading={false}
      />
    );

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('should render when open', () => {
    render(
      <ChartModal
        open={true}
        onClose={jest.fn()}
        symbol="AAPL"
        stockName="Apple Inc."
        data={mockHistoryData}
        loading={false}
      />
    );

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    const mockOnClose = jest.fn();
    render(
      <ChartModal
        open={true}
        onClose={mockOnClose}
        symbol="AAPL"
        stockName="Apple Inc."
        data={mockHistoryData}
        loading={false}
      />
    );

    fireEvent.click(screen.getByTestId('close-button'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should display loading state', () => {
    render(
      <ChartModal
        open={true}
        onClose={jest.fn()}
        symbol="AAPL"
        stockName="Apple Inc."
        data={[]}
        loading={true}
      />
    );

    // Will be updated when loading spinner is implemented
    expect(screen.getByTestId('modal')).toBeInTheDocument();
  });
});