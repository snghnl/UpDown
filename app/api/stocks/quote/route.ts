import { NextRequest, NextResponse } from 'next/server';
import { getQuotes } from '@/services/alphaVantage';
import { StockQuoteResponse } from '@/types/stock';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbolsParam = searchParams.get('symbols');

    // Parse symbols parameter
    const symbols = symbolsParam
      ? symbolsParam.split(',').map(s => s.trim().toUpperCase()).filter(s => s.length > 0)
      : undefined;

    // Validate symbols if provided
    if (symbols) {
      // Check for too many symbols (rate limiting)
      if (symbols.length > 20) {
        const response: StockQuoteResponse = {
          success: false,
          data: [],
          error: 'Too many symbols requested (maximum 20)',
          timestamp: new Date().toISOString(),
          cacheExpiry: new Date().toISOString()
        };
        return NextResponse.json(response, { status: 400 });
      }

      for (const symbol of symbols) {
        // Enhanced symbol validation
        if (!/^[A-Z0-9]{1,10}$/.test(symbol)) {
          const response: StockQuoteResponse = {
            success: false,
            data: [],
            error: `Invalid symbol format: ${symbol} (must be 1-10 alphanumeric characters)`,
            timestamp: new Date().toISOString(),
            cacheExpiry: new Date().toISOString()
          };
          return NextResponse.json(response, { status: 400 });
        }

        // Check for potentially malicious input
        if (symbol.includes('<') || symbol.includes('>') || symbol.includes('&')) {
          const response: StockQuoteResponse = {
            success: false,
            data: [],
            error: `Invalid characters in symbol: ${symbol}`,
            timestamp: new Date().toISOString(),
            cacheExpiry: new Date().toISOString()
          };
          return NextResponse.json(response, { status: 400 });
        }
      }
    }

    // Fetch stock quotes
    const stocks = await getQuotes(symbols);

    const now = new Date();
    const cacheExpiry = new Date(now.getTime() + 30 * 1000); // 30 seconds cache

    const response: StockQuoteResponse = {
      success: true,
      data: stocks,
      timestamp: now.toISOString(),
      cacheExpiry: cacheExpiry.toISOString()
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=30, stale-while-revalidate=60, s-maxage=30',
        'CDN-Cache-Control': 'public, s-maxage=30',
        'Vary': 'Accept-Encoding',
        'ETag': `"quotes-${symbols?.join(',') || 'all'}-${Math.floor(Date.now() / 30000)}"`,
        'Last-Modified': now.toUTCString()
      }
    });

  } catch (error) {
    console.error('Error in /api/stocks/quote:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    let status = 503; // Service Unavailable by default

    // Handle specific error types
    if (errorMessage.includes('Rate limit')) {
      status = 429; // Too Many Requests
    } else if (errorMessage.includes('API key')) {
      status = 503; // Service Unavailable (configuration issue)
    }

    const response: StockQuoteResponse = {
      success: false,
      data: [],
      error: errorMessage,
      timestamp: new Date().toISOString(),
      cacheExpiry: new Date().toISOString()
    };

    return NextResponse.json(response, { status });
  }
}