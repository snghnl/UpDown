# Quickstart Guide: Stock Market Dashboard

## Prerequisites
- Node.js 18+ installed
- Alpha Vantage API key (free at https://www.alphavantage.co/support/#api-key)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Setup Instructions

### 1. Environment Configuration
```bash
# Create environment file
cp .env.example .env.local

# Add your Alpha Vantage API key
echo "ALPHA_VANTAGE_API_KEY=your_api_key_here" >> .env.local
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Start Development Server
```bash
npm run dev
# or
yarn dev
```

Navigate to http://localhost:3000 to see the dashboard.

## Feature Validation Checklist

### ✅ Real-Time Stock Data Display
1. **View Stock Table**
   - [ ] Navigate to http://localhost:3000
   - [ ] Verify table displays with columns: Name, Symbol, Price, Change, Volume, High, Low
   - [ ] Confirm positive changes show in red, negative in blue
   - [ ] Check data refreshes automatically every 30 seconds

2. **Test Search Functionality**
   - [ ] Type "Apple" in search bar
   - [ ] Verify table filters to show only Apple-related stocks
   - [ ] Clear search and verify all stocks return
   - [ ] Try partial symbol search (e.g., "AA" for stocks starting with AA)

3. **Test Table Sorting**
   - [ ] Click "Price" column header
   - [ ] Verify stocks sort by price (ascending)
   - [ ] Click "Price" header again
   - [ ] Verify stocks sort by price (descending)
   - [ ] Test sorting on other columns (Change %, Volume, etc.)

### ✅ Table Filtering
4. **Filter by Change Type**
   - [ ] Find filter dropdown/buttons
   - [ ] Select "Positive changes only"
   - [ ] Verify only stocks with positive change rates are displayed
   - [ ] Select "Negative changes only"
   - [ ] Verify only stocks with negative change rates are displayed
   - [ ] Reset to "All" and verify all stocks return

### ✅ Auto-Refresh Controls
5. **Test Refresh Settings**
   - [ ] Locate refresh interval selector
   - [ ] Change from 30s to 10s
   - [ ] Wait and verify data refreshes every 10 seconds
   - [ ] Change to 1 minute and verify 60-second intervals
   - [ ] Disable auto-refresh and verify updates stop

### ✅ Stock Chart Visualization
6. **Open Stock Details**
   - [ ] Click on any stock row in the table
   - [ ] Verify modal or detail view opens
   - [ ] Confirm line chart displays historical prices
   - [ ] Check X-axis shows dates, Y-axis shows prices
   - [ ] Hover over chart points and verify tooltips show exact price/date

7. **Test Timeframe Selection**
   - [ ] With chart open, click "1M" timeframe button
   - [ ] Verify chart updates to show 1 month of data
   - [ ] Click "3M" and verify 3 months of data
   - [ ] Test "6M" and "1Y" timeframes
   - [ ] Verify chart updates smoothly without errors

### ✅ Error Handling
8. **Test Error Scenarios**
   - [ ] Temporarily disconnect internet and verify graceful error messages
   - [ ] Search for non-existent stock (e.g., "ZZZZZ")
   - [ ] Verify appropriate "no results" or error message
   - [ ] Check console for any JavaScript errors during normal operation

### ✅ Responsive Design
9. **Test Mobile Experience**
   - [ ] Open browser dev tools and switch to mobile view
   - [ ] Verify table adapts to smaller screen
   - [ ] Test search and filtering on mobile
   - [ ] Open stock chart modal and verify it fits mobile screen
   - [ ] Test all functionality works on touch devices

## Performance Validation

### API Response Times
- [ ] Open browser Network tab
- [ ] Verify API calls to `/api/stocks/*` complete under 200ms
- [ ] Check that subsequent calls use cached data when appropriate

### UI Responsiveness
- [ ] Verify search typing feels responsive (debounced, not sluggish)
- [ ] Check table sorting happens instantly
- [ ] Confirm chart rendering completes within 1-2 seconds
- [ ] Verify smooth auto-refresh transitions

## Development Commands

```bash
# Run tests
npm test
# or
yarn test

# Run type checking
npm run type-check
# or
yarn type-check

# Build for production
npm run build
# or
yarn build

# Start production server
npm start
# or
yarn start
```

## Common Issues & Solutions

### Issue: API Rate Limits
**Symptoms**: Errors about too many requests
**Solution**: Reduce refresh frequency or wait before testing

### Issue: Chart Not Loading
**Symptoms**: Modal opens but chart doesn't appear
**Solution**: Check browser console for errors, verify API key is set

### Issue: Search Not Working
**Symptoms**: Typing in search doesn't filter results
**Solution**: Check that search endpoint is responding correctly

### Issue: Auto-Refresh Stops
**Symptoms**: Data becomes stale and doesn't update
**Solution**: Check browser tab is active (some browsers pause timers in background)

## Success Criteria

The implementation is considered successful when:
- ✅ All feature validation checks pass
- ✅ No console errors during normal operation
- ✅ Performance targets met (API < 200ms, UI < 100ms response)
- ✅ Responsive design works on desktop and mobile
- ✅ Error states handled gracefully
- ✅ Code passes all tests and type checking

## Next Steps

After validation:
1. Deploy to Vercel or chosen hosting platform
2. Set up monitoring for API usage and performance
3. Consider adding user accounts for personalized watchlists
4. Implement additional chart types or technical indicators
5. Add unit and integration test coverage