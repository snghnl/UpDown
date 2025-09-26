import { test, expect } from '@playwright/test';

test.describe('Stock Search Integration', () => {
  test('should search and filter stocks in real-time', async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await expect(page.locator('[data-testid="stock-table"]')).toBeVisible();

    // Find search input
    const searchInput = page.locator('[data-testid="search-input"]');
    await expect(searchInput).toBeVisible();

    // Type in search
    await searchInput.fill('Apple');

    // Wait for debounce and filtering
    await page.waitForTimeout(500);

    // Verify filtering occurred
    await expect(page.locator('[data-testid="stock-row"]')).toContainText('Apple');
  });

  test('should handle no search results', async ({ page }) => {
    await page.goto('/');

    const searchInput = page.locator('[data-testid="search-input"]');
    await searchInput.fill('NONEXISTENT');

    await page.waitForTimeout(500);

    await expect(page.locator('[data-testid="no-results"]')).toBeVisible();
  });
});