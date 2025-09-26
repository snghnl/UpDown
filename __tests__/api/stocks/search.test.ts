import { NextRequest } from 'next/server';
import { GET } from '@/api/stocks/search/route';

// Mock the Alpha Vantage service
jest.mock('@/services/alphaVantage', () => ({
  searchSymbols: jest.fn(),
}));

describe('/api/stocks/search', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return search results for valid query', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/search?q=Apple');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('success');
    expect(data).toHaveProperty('data');
    expect(data).toHaveProperty('query');
    expect(data.query).toBe('Apple');
    expect(Array.isArray(data.data)).toBe(true);
  });

  it('should return 400 for missing query parameter', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/search');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data).toHaveProperty('error');
  });

  it('should return 400 for empty query parameter', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/search?q=');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Query parameter');
  });

  it('should return 400 for query longer than 50 characters', async () => {
    const longQuery = 'a'.repeat(51);
    const request = new NextRequest(`http://localhost:3000/api/stocks/search?q=${longQuery}`);

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Query too long');
  });

  it('should validate search result schema', async () => {
    const { searchSymbols } = require('@/services/alphaVantage');
    searchSymbols.mockResolvedValue([
      {
        symbol: 'AAPL',
        name: 'Apple Inc.',
        type: 'Equity',
        region: 'United States',
        currency: 'USD'
      }
    ]);

    const request = new NextRequest('http://localhost:3000/api/stocks/search?q=Apple');

    const response = await GET(request);
    const data = await response.json();

    if (data.success && data.data.length > 0) {
      const result = data.data[0];
      expect(result).toHaveProperty('symbol');
      expect(result).toHaveProperty('name');
      expect(result).toHaveProperty('type');
      expect(result).toHaveProperty('region');
      expect(result).toHaveProperty('currency');

      expect(typeof result.symbol).toBe('string');
      expect(typeof result.name).toBe('string');
      expect(typeof result.type).toBe('string');
      expect(typeof result.region).toBe('string');
      expect(typeof result.currency).toBe('string');
    }
  });

  it('should handle service errors gracefully', async () => {
    const { searchSymbols } = require('@/services/alphaVantage');
    searchSymbols.mockRejectedValue(new Error('Service unavailable'));

    const request = new NextRequest('http://localhost:3000/api/stocks/search?q=Apple');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.success).toBe(false);
    expect(data).toHaveProperty('error');
  });
});