import { NextRequest, NextResponse } from 'next/server';
import { getHistoricalData } from '@/services/alphaVantage';
import { StockHistoryResponse, Timeframe } from '@/types/stock';

const VALID_TIMEFRAMES: Timeframe[] = ['1M', '3M', '6M', '1Y'];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const timeframe = searchParams.get('timeframe') as Timeframe;

    // Validate required parameters
    if (!symbol) {
      const response: StockHistoryResponse = {
        success: false,
        data: [],
        error: 'Symbol parameter is required',
        symbol: '',
        timeframe: '3M',
        startDate: '',
        endDate: ''
      };
      return NextResponse.json(response, { status: 400 });
    }

    if (!timeframe) {
      const response: StockHistoryResponse = {
        success: false,
        data: [],
        error: 'Timeframe parameter is required',
        symbol,
        timeframe: '3M',
        startDate: '',
        endDate: ''
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Validate symbol format
    const trimmedSymbol = symbol.trim().toUpperCase();
    if (!/^[A-Z0-9]{1,10}$/.test(trimmedSymbol)) {
      const response: StockHistoryResponse = {
        success: false,
        data: [],
        error: 'Invalid symbol format (must be 1-10 alphanumeric characters)',
        symbol: trimmedSymbol,
        timeframe,
        startDate: '',
        endDate: ''
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Validate timeframe
    if (!VALID_TIMEFRAMES.includes(timeframe)) {
      const response: StockHistoryResponse = {
        success: false,
        data: [],
        error: `Invalid timeframe. Must be one of: ${VALID_TIMEFRAMES.join(', ')}`,
        symbol: trimmedSymbol,
        timeframe,
        startDate: '',
        endDate: ''
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Fetch historical data
    const historyData = await getHistoricalData(trimmedSymbol, timeframe);

    // Calculate date range
    const dates = historyData.map(h => h.date).sort();
    const startDate = dates[0] || '';
    const endDate = dates[dates.length - 1] || '';

    const response: StockHistoryResponse = {
      success: true,
      data: historyData,
      symbol: trimmedSymbol,
      timeframe,
      startDate,
      endDate
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=7200, s-maxage=3600',
        'CDN-Cache-Control': 'public, s-maxage=3600',
        'Vary': 'Accept-Encoding',
        'ETag': `"history-${trimmedSymbol}-${timeframe}-${Math.floor(Date.now() / 3600000)}"`,
        'Last-Modified': new Date().toUTCString()
      }
    });

  } catch (error) {
    console.error('Error in /api/stocks/history:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const symbol = new URL(request.url).searchParams.get('symbol') || '';
    const timeframe = (new URL(request.url).searchParams.get('timeframe') as Timeframe) || '3M';

    let status = 503; // Service Unavailable by default

    // Handle specific error types
    if (errorMessage.includes('not found')) {
      status = 404; // Not Found
    } else if (errorMessage.includes('Rate limit')) {
      status = 429; // Too Many Requests
    } else if (errorMessage.includes('API key')) {
      status = 503; // Service Unavailable (configuration issue)
    } else if (errorMessage.includes('Invalid')) {
      status = 400; // Bad Request (validation error)
    }

    const response: StockHistoryResponse = {
      success: false,
      data: [],
      error: errorMessage,
      symbol,
      timeframe,
      startDate: '',
      endDate: ''
    };

    return NextResponse.json(response, { status });
  }
}