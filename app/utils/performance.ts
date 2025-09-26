/**
 * Performance monitoring utilities for the UpDown stock dashboard
 */

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface NavigationMetrics {
  dns: number;
  tcp: number;
  tls: number;
  ttfb: number; // Time to First Byte
  domContentLoaded: number;
  loadComplete: number;
  fcp: number; // First Contentful Paint
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private observers: Map<string, PerformanceObserver> = new Map();

  constructor() {
    if (typeof window !== 'undefined') {
      this.initializeObservers();
      this.measureNavigationTimings();
    }
  }

  private initializeObservers() {
    // Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window && 'largest-contentful-paint' in PerformanceObserver.supportedEntryTypes) {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        this.recordMetric('LCP', lastEntry.startTime, {
          element: lastEntry.element?.tagName || 'unknown'
        });
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.set('lcp', lcpObserver);
    }

    // First Input Delay (FID)
    if ('PerformanceObserver' in window && 'first-input' in PerformanceObserver.supportedEntryTypes) {
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.recordMetric('FID', entry.processingStart - entry.startTime, {
            eventType: entry.name
          });
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.set('fid', fidObserver);
    }

    // Cumulative Layout Shift (CLS)
    if ('PerformanceObserver' in window && 'layout-shift' in PerformanceObserver.supportedEntryTypes) {
      let clsScore = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsScore += entry.value;
          }
        });
        this.recordMetric('CLS', clsScore);
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.set('cls', clsObserver);
    }

    // Resource timing for API calls
    if ('PerformanceObserver' in window && 'resource' in PerformanceObserver.supportedEntryTypes) {
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (entry.name.includes('/api/stocks')) {
            this.recordMetric('API_Response_Time', entry.duration, {
              url: entry.name,
              method: 'GET',
              size: entry.transferSize || 0
            });
          }
        });
      });
      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.set('resource', resourceObserver);
    }
  }

  private measureNavigationTimings() {
    if (typeof window === 'undefined' || !window.performance?.timing) return;

    window.addEventListener('load', () => {
      setTimeout(() => {
        const timing = window.performance.timing;
        const navigation = window.performance.navigation;

        const metrics: Partial<NavigationMetrics> = {
          dns: timing.domainLookupEnd - timing.domainLookupStart,
          tcp: timing.connectEnd - timing.connectStart,
          tls: timing.secureConnectionStart ? timing.connectEnd - timing.secureConnectionStart : 0,
          ttfb: timing.responseStart - timing.requestStart,
          domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
          loadComplete: timing.loadEventEnd - timing.navigationStart
        };

        Object.entries(metrics).forEach(([key, value]) => {
          if (value && value > 0) {
            this.recordMetric(`Navigation_${key}`, value, {
              navigationType: navigation.type
            });
          }
        });

        // First Contentful Paint
        if (window.performance.getEntriesByName) {
          const fcpEntry = window.performance.getEntriesByName('first-contentful-paint')[0] as any;
          if (fcpEntry) {
            this.recordMetric('FCP', fcpEntry.startTime);
          }
        }
      }, 0);
    });
  }

  public recordMetric(name: string, value: number, metadata?: Record<string, any>) {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      metadata
    };

    this.metrics.push(metric);

    // Log important metrics to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`📊 ${name}: ${value.toFixed(2)}ms`, metadata || '');
    }

    // Store in localStorage for debugging (limit to last 100 metrics)
    if (typeof window !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem('updown_metrics') || '[]');
        stored.push(metric);
        if (stored.length > 100) {
          stored.splice(0, stored.length - 100);
        }
        localStorage.setItem('updown_metrics', JSON.stringify(stored));
      } catch (error) {
        console.warn('Failed to store performance metric:', error);
      }
    }
  }

  public getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  public getMetricsByName(name: string): PerformanceMetric[] {
    return this.metrics.filter(m => m.name === name);
  }

  public getAverageMetric(name: string): number | null {
    const metrics = this.getMetricsByName(name);
    if (metrics.length === 0) return null;

    const sum = metrics.reduce((acc, m) => acc + m.value, 0);
    return sum / metrics.length;
  }

  public generateReport(): any {
    const report = {
      timestamp: new Date().toISOString(),
      navigationMetrics: {} as any,
      coreWebVitals: {} as any,
      apiPerformance: {} as any,
      summary: {} as any
    };

    // Core Web Vitals
    const lcp = this.getAverageMetric('LCP');
    const fid = this.getAverageMetric('FID');
    const cls = this.getAverageMetric('CLS');
    const fcp = this.getAverageMetric('FCP');

    if (lcp) report.coreWebVitals.lcp = { value: lcp, rating: lcp <= 2500 ? 'good' : lcp <= 4000 ? 'needs-improvement' : 'poor' };
    if (fid) report.coreWebVitals.fid = { value: fid, rating: fid <= 100 ? 'good' : fid <= 300 ? 'needs-improvement' : 'poor' };
    if (cls) report.coreWebVitals.cls = { value: cls, rating: cls <= 0.1 ? 'good' : cls <= 0.25 ? 'needs-improvement' : 'poor' };
    if (fcp) report.coreWebVitals.fcp = { value: fcp, rating: fcp <= 1800 ? 'good' : fcp <= 3000 ? 'needs-improvement' : 'poor' };

    // API Performance
    const apiMetrics = this.getMetricsByName('API_Response_Time');
    if (apiMetrics.length > 0) {
      const avgApiTime = apiMetrics.reduce((acc, m) => acc + m.value, 0) / apiMetrics.length;
      report.apiPerformance = {
        averageResponseTime: avgApiTime,
        totalRequests: apiMetrics.length,
        rating: avgApiTime <= 200 ? 'excellent' : avgApiTime <= 500 ? 'good' : avgApiTime <= 1000 ? 'acceptable' : 'poor'
      };
    }

    // Navigation metrics
    ['dns', 'tcp', 'tls', 'ttfb', 'domContentLoaded', 'loadComplete'].forEach(metric => {
      const value = this.getAverageMetric(`Navigation_${metric}`);
      if (value) {
        report.navigationMetrics[metric] = value;
      }
    });

    return report;
  }

  public cleanup() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
    this.metrics = [];
  }
}

// Singleton instance
let performanceMonitor: PerformanceMonitor | null = null;

export function getPerformanceMonitor(): PerformanceMonitor {
  if (!performanceMonitor) {
    performanceMonitor = new PerformanceMonitor();
  }
  return performanceMonitor;
}

export function measureAsyncOperation<T>(
  name: string,
  operation: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> {
  const start = performance.now();
  const monitor = getPerformanceMonitor();

  return operation()
    .then(result => {
      const duration = performance.now() - start;
      monitor.recordMetric(name, duration, { ...metadata, status: 'success' });
      return result;
    })
    .catch(error => {
      const duration = performance.now() - start;
      monitor.recordMetric(name, duration, { ...metadata, status: 'error', error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    });
}

export function measureSyncOperation<T>(
  name: string,
  operation: () => T,
  metadata?: Record<string, any>
): T {
  const start = performance.now();
  const monitor = getPerformanceMonitor();

  try {
    const result = operation();
    const duration = performance.now() - start;
    monitor.recordMetric(name, duration, { ...metadata, status: 'success' });
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    monitor.recordMetric(name, duration, { ...metadata, status: 'error', error: error instanceof Error ? error.message : 'Unknown error' });
    throw error;
  }
}

// Export types
export type { PerformanceMetric, NavigationMetrics };