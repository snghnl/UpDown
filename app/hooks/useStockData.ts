import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { Stock, PriceHistory, SearchResult, Timeframe, StockQuoteResponse, StockSearchResponse, StockHistoryResponse } from '@/types/stock';

// Fetcher function for SWR
const fetcher = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
};

/**
 * Hook for fetching real-time stock quotes
 */
export function useStockQuotes(symbols?: string[], refreshInterval: number = 30000) {
  const symbolsParam = symbols?.join(',') || '';
  const url = `/api/stocks/quote${symbolsParam ? `?symbols=${symbolsParam}` : ''}`;

  const { data, error, isLoading, mutate } = useSWR<StockQuoteResponse>(
    url,
    fetcher,
    {
      refreshInterval: refreshInterval > 0 ? refreshInterval : undefined,
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 5000, // Prevent duplicate requests within 5 seconds
    }
  );

  return {
    stocks: data?.data || [],
    loading: isLoading,
    error: error || (data && !data.success ? data.error : null),
    refresh: mutate,
    lastUpdated: data?.timestamp,
    cacheExpiry: data?.cacheExpiry
  };
}

/**
 * Hook for searching stock symbols
 */
export function useStockSearch(query: string, enabled: boolean = true) {
  const trimmedQuery = query?.trim();
  const shouldFetch = enabled && trimmedQuery && trimmedQuery.length > 0;

  const { data, error, isLoading } = useSWR<StockSearchResponse>(
    shouldFetch ? `/api/stocks/search?q=${encodeURIComponent(trimmedQuery)}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // Cache search results for 1 minute
    }
  );

  return {
    results: data?.data || [],
    loading: isLoading,
    error: error || (data && !data.success ? data.error : null),
    query: data?.query || ''
  };
}

/**
 * Hook for fetching historical stock data
 */
export function useStockHistory(symbol: string, timeframe: Timeframe, enabled: boolean = true) {
  const shouldFetch = enabled && symbol && timeframe;

  const { data, error, isLoading, mutate } = useSWR<StockHistoryResponse>(
    shouldFetch ? `/api/stocks/history?symbol=${symbol}&timeframe=${timeframe}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // Cache historical data for 5 minutes
    }
  );

  return {
    history: data?.data || [],
    loading: isLoading,
    error: error || (data && !data.success ? data.error : null),
    symbol: data?.symbol || symbol,
    timeframe: data?.timeframe || timeframe,
    startDate: data?.startDate,
    endDate: data?.endDate,
    refresh: mutate
  };
}

/**
 * Hook for managing user session state with localStorage persistence
 */
export function useUserSession() {
  const defaultSession = {
    refreshInterval: 30, // 30 seconds
    selectedTimeframe: '3M' as Timeframe,
    searchQuery: '',
    sortConfig: null,
    filterConfig: null
  };

  // Load from localStorage on client side
  const getStoredSession = () => {
    if (typeof window === 'undefined') return defaultSession;

    try {
      const stored = localStorage.getItem('stockDashboardSession');
      return stored ? { ...defaultSession, ...JSON.parse(stored) } : defaultSession;
    } catch {
      return defaultSession;
    }
  };

  const [session, setSessionState] = useState(getStoredSession);

  // Save to localStorage when session changes
  const setSession = (newSession: typeof session) => {
    setSessionState(newSession);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('stockDashboardSession', JSON.stringify(newSession));
      } catch {
        // Handle localStorage errors silently
      }
    }
  };

  const updateSession = (updates: Partial<typeof session>) => {
    setSession({ ...session, ...updates });
  };

  return {
    session,
    setSession,
    updateSession,
    // Convenience methods
    setRefreshInterval: (interval: number) => updateSession({ refreshInterval: interval }),
    setTimeframe: (timeframe: Timeframe) => updateSession({ selectedTimeframe: timeframe }),
    setSearchQuery: (query: string) => updateSession({ searchQuery: query }),
    setSortConfig: (config: any) => updateSession({ sortConfig: config }),
    setFilterConfig: (config: any) => updateSession({ filterConfig: config })
  };
}

// Custom hook for debounced search
export function useDebouncedSearch(query: string, delay: number = 300) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query?.trim() || '');
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [query, delay]);

  return debouncedQuery;
}

