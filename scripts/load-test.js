#!/usr/bin/env node

/**
 * Simple load testing script for the UpDown stock dashboard
 * Tests concurrent API requests to simulate multiple users
 */

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const CONCURRENT_USERS = parseInt(process.env.CONCURRENT_USERS) || 10;
const REQUESTS_PER_USER = parseInt(process.env.REQUESTS_PER_USER) || 5;
const REQUEST_DELAY = parseInt(process.env.REQUEST_DELAY) || 1000;

const API_ENDPOINTS = [
  '/api/stocks/quote',
  '/api/stocks/quote?symbols=AAPL,GOOGL,MSFT',
  '/api/stocks/search?q=Apple',
  '/api/stocks/search?q=AAPL',
  '/api/stocks/history?symbol=AAPL&timeframe=3M'
];

class LoadTester {
  constructor() {
    this.results = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      avgResponseTime: 0,
      minResponseTime: Infinity,
      maxResponseTime: 0,
      errors: []
    };
  }

  async makeRequest(endpoint) {
    const start = Date.now();

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        signal: AbortSignal.timeout(30000) // 30 second timeout
      });

      const responseTime = Date.now() - start;

      if (response.ok) {
        this.results.successfulRequests++;
        this.updateResponseTimes(responseTime);
        return { success: true, responseTime, status: response.status };
      } else {
        this.results.failedRequests++;
        this.results.errors.push(`${endpoint}: HTTP ${response.status}`);
        return { success: false, responseTime, status: response.status };
      }
    } catch (error) {
      const responseTime = Date.now() - start;
      this.results.failedRequests++;
      this.results.errors.push(`${endpoint}: ${error.message}`);
      return { success: false, responseTime, error: error.message };
    } finally {
      this.results.totalRequests++;
    }
  }

  updateResponseTimes(responseTime) {
    this.results.minResponseTime = Math.min(this.results.minResponseTime, responseTime);
    this.results.maxResponseTime = Math.max(this.results.maxResponseTime, responseTime);

    // Calculate rolling average
    const successCount = this.results.successfulRequests;
    this.results.avgResponseTime =
      (this.results.avgResponseTime * (successCount - 1) + responseTime) / successCount;
  }

  async simulateUser(userId) {
    console.log(`👤 User ${userId} starting test...`);

    for (let i = 0; i < REQUESTS_PER_USER; i++) {
      const endpoint = API_ENDPOINTS[Math.floor(Math.random() * API_ENDPOINTS.length)];
      const result = await this.makeRequest(endpoint);

      console.log(`👤 User ${userId} - Request ${i + 1}: ${endpoint} - ${result.success ? '✅' : '❌'} (${result.responseTime}ms)`);

      // Random delay between requests
      if (i < REQUESTS_PER_USER - 1) {
        await new Promise(resolve => setTimeout(resolve, REQUEST_DELAY + Math.random() * 1000));
      }
    }

    console.log(`👤 User ${userId} completed test`);
  }

  async runLoadTest() {
    console.log(`🚀 Starting load test with ${CONCURRENT_USERS} concurrent users`);
    console.log(`📊 Each user will make ${REQUESTS_PER_USER} requests`);
    console.log(`🎯 Target URL: ${BASE_URL}`);
    console.log(`⏱️  Request delay: ${REQUEST_DELAY}ms`);
    console.log('');

    const startTime = Date.now();

    // Create concurrent user simulations
    const userPromises = Array.from({ length: CONCURRENT_USERS }, (_, i) =>
      this.simulateUser(i + 1)
    );

    await Promise.all(userPromises);

    const totalTime = Date.now() - startTime;

    this.printResults(totalTime);
  }

  printResults(totalTime) {
    console.log('\n📈 LOAD TEST RESULTS');
    console.log('='.repeat(50));
    console.log(`Total Test Time: ${(totalTime / 1000).toFixed(2)}s`);
    console.log(`Total Requests: ${this.results.totalRequests}`);
    console.log(`Successful Requests: ${this.results.successfulRequests}`);
    console.log(`Failed Requests: ${this.results.failedRequests}`);
    console.log(`Success Rate: ${((this.results.successfulRequests / this.results.totalRequests) * 100).toFixed(2)}%`);
    console.log(`Requests per Second: ${(this.results.totalRequests / (totalTime / 1000)).toFixed(2)}`);
    console.log('');

    if (this.results.successfulRequests > 0) {
      console.log('⏱️  RESPONSE TIMES');
      console.log('-'.repeat(30));
      console.log(`Average: ${this.results.avgResponseTime.toFixed(2)}ms`);
      console.log(`Min: ${this.results.minResponseTime}ms`);
      console.log(`Max: ${this.results.maxResponseTime}ms`);
      console.log('');
    }

    if (this.results.errors.length > 0) {
      console.log('❌ ERRORS');
      console.log('-'.repeat(30));
      const errorCounts = {};
      this.results.errors.forEach(error => {
        errorCounts[error] = (errorCounts[error] || 0) + 1;
      });

      Object.entries(errorCounts).forEach(([error, count]) => {
        console.log(`${count}x: ${error}`);
      });
      console.log('');
    }

    // Performance assessment
    this.assessPerformance();
  }

  assessPerformance() {
    console.log('🎯 PERFORMANCE ASSESSMENT');
    console.log('-'.repeat(30));

    const successRate = (this.results.successfulRequests / this.results.totalRequests) * 100;
    const avgResponseTime = this.results.avgResponseTime;

    if (successRate >= 99) {
      console.log('✅ Reliability: Excellent');
    } else if (successRate >= 95) {
      console.log('🟡 Reliability: Good');
    } else {
      console.log('❌ Reliability: Poor');
    }

    if (avgResponseTime <= 200) {
      console.log('✅ Response Time: Excellent');
    } else if (avgResponseTime <= 500) {
      console.log('🟡 Response Time: Good');
    } else if (avgResponseTime <= 1000) {
      console.log('🟠 Response Time: Acceptable');
    } else {
      console.log('❌ Response Time: Poor');
    }

    console.log('');
  }
}

// Run the load test
async function main() {
  const tester = new LoadTester();

  try {
    await tester.runLoadTest();
    process.exit(0);
  } catch (error) {
    console.error('❌ Load test failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = LoadTester;