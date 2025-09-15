# Portfolio Dashboard

A full-stack dynamic portfolio dashboard built with Next.js, TypeScript, and Tailwind CSS. This application provides real-time stock data, portfolio tracking, and sector-wise analysis with auto-refresh capabilities.

## Features

### Core Functionality
- **Real-time Stock Data**: Fetches current market prices from Yahoo Finance
- **Portfolio Tracking**: Displays comprehensive portfolio information including:
  - Stock particulars and NSE/BSE codes
  - Purchase price, quantity, and investment amount
  - Current market price (CMP) and present value
  - Gain/Loss calculations with color-coded indicators
  - Portfolio percentage allocation
  - P/E ratios and latest earnings data
- **Auto-refresh**: Updates data every 15 seconds automatically
- **Sector Grouping**: Groups stocks by sector with sector-wise summaries
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Technical Features
- **Data Caching**: Implements 5-minute caching to avoid API rate limits
- **Rate Limiting**: Built-in rate limiting to respect external API constraints
- **Error Handling**: Comprehensive error handling with graceful fallbacks
- **Performance Optimization**: Uses React.memo and useMemo for optimal rendering
- **Type Safety**: Full TypeScript implementation for better development experience

## Tech Stack

### Frontend
- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **TanStack React Table**: Powerful table component with sorting and grouping
- **Recharts**: Data visualization library (ready for future enhancements)

### Backend
- **Next.js API Routes**: Serverless API endpoints
- **Axios**: HTTP client for external API calls
- **Cheerio**: Server-side HTML parsing for web scraping
- **Node Cache**: In-memory caching for performance

### External APIs
- **Yahoo Finance**: Real-time stock prices
- **Google Finance**: P/E ratios and earnings data

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd portfolio-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
portfolio-dashboard/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── portfolio/
│   │   │       └── route.ts          # API endpoint for portfolio data
│   │   ├── globals.css               # Global styles
│   │   ├── layout.tsx                # Root layout component
│   │   └── page.tsx                  # Home page
│   ├── components/
│   │   ├── Dashboard.tsx             # Main dashboard component
│   │   └── PortfolioTable.tsx        # Portfolio table with TanStack React Table
│   └── lib/
│       └── stockData.ts              # Stock data fetching and processing logic
├── public/                           # Static assets
├── package.json                      # Dependencies and scripts
├── tailwind.config.ts                # Tailwind CSS configuration
├── tsconfig.json                     # TypeScript configuration
└── README.md                         # This file
```

## API Endpoints

### GET /api/portfolio
Fetches real-time stock data for the provided symbols.

**Query Parameters:**
- `symbols`: Comma-separated list of stock symbols (e.g., "RELIANCE,TCS,HDFCBANK")

**Response:**
```json
[
  {
    "symbol": "RELIANCE",
    "name": "Reliance Industries Limited",
    "currentPrice": 2650.50,
    "peRatio": 12.5,
    "latestEarnings": "Q3 2024",
    "sector": "Energy",
    "error": null
  }
]
```

## Configuration

### Sample Portfolio Data
The application comes with sample portfolio data in `src/components/Dashboard.tsx`. To customize:

1. Edit the `SAMPLE_HOLDINGS` array
2. Add your stock symbols, purchase prices, quantities, and sectors
3. Ensure stock symbols match NSE format (e.g., "RELIANCE" for Reliance Industries)

### Auto-refresh Settings
- Default refresh interval: 15 seconds
- Can be toggled on/off via the dashboard UI
- Manual refresh button available

### Caching Configuration
- Cache duration: 5 minutes
- Configurable in `src/lib/stockData.ts`
- Helps avoid API rate limits and improves performance

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy with default settings

### Other Platforms
The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- Render
- AWS Amplify

## Performance Considerations

### Caching Strategy
- **API Response Caching**: 5-minute cache for stock data
- **Rate Limiting**: Maximum 10 requests per minute per IP
- **Batch Processing**: Processes stocks in batches of 5 to avoid overwhelming APIs

### Optimization Techniques
- **React.memo**: Prevents unnecessary re-renders
- **useMemo**: Memoizes expensive calculations
- **useCallback**: Optimizes function references
- **Lazy Loading**: Components load only when needed

## Error Handling

The application includes comprehensive error handling:

1. **API Failures**: Graceful fallback when external APIs are unavailable
2. **Network Issues**: Retry mechanisms and timeout handling
3. **Invalid Data**: Validation and sanitization of incoming data
4. **Rate Limiting**: Automatic backoff when rate limits are hit

## Security Considerations

1. **API Keys**: No sensitive API keys exposed on client-side
2. **Rate Limiting**: Prevents abuse of external APIs
3. **Input Validation**: All inputs are validated and sanitized
4. **CORS**: Proper CORS configuration for API endpoints

## Future Enhancements

### Planned Features
- [ ] User authentication and portfolio management
- [ ] Historical price charts using Recharts
- [ ] Portfolio performance analytics
- [ ] Watchlist functionality
- [ ] Push notifications for price alerts
- [ ] Export functionality (PDF/Excel)
- [ ] Dark mode theme
- [ ] Advanced filtering and search

### Technical Improvements
- [ ] WebSocket integration for real-time updates
- [ ] Database integration for persistent storage
- [ ] Unit and integration tests
- [ ] Performance monitoring
- [ ] Error tracking and logging

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email your-email@example.com or create an issue in the repository.

## Acknowledgments

- Yahoo Finance for providing stock price data
- Google Finance for financial metrics
- TanStack for the excellent React Table library
- Vercel for the Next.js framework
- Tailwind CSS for the utility-first CSS framework