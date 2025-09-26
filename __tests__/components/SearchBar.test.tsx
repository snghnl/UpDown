import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '@/components/SearchBar';

// Mock MUI components
jest.mock('@mui/material/TextField', () => {
  return function MockTextField({ value, onChange, placeholder, ...props }: any) {
    return (
      <input
        data-testid="search-input"
        value={value}
        onChange={(e) => onChange && onChange(e)}
        placeholder={placeholder}
        {...props}
      />
    );
  };
});

jest.mock('@mui/material/InputAdornment', () => {
  return function MockInputAdornment({ children }: any) {
    return <div data-testid="input-adornment">{children}</div>;
  };
});

describe('SearchBar Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear any existing timers
    jest.clearAllTimers();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('should render with placeholder text', () => {
    render(<SearchBar onSearch={jest.fn()} />);

    const searchInput = screen.getByTestId('search-input');
    expect(searchInput).toBeInTheDocument();
    expect(searchInput).toHaveAttribute('placeholder', 'Search stocks by name or symbol...');
  });

  it('should display initial value if provided', () => {
    render(<SearchBar onSearch={jest.fn()} initialValue="AAPL" />);

    const searchInput = screen.getByTestId('search-input');
    expect(searchInput).toHaveValue('AAPL');
  });

  it('should update input value on typing', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<SearchBar onSearch={jest.fn()} />);

    const searchInput = screen.getByTestId('search-input');

    await user.type(searchInput, 'Apple');

    expect(searchInput).toHaveValue('Apple');
  });

  it('should debounce search input by 300ms', async () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} debounceMs={300} />);

    const searchInput = screen.getByTestId('search-input');

    // Type quickly
    fireEvent.change(searchInput, { target: { value: 'A' } });
    fireEvent.change(searchInput, { target: { value: 'AP' } });
    fireEvent.change(searchInput, { target: { value: 'APP' } });

    // Should not call onSearch immediately
    expect(mockOnSearch).not.toHaveBeenCalled();

    // Advance timers by 300ms
    jest.advanceTimersByTime(300);

    // Should call onSearch once with the final value
    expect(mockOnSearch).toHaveBeenCalledTimes(1);
    expect(mockOnSearch).toHaveBeenCalledWith('APP');
  });

  it('should use default 300ms debounce when not specified', async () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByTestId('search-input');

    fireEvent.change(searchInput, { target: { value: 'Apple' } });

    // Should not call immediately
    expect(mockOnSearch).not.toHaveBeenCalled();

    // Advance by default 300ms
    jest.advanceTimersByTime(300);

    expect(mockOnSearch).toHaveBeenCalledWith('Apple');
  });

  it('should clear previous debounce when typing continues', async () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} debounceMs={300} />);

    const searchInput = screen.getByTestId('search-input');

    // First input
    fireEvent.change(searchInput, { target: { value: 'A' } });

    // Advance 200ms (less than debounce)
    jest.advanceTimersByTime(200);

    // Second input (should reset timer)
    fireEvent.change(searchInput, { target: { value: 'AP' } });

    // Advance another 200ms (total 400ms from first input, but only 200ms from second)
    jest.advanceTimersByTime(200);

    // Should not have called onSearch yet
    expect(mockOnSearch).not.toHaveBeenCalled();

    // Advance final 100ms to complete 300ms from second input
    jest.advanceTimersByTime(100);

    // Should call onSearch once with final value
    expect(mockOnSearch).toHaveBeenCalledTimes(1);
    expect(mockOnSearch).toHaveBeenCalledWith('AP');
  });

  it('should handle empty search input', async () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} initialValue="Apple" />);

    const searchInput = screen.getByTestId('search-input');

    // Clear the input
    fireEvent.change(searchInput, { target: { value: '' } });

    jest.advanceTimersByTime(300);

    expect(mockOnSearch).toHaveBeenCalledWith('');
  });

  it('should trim whitespace from search input', async () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByTestId('search-input');

    fireEvent.change(searchInput, { target: { value: '  Apple  ' } });

    jest.advanceTimersByTime(300);

    expect(mockOnSearch).toHaveBeenCalledWith('Apple');
  });

  it('should limit search input to 50 characters', async () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByTestId('search-input');
    const longInput = 'a'.repeat(60); // 60 characters
    const expectedInput = 'a'.repeat(50); // Should be truncated to 50

    fireEvent.change(searchInput, { target: { value: longInput } });

    expect(searchInput).toHaveValue(expectedInput);

    jest.advanceTimersByTime(300);

    expect(mockOnSearch).toHaveBeenCalledWith(expectedInput);
  });

  it('should display search icon', () => {
    render(<SearchBar onSearch={jest.fn()} />);

    // Assuming search icon is rendered within the input adornment
    const adornment = screen.getByTestId('input-adornment');
    expect(adornment).toBeInTheDocument();
  });

  it('should be accessible with proper labels', () => {
    render(<SearchBar onSearch={jest.fn()} />);

    const searchInput = screen.getByTestId('search-input');
    expect(searchInput).toHaveAttribute('placeholder', 'Search stocks by name or symbol...');
    // Additional accessibility tests will be added during implementation
  });
});