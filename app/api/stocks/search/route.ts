import { NextRequest, NextResponse } from 'next/server';
import { searchSymbols } from '@/services/alphaVantage';
import { StockSearchResponse } from '@/types/stock';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    // Validate query parameter
    if (!query) {
      const response: StockSearchResponse = {
        success: false,
        data: [],
        error: 'Query parameter "q" is required',
        query: ''
      };
      return NextResponse.json(response, { status: 400 });
    }

    const trimmedQuery = query.trim();

    // Enhanced validation
    if (trimmedQuery.length === 0) {
      const response: StockSearchResponse = {
        success: false,
        data: [],
        error: 'Query parameter cannot be empty',
        query: trimmedQuery
      };
      return NextResponse.json(response, { status: 400 });
    }

    if (trimmedQuery.length < 1) {
      const response: StockSearchResponse = {
        success: false,
        data: [],
        error: 'Query must be at least 1 character long',
        query: trimmedQuery
      };
      return NextResponse.json(response, { status: 400 });
    }

    if (trimmedQuery.length > 50) {
      const response: StockSearchResponse = {
        success: false,
        data: [],
        error: 'Query too long (maximum 50 characters)',
        query: trimmedQuery
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Sanitize query - remove potentially harmful characters
    const sanitizedQuery = trimmedQuery.replace(/[<>{}[\]\\\/]/g, '');

    // Check for potentially malicious patterns
    const maliciousPatterns = [
      /<script/i,
      /javascript:/i,
      /vbscript:/i,
      /onload=/i,
      /onerror=/i,
      /onclick=/i
    ];

    if (maliciousPatterns.some(pattern => pattern.test(sanitizedQuery))) {
      const response: StockSearchResponse = {
        success: false,
        data: [],
        error: 'Invalid characters in query',
        query: sanitizedQuery
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Search for symbols using sanitized query
    const results = await searchSymbols(sanitizedQuery);

    const response: StockSearchResponse = {
      success: true,
      data: results,
      query: sanitizedQuery
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600' // 5 minute cache
      }
    });

  } catch (error) {
    console.error('Error in /api/stocks/search:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    let status = 503; // Service Unavailable by default

    // Handle specific error types
    if (errorMessage.includes('Rate limit')) {
      status = 429; // Too Many Requests
    } else if (errorMessage.includes('API key')) {
      status = 503; // Service Unavailable (configuration issue)
    } else if (errorMessage.includes('Query')) {
      status = 400; // Bad Request (validation error)
    }

    const response: StockSearchResponse = {
      success: false,
      data: [],
      error: errorMessage,
      query: ''
    };

    return NextResponse.json(response, { status });
  }
}