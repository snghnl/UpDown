import { NextRequest } from 'next/server';
import { GET } from '@/api/stocks/history/route';

// Mock the Alpha Vantage service
jest.mock('@/services/alphaVantage', () => ({
  getHistoricalData: jest.fn(),
}));

describe('/api/stocks/history', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return historical data for valid symbol and timeframe', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/history?symbol=AAPL&timeframe=3M');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('success');
    expect(data).toHaveProperty('data');
    expect(data).toHaveProperty('symbol');
    expect(data).toHaveProperty('timeframe');
    expect(data).toHaveProperty('startDate');
    expect(data).toHaveProperty('endDate');
    expect(data.symbol).toBe('AAPL');
    expect(data.timeframe).toBe('3M');
    expect(Array.isArray(data.data)).toBe(true);
  });

  it('should return 400 for missing symbol parameter', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/history?timeframe=3M');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Symbol');
  });

  it('should return 400 for missing timeframe parameter', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/history?symbol=AAPL');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Timeframe');
  });

  it('should return 400 for invalid symbol format', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/history?symbol=invalid_symbol&timeframe=3M');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid symbol');
  });

  it('should return 400 for invalid timeframe', async () => {
    const request = new NextRequest('http://localhost:3000/api/stocks/history?symbol=AAPL&timeframe=INVALID');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid timeframe');
  });

  it('should validate valid timeframes', async () => {
    const validTimeframes = ['1M', '3M', '6M', '1Y'];

    for (const timeframe of validTimeframes) {
      const request = new NextRequest(`http://localhost:3000/api/stocks/history?symbol=AAPL&timeframe=${timeframe}`);
      const response = await GET(request);

      // Should not return 400 for valid timeframes
      expect(response.status).not.toBe(400);
    }
  });

  it('should validate price history data schema', async () => {
    const { getHistoricalData } = require('@/services/alphaVantage');
    getHistoricalData.mockResolvedValue([
      {
        symbol: 'AAPL',
        date: '2025-09-26',
        close: 150.25,
        high: 151.00,
        low: 149.50,
        volume: 52000000
      }
    ]);

    const request = new NextRequest('http://localhost:3000/api/stocks/history?symbol=AAPL&timeframe=3M');

    const response = await GET(request);
    const data = await response.json();

    if (data.success && data.data.length > 0) {
      const priceData = data.data[0];
      expect(priceData).toHaveProperty('symbol');
      expect(priceData).toHaveProperty('date');
      expect(priceData).toHaveProperty('close');
      expect(priceData).toHaveProperty('high');
      expect(priceData).toHaveProperty('low');
      expect(priceData).toHaveProperty('volume');

      expect(typeof priceData.symbol).toBe('string');
      expect(typeof priceData.date).toBe('string');
      expect(typeof priceData.close).toBe('number');
      expect(typeof priceData.high).toBe('number');
      expect(typeof priceData.low).toBe('number');
      expect(typeof priceData.volume).toBe('number');
    }
  });

  it('should return 404 for non-existent stock', async () => {
    const { getHistoricalData } = require('@/services/alphaVantage');
    getHistoricalData.mockRejectedValue(new Error('Stock not found'));

    const request = new NextRequest('http://localhost:3000/api/stocks/history?symbol=NONEXISTENT&timeframe=3M');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toContain('not found');
  });

  it('should handle service errors gracefully', async () => {
    const { getHistoricalData } = require('@/services/alphaVantage');
    getHistoricalData.mockRejectedValue(new Error('Service unavailable'));

    const request = new NextRequest('http://localhost:3000/api/stocks/history?symbol=AAPL&timeframe=3M');

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.success).toBe(false);
    expect(data).toHaveProperty('error');
  });
});