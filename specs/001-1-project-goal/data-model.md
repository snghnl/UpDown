# Data Model: Stock Market Dashboard

## Core Entities

### Stock
Represents a publicly traded stock with real-time and metadata information.

```typescript
interface Stock {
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
```

**Validation Rules**:
- `symbol`: Required, 1-10 uppercase alphanumeric characters
- `name`: Required, 1-100 characters
- `price`: Required, positive number with up to 4 decimal places
- `change`: Required, number (can be negative)
- `changePercent`: Required, number (can be negative)
- `volume`: Required, non-negative integer
- `high`: Required, positive number >= `low`
- `low`: Required, positive number <= `high`
- `lastUpdated`: Required, valid ISO 8601 datetime string

### PriceHistory
Represents historical price data points for stock charts.

```typescript
interface PriceHistory {
  symbol: string;          // Stock ticker symbol
  date: string;           // Date in YYYY-MM-DD format
  close: number;          // Closing price for the date
  high: number;           // High price for the date
  low: number;            // Low price for the date
  volume: number;         // Trading volume for the date
}
```

**Validation Rules**:
- `symbol`: Required, matches Stock.symbol format
- `date`: Required, valid YYYY-MM-DD format
- `close`: Required, positive number
- `high`: Required, positive number >= `low`
- `low`: Required, positive number <= `high`
- `volume`: Required, non-negative integer

### UserSession
Represents user's current session preferences and settings.

```typescript
interface UserSession {
  refreshInterval: number; // Auto-refresh interval in seconds (10, 30, 60, or 0 for disabled)
  selectedTimeframe: Timeframe; // Currently selected chart timeframe
  searchQuery: string;     // Current search filter
  sortConfig: SortConfig | null; // Current table sorting
  filterConfig: FilterConfig | null; // Current table filtering
}

type Timeframe = "1M" | "3M" | "6M" | "1Y";

interface SortConfig {
  key: keyof Stock;        // Column to sort by
  direction: "asc" | "desc"; // Sort direction
}

interface FilterConfig {
  changeType: "all" | "positive" | "negative"; // Filter by gain/loss
}
```

**Validation Rules**:
- `refreshInterval`: Required, one of [0, 10, 30, 60]
- `selectedTimeframe`: Required, one of ["1M", "3M", "6M", "1Y"]
- `searchQuery`: Optional, 0-50 characters
- `sortConfig.key`: Must be valid Stock property
- `sortConfig.direction`: Must be "asc" or "desc"
- `filterConfig.changeType`: Must be "all", "positive", or "negative"

## API Response Types

### StockQuoteResponse
Response format for real-time stock quotes endpoint.

```typescript
interface StockQuoteResponse {
  success: boolean;
  data: Stock[];
  error?: string;
  timestamp: string;       // Response generation time
  cacheExpiry: string;     // When cached data expires
}
```

### StockSearchResponse
Response format for stock search endpoint.

```typescript
interface StockSearchResponse {
  success: boolean;
  data: SearchResult[];
  error?: string;
  query: string;          // Search query that was processed
}

interface SearchResult {
  symbol: string;
  name: string;
  type: string;           // "Equity", "ETF", etc.
  region: string;         // "United States", etc.
  currency: string;       // "USD", etc.
}
```

### StockHistoryResponse
Response format for historical data endpoint.

```typescript
interface StockHistoryResponse {
  success: boolean;
  data: PriceHistory[];
  error?: string;
  symbol: string;         // Stock symbol requested
  timeframe: Timeframe;   // Timeframe requested
  startDate: string;      // Actual start date of data
  endDate: string;        // Actual end date of data
}
```

## State Transitions

### Stock Data Lifecycle
1. **Loading**: Initial fetch or refresh in progress
2. **Fresh**: Data recently fetched (< 30 seconds old)
3. **Stale**: Data needs refresh (> 30 seconds old)
4. **Error**: Failed to fetch or invalid data received

### User Session State
1. **Initial**: Default settings applied
2. **Active**: User has interacted and customized settings
3. **Persisted**: Settings saved to localStorage (if implemented)

## Data Relationships

```
Stock (1) ←→ (Many) PriceHistory
  - One stock can have multiple historical data points
  - Historical data is linked by symbol

UserSession (1) ←→ (Many) Stock
  - Session settings apply to all displayed stocks
  - Search and filter affect which stocks are visible

SearchResult (Many) ←→ (1) Stock
  - Search results can be converted to Stock entities
  - Not all search results may have real-time data available
```

## Caching Strategy

### Client-Side (SWR)
- Stock quotes: 30-second cache with background revalidation
- Historical data: 5-minute cache (less frequent changes)
- Search results: 1-minute cache

### Server-Side (Next.js)
- Alpha Vantage responses: 30-second cache to respect rate limits
- Search results: 5-minute cache (symbols don't change frequently)
- Historical data: 1-hour cache (daily data is static)

## Error States

### Data Validation Errors
- Invalid stock symbol format
- Negative prices or volumes
- Missing required fields
- Invalid date formats

### API Integration Errors
- Rate limit exceeded (429)
- Invalid API key (401)
- Service unavailable (503)
- Network timeout errors

### User Input Errors
- Invalid refresh interval selection
- Malformed search queries
- Invalid sort column selection