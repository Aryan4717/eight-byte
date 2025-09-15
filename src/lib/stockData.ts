import axios from 'axios';
import * as cheerio from 'cheerio';
import NodeCache from 'node-cache';

// Cache for 5 minutes to avoid rate limits
const cache = new NodeCache({ stdTTL: 300 });

export interface StockData {
  symbol: string;
  name: string;
  currentPrice: number;
  peRatio: number;
  latestEarnings: string;
  sector: string;
  error?: string;
}

export interface PortfolioItem {
  particulars: string;
  purchasePrice: number;
  quantity: number;
  investment: number;
  portfolioPercent: number;
  nseBseCode: string;
  cmp: number;
  presentValue: number;
  gainLoss: number;
  peRatio: number;
  latestEarnings: string;
  sector: string;
}

// Rate limiting: max 10 requests per minute
// const rateLimitMap = new Map<string, number[]>();
// const RATE_LIMIT = 10;
// const RATE_WINDOW = 60000; // 1 minute

// Note: Rate limiting function available for future use
// function checkRateLimit(ip: string): boolean {
//   const now = Date.now();
//   const requests = rateLimitMap.get(ip) || [];
//   const validRequests = requests.filter(time => now - time < RATE_WINDOW);
//   if (validRequests.length >= RATE_LIMIT) {
//     return false;
//   }
//   validRequests.push(now);
//   rateLimitMap.set(ip, validRequests);
//   return true;
// }

async function fetchYahooFinanceData(symbol: string): Promise<Partial<StockData>> {
  try {
    const cacheKey = `yahoo_${symbol}`;
    const cached = cache.get<Partial<StockData>>(cacheKey);
    if (cached) {
      return cached;
    }

    // Use Yahoo Finance API (unofficial but stable)
    const response = await axios.get(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.NS`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'application/json',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        timeout: 15000,
        maxRedirects: 5
      }
    );

    const data = response.data;
    if (!data.chart?.result?.[0]) {
      throw new Error('Invalid response format from Yahoo Finance');
    }

    const result = data.chart.result[0];
    const meta = result.meta;
    
    if (!meta) {
      throw new Error('No metadata available from Yahoo Finance');
    }

    const stockData: Partial<StockData> = {
      symbol,
      currentPrice: meta.regularMarketPrice || meta.previousClose || 0,
      name: meta.longName || meta.shortName || symbol
    };

    // Only cache if we have valid data
    if (stockData.currentPrice && stockData.currentPrice > 0) {
      cache.set(cacheKey, stockData);
    }
    
    return stockData;
  } catch (error) {
    console.error(`Error fetching Yahoo Finance data for ${symbol}:`, error);
    
    // Return cached data if available, even if expired
    const cacheKey = `yahoo_${symbol}`;
    const staleCache = cache.get<Partial<StockData>>(cacheKey);
    if (staleCache) {
      console.log(`Using stale cache for ${symbol}`);
      return staleCache;
    }
    
    return { 
      symbol, 
      name: symbol,
      currentPrice: 0,
      error: 'Failed to fetch price data' 
    };
  }
}

async function fetchGoogleFinanceData(symbol: string): Promise<Partial<StockData>> {
  try {
    const cacheKey = `google_${symbol}`;
    const cached = cache.get<Partial<StockData>>(cacheKey);
    if (cached) {
      return cached;
    }

    const response = await axios.get(
      `https://www.google.com/finance/quote/${symbol}:NSE`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        timeout: 15000,
        maxRedirects: 5
      }
    );

    const $ = cheerio.load(response.data);
    
    // Extract P/E ratio with multiple selectors
    let peRatio = 0;
    const peSelectors = [
      '[data-field="pe"]',
      '.P6K39c',
      '[jsname="r4nke"]',
      '.gyFHrc'
    ];
    
    for (const selector of peSelectors) {
      const peText = $(selector).text();
      if (peText) {
        const parsed = parseFloat(peText.replace(/[^\d.-]/g, ''));
        if (!isNaN(parsed) && parsed > 0) {
          peRatio = parsed;
          break;
        }
      }
    }

    // Extract latest earnings with fallback
    let earningsText = 'N/A';
    const earningsSelectors = [
      '[data-field="earnings"]',
      '.Jv2A0d',
      '[jsname="V7Y4fe"]'
    ];
    
    for (const selector of earningsSelectors) {
      const earnings = $(selector).text();
      if (earnings && earnings.trim() !== '') {
        earningsText = earnings.trim();
        break;
      }
    }

    // Extract sector with fallback
    let sectorText = 'Unknown';
    const sectorSelectors = [
      '[data-field="sector"]',
      '.YhemCb',
      '[jsname="V7Y4fe"]'
    ];
    
    for (const selector of sectorSelectors) {
      const sector = $(selector).text();
      if (sector && sector.trim() !== '') {
        sectorText = sector.trim();
        break;
      }
    }

    const stockData: Partial<StockData> = {
      symbol,
      peRatio,
      latestEarnings: earningsText,
      sector: sectorText
    };

    // Cache the data
    cache.set(cacheKey, stockData);
    return stockData;
  } catch (error) {
    console.error(`Error fetching Google Finance data for ${symbol}:`, error);
    
    // Return cached data if available, even if expired
    const cacheKey = `google_${symbol}`;
    const staleCache = cache.get<Partial<StockData>>(cacheKey);
    if (staleCache) {
      console.log(`Using stale Google Finance cache for ${symbol}`);
      return staleCache;
    }
    
    return { 
      symbol, 
      peRatio: 0,
      latestEarnings: 'N/A',
      sector: 'Unknown',
      error: 'Failed to fetch financial data' 
    };
  }
}

export async function getStockData(symbols: string[]): Promise<StockData[]> {
  const results: StockData[] = [];

  // Process symbols in batches to avoid overwhelming APIs
  const batchSize = 5;
  for (let i = 0; i < symbols.length; i += batchSize) {
    const batch = symbols.slice(i, i + batchSize);
    
    const batchPromises = batch.map(async (symbol) => {
      try {
        // Fetch data from both sources in parallel
        const [yahooData, googleData] = await Promise.all([
          fetchYahooFinanceData(symbol),
          fetchGoogleFinanceData(symbol)
        ]);

        // Merge the data
        const stockData: StockData = {
          symbol,
          name: yahooData.name || symbol,
          currentPrice: yahooData.currentPrice || 0,
          peRatio: googleData.peRatio || 0,
          latestEarnings: googleData.latestEarnings || 'N/A',
          sector: googleData.sector || 'Unknown',
          error: yahooData.error || googleData.error
        };

        return stockData;
      } catch (error) {
        console.error(`Error processing ${symbol}:`, error);
        return {
          symbol,
          name: symbol,
          currentPrice: 0,
          peRatio: 0,
          latestEarnings: 'N/A',
          sector: 'Unknown',
          error: 'Failed to fetch data'
        };
      }
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    // Add delay between batches to respect rate limits
    if (i + batchSize < symbols.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return results;
}

export function calculatePortfolioData(
  holdings: Array<{
    symbol: string;
    purchasePrice: number;
    quantity: number;
    sector: string;
  }>,
  stockData: StockData[]
): PortfolioItem[] {
  const totalInvestment = holdings.reduce(
    (sum, holding) => sum + (holding.purchasePrice * holding.quantity),
    0
  );

  return holdings.map(holding => {
    const stock = stockData.find(s => s.symbol === holding.symbol);
    const investment = holding.purchasePrice * holding.quantity;
    const presentValue = (stock?.currentPrice || 0) * holding.quantity;
    const gainLoss = presentValue - investment;
    const portfolioPercent = totalInvestment > 0 ? (investment / totalInvestment) * 100 : 0;

    return {
      particulars: stock?.name || holding.symbol,
      purchasePrice: holding.purchasePrice,
      quantity: holding.quantity,
      investment,
      portfolioPercent,
      nseBseCode: holding.symbol,
      cmp: stock?.currentPrice || 0,
      presentValue,
      gainLoss,
      peRatio: stock?.peRatio || 0,
      latestEarnings: stock?.latestEarnings || 'N/A',
      sector: stock?.sector || holding.sector
    };
  });
}
