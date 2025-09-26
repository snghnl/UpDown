// Core Stock entity representing a publicly traded stock
export interface Stock {
  symbol: string;           // Ticker symbol (e.g., "AAPL", "005930")
  name: string;            // Company name (e.g., "Apple Inc.", "Samsung Electronics")
  price: number;           // Current price in USD
  change: number;          // Price change from previous close
  changePercent: number;   // Percentage change from previous close
  volume: number;          // Trading volume for current day
  high: number;            // Daily high price
  low: number;             // Daily low price
  lastUpdated: string;     // ISO timestamp of last update
}

// Historical price data for stock charts
export interface PriceHistory {
  symbol: string;          // Stock ticker symbol
  date: string;           // Date in YYYY-MM-DD format
  close: number;          // Closing price for the date
  high: number;           // High price for the date
  low: number;            // Low price for the date
  volume: number;         // Trading volume for the date
}

// User session preferences and settings
export interface UserSession {
  refreshInterval: number; // Auto-refresh interval in seconds (10, 30, 60, or 0 for disabled)
  selectedTimeframe: Timeframe; // Currently selected chart timeframe
  searchQuery: string;     // Current search filter
  sortConfig: SortConfig | null; // Current table sorting
  filterConfig: FilterConfig | null; // Current table filtering
}

export type Timeframe = "1M" | "3M" | "6M" | "1Y";

export interface SortConfig {
  key: keyof Stock;        // Column to sort by
  direction: "asc" | "desc"; // Sort direction
}

export interface FilterConfig {
  changeType: "all" | "positive" | "negative"; // Filter by gain/loss
}

// API Response Types

// Response format for real-time stock quotes endpoint
export interface StockQuoteResponse {
  success: boolean;
  data: Stock[];
  error?: string;
  timestamp: string;       // Response generation time
  cacheExpiry: string;     // When cached data expires
}

// Response format for stock search endpoint
export interface StockSearchResponse {
  success: boolean;
  data: SearchResult[];
  error?: string;
  query: string;          // Search query that was processed
}

export interface SearchResult {
  symbol: string;
  name: string;
  type: string;           // "Equity", "ETF", etc.
  region: string;         // "United States", etc.
  currency: string;       // "USD", etc.
}

// Response format for historical data endpoint
export interface StockHistoryResponse {
  success: boolean;
  data: PriceHistory[];
  error?: string;
  symbol: string;         // Stock symbol requested
  timeframe: Timeframe;   // Timeframe requested
  startDate: string;      // Actual start date of data
  endDate: string;        // Actual end date of data
}

// Generic error response
export interface ErrorResponse {
  success: boolean;
  error: string;
  details?: any;
}