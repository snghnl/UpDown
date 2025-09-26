import { NextRequest } from 'next/server';
import { GET } from '@/api/stocks/quote/route';

// Mock the Alpha Vantage service
jest.mock('@/services/alphaVantage', () => ({
  getQuotes: jest.fn(),
}));

describe('/api/stocks/quote', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return stock quotes for default symbols when no symbols provided', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/quote');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('success');
    expect(data).toHaveProperty('data');
    expect(data).toHaveProperty('timestamp');
    expect(data).toHaveProperty('cacheExpiry');
    expect(Array.isArray(data.data)).toBe(true);
  });

  it('should return stock quotes for specified symbols', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/quote?symbols=AAPL,GOOGL');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(Array.isArray(data.data)).toBe(true);
  });

  it('should return error response when service fails', async () => {
    const { getQuotes } = require('@/services/alphaVantage');
    getQuotes.mockRejectedValue(new Error('API Error'));

    const request = new NextRequest('http://localhost:3000/api/stocks/quote');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.success).toBe(false);
    expect(data).toHaveProperty('error');
  });

  it('should validate stock data schema', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/quote?symbols=AAPL');

    const response = await GET(request);
    const data = await response.json();

    if (data.success && data.data.length > 0) {
      const stock = data.data[0];
      expect(stock).toHaveProperty('symbol');
      expect(stock).toHaveProperty('name');
      expect(stock).toHaveProperty('price');
      expect(stock).toHaveProperty('change');
      expect(stock).toHaveProperty('changePercent');
      expect(stock).toHaveProperty('volume');
      expect(stock).toHaveProperty('high');
      expect(stock).toHaveProperty('low');
      expect(stock).toHaveProperty('lastUpdated');

      expect(typeof stock.symbol).toBe('string');
      expect(typeof stock.name).toBe('string');
      expect(typeof stock.price).toBe('number');
      expect(typeof stock.change).toBe('number');
      expect(typeof stock.changePercent).toBe('number');
      expect(typeof stock.volume).toBe('number');
      expect(typeof stock.high).toBe('number');
      expect(typeof stock.low).toBe('number');
      expect(typeof stock.lastUpdated).toBe('string');
    }
  });

  it('should handle rate limiting (429)', async () => {
    const { getQuotes } = require('@/services/alphaVantage');
    getQuotes.mockRejectedValue(new Error('Rate limit exceeded'));

    const request = new NextRequest('http://localhost:3000/api/stocks/quote');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(429);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Rate limit');
  });
});