import { Stock, PriceHistory, SearchResult, Timeframe } from '@/types/stock';

const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
const BASE_URL = 'https://www.alphavantage.co/query';

// Default stock symbols for demo/fallback
const DEFAULT_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN'];

/**
 * Get real-time stock quotes from Alpha Vantage
 */
export async function getQuotes(symbols?: string[]): Promise<Stock[]> {
  if (!API_KEY) {
    throw new Error('Alpha Vantage API key not configured');
  }

  const stockSymbols = symbols || DEFAULT_SYMBOLS;
  const stocks: Stock[] = [];

  // Alpha Vantage API typically requires individual calls for each symbol
  // In a production app, you might want to batch these or use a different endpoint
  for (const symbol of stockSymbols) {
    try {
      const response = await fetch(
        `${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`,
        {
          next: { revalidate: 30 } // Cache for 30 seconds
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Rate limit exceeded');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Handle API errors
      if (data['Error Message']) {
        console.warn(`Error for symbol ${symbol}:`, data['Error Message']);
        continue;
      }

      if (data['Note']) {
        throw new Error('Rate limit exceeded');
      }

      const quote = data['Global Quote'];
      if (!quote) {
        console.warn(`No quote data for symbol ${symbol}`);
        continue;
      }

      // Parse Alpha Vantage response format
      const stock: Stock = {
        symbol: quote['01. symbol'] || symbol,
        name: await getCompanyName(symbol), // Helper function for company name
        price: parseFloat(quote['05. price']) || 0,
        change: parseFloat(quote['09. change']) || 0,
        changePercent: parseFloat(quote['10. change percent']?.replace('%', '')) || 0,
        volume: parseInt(quote['06. volume']) || 0,
        high: parseFloat(quote['03. high']) || 0,
        low: parseFloat(quote['04. low']) || 0,
        lastUpdated: quote['07. latest trading day'] || new Date().toISOString()
      };

      stocks.push(stock);
    } catch (error) {
      console.error(`Error fetching quote for ${symbol}:`, error);
      // Continue with other symbols rather than failing completely
    }
  }

  return stocks;
}

/**
 * Search for stock symbols
 */
export async function searchSymbols(query: string): Promise<SearchResult[]> {
  if (!API_KEY) {
    throw new Error('Alpha Vantage API key not configured');
  }

  if (!query || query.trim().length === 0) {
    throw new Error('Query parameter is required');
  }

  if (query.length > 50) {
    throw new Error('Query too long (max 50 characters)');
  }

  try {
    const response = await fetch(
      `${BASE_URL}?function=SYMBOL_SEARCH&keywords=${encodeURIComponent(query.trim())}&apikey=${API_KEY}`,
      {
        next: { revalidate: 300 } // Cache search results for 5 minutes
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (data['Error Message']) {
      throw new Error(data['Error Message']);
    }

    if (data['Note']) {
      throw new Error('Rate limit exceeded');
    }

    const matches = data['bestMatches'] || [];

    return matches.map((match: any): SearchResult => ({
      symbol: match['1. symbol'] || '',
      name: match['2. name'] || '',
      type: match['3. type'] || 'Equity',
      region: match['4. region'] || 'Unknown',
      currency: match['8. currency'] || 'USD'
    }));
  } catch (error) {
    console.error('Error in symbol search:', error);
    throw error;
  }
}

/**
 * Get historical stock data for charts
 */
export async function getHistoricalData(symbol: string, timeframe: Timeframe): Promise<PriceHistory[]> {
  if (!API_KEY) {
    throw new Error('Alpha Vantage API key not configured');
  }

  if (!symbol || !isValidSymbol(symbol)) {
    throw new Error('Invalid symbol format');
  }

  if (!['1M', '3M', '6M', '1Y'].includes(timeframe)) {
    throw new Error('Invalid timeframe');
  }

  try {
    // Use daily time series for all timeframes
    const response = await fetch(
      `${BASE_URL}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${API_KEY}`,
      {
        next: { revalidate: 3600 } // Cache for 1 hour
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (data['Error Message']) {
      throw new Error('Stock not found');
    }

    if (data['Note']) {
      throw new Error('Rate limit exceeded');
    }

    const timeSeries = data['Time Series (Daily)'];
    if (!timeSeries) {
      throw new Error('No historical data available');
    }

    // Convert to our format and filter by timeframe
    const history: PriceHistory[] = [];
    const cutoffDate = getCutoffDate(timeframe);

    for (const [date, values] of Object.entries(timeSeries)) {
      if (new Date(date) >= cutoffDate) {
        history.push({
          symbol,
          date,
          close: parseFloat((values as any)['4. close']),
          high: parseFloat((values as any)['2. high']),
          low: parseFloat((values as any)['3. low']),
          volume: parseInt((values as any)['5. volume'])
        });
      }
    }

    // Sort by date (most recent first)
    return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch (error) {
    console.error(`Error fetching historical data for ${symbol}:`, error);
    throw error;
  }
}

// Helper functions

async function getCompanyName(symbol: string): Promise<string> {
  // In a real implementation, you might want to cache company names
  // or use a different API endpoint. For now, return the symbol as fallback.
  const companyNames: Record<string, string> = {
    'AAPL': 'Apple Inc.',
    'GOOGL': 'Alphabet Inc.',
    'MSFT': 'Microsoft Corporation',
    'TSLA': 'Tesla, Inc.',
    'AMZN': 'Amazon.com, Inc.'
  };

  return companyNames[symbol] || `${symbol} Corp.`;
}

function isValidSymbol(symbol: string): boolean {
  return /^[A-Z0-9]{1,10}$/.test(symbol);
}

function getCutoffDate(timeframe: Timeframe): Date {
  const now = new Date();
  switch (timeframe) {
    case '1M':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case '3M':
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case '6M':
      return new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    case '1Y':
      return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    default:
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  }
}