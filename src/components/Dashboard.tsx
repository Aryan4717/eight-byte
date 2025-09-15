'use client';

import React, { useState, useEffect, useCallback } from 'react';
import PortfolioTable from './PortfolioTable';
import { PortfolioItem, calculatePortfolioData } from '@/lib/stockData';

// Sample portfolio data - using only well-known, valid NSE symbols
const SAMPLE_HOLDINGS = [
  // Financial Sector
  { symbol: 'HDFCBANK', purchasePrice: 1490, quantity: 50, sector: 'Financial' },
  { symbol: 'BAJFINANCE', purchasePrice: 6466, quantity: 15, sector: 'Financial' },
  { symbol: 'ICICIBANK', purchasePrice: 950, quantity: 40, sector: 'Financial' },
  { symbol: 'KOTAKBANK', purchasePrice: 1800, quantity: 25, sector: 'Financial' },
  { symbol: 'SBIN', purchasePrice: 500, quantity: 30, sector: 'Financial' },
  
  // Technology Sector
  { symbol: 'TCS', purchasePrice: 3500, quantity: 5, sector: 'Technology' },
  { symbol: 'INFY', purchasePrice: 1800, quantity: 15, sector: 'Technology' },
  { symbol: 'WIPRO', purchasePrice: 400, quantity: 50, sector: 'Technology' },
  { symbol: 'HCLTECH', purchasePrice: 1200, quantity: 25, sector: 'Technology' },
  { symbol: 'TECHM', purchasePrice: 1000, quantity: 20, sector: 'Technology' },
  
  // Consumer Sector
  { symbol: 'HINDUNILVR', purchasePrice: 2200, quantity: 8, sector: 'Consumer' },
  { symbol: 'ITC', purchasePrice: 400, quantity: 50, sector: 'Consumer' },
  { symbol: 'NESTLEIND', purchasePrice: 18000, quantity: 2, sector: 'Consumer' },
  { symbol: 'MARICO', purchasePrice: 500, quantity: 40, sector: 'Consumer' },
  { symbol: 'DABUR', purchasePrice: 550, quantity: 30, sector: 'Consumer' },
  
  // Energy Sector
  { symbol: 'RELIANCE', purchasePrice: 2500, quantity: 10, sector: 'Energy' },
  { symbol: 'ONGC', purchasePrice: 150, quantity: 100, sector: 'Energy' },
  { symbol: 'IOC', purchasePrice: 120, quantity: 80, sector: 'Energy' },
  
  // Power Sector
  { symbol: 'TATAPOWER', purchasePrice: 280, quantity: 100, sector: 'Power' },
  { symbol: 'NTPC', purchasePrice: 200, quantity: 150, sector: 'Power' },
  { symbol: 'POWERGRID', purchasePrice: 250, quantity: 80, sector: 'Power' },
  
  // Infrastructure Sector
  { symbol: 'LT', purchasePrice: 3200, quantity: 8, sector: 'Infrastructure' },
  { symbol: 'ADANIPORTS', purchasePrice: 800, quantity: 25, sector: 'Infrastructure' },
  { symbol: 'BHEL', purchasePrice: 80, quantity: 200, sector: 'Infrastructure' },
  
  // Telecom Sector
  { symbol: 'BHARTIARTL', purchasePrice: 800, quantity: 25, sector: 'Telecom' },
  { symbol: 'IDEA', purchasePrice: 12, quantity: 100, sector: 'Telecom' },
  
  // Pharma Sector
  { symbol: 'SUNPHARMA', purchasePrice: 1000, quantity: 20, sector: 'Pharma' },
  { symbol: 'DRREDDY', purchasePrice: 5500, quantity: 5, sector: 'Pharma' },
  { symbol: 'CIPLA', purchasePrice: 1200, quantity: 15, sector: 'Pharma' },
  
  // Auto Sector
  { symbol: 'MARUTI', purchasePrice: 9000, quantity: 3, sector: 'Auto' },
  { symbol: 'TATAMOTORS', purchasePrice: 600, quantity: 25, sector: 'Auto' },
  { symbol: 'BAJAJ-AUTO', purchasePrice: 4000, quantity: 5, sector: 'Auto' },
];

export default function Dashboard() {
  const [portfolioData, setPortfolioData] = useState<PortfolioItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchPortfolioData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const symbols = SAMPLE_HOLDINGS.map(holding => holding.symbol);
      const response = await fetch(`/api/portfolio?symbols=${symbols.join(',')}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch portfolio data');
      }

      const stockData = await response.json();
      const calculatedData = calculatePortfolioData(SAMPLE_HOLDINGS, stockData);
      
      setPortfolioData(calculatedData);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching portfolio data:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchPortfolioData();
  }, [fetchPortfolioData]);

  // Auto-refresh every 15 seconds
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchPortfolioData();
    }, 15000);

    return () => clearInterval(interval);
  }, [autoRefresh, fetchPortfolioData]);

  const totalInvestment = portfolioData.reduce((sum, item) => sum + item.investment, 0);
  const totalPresentValue = portfolioData.reduce((sum, item) => sum + item.presentValue, 0);
  const totalGainLoss = totalPresentValue - totalInvestment;
  const totalGainLossPercent = totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0;

  // Calculate sector-wise totals
  const sectorTotals = portfolioData.reduce((acc, item) => {
    if (!acc[item.sector]) {
      acc[item.sector] = {
        investment: 0,
        presentValue: 0,
        gainLoss: 0,
        count: 0
      };
    }
    acc[item.sector].investment += item.investment;
    acc[item.sector].presentValue += item.presentValue;
    acc[item.sector].gainLoss += item.gainLoss;
    acc[item.sector].count += 1;
    return acc;
  }, {} as Record<string, { investment: number; presentValue: number; gainLoss: number; count: number }>);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Portfolio Dashboard</h1>
          <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
            <span>
              Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Never'}
            </span>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              <span>Auto-refresh (15s)</span>
            </label>
            <button
              onClick={fetchPortfolioData}
              disabled={isLoading}
              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Refreshing...' : 'Refresh Now'}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Total Investment</h3>
            <p className="text-2xl font-bold text-gray-900">
              ₹{totalInvestment.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Present Value</h3>
            <p className="text-2xl font-bold text-gray-900">
              ₹{totalPresentValue.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Gain/Loss</h3>
            <p className={`text-2xl font-bold ${
              totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {totalGainLoss >= 0 ? '+' : ''}₹{totalGainLoss.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Gain/Loss %</h3>
            <p className={`text-2xl font-bold ${
              totalGainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {totalGainLossPercent >= 0 ? '+' : ''}{totalGainLossPercent.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Portfolio Table */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Portfolio Holdings</h2>
            <div className="text-sm text-gray-600">
              Total Holdings: {portfolioData.length} stocks across {Object.keys(sectorTotals).length} sectors
            </div>
          </div>
          <div className="p-6">
            <PortfolioTable data={portfolioData} isLoading={isLoading} />
          </div>
        </div>

        {/* Sector Summary */}
        <div className="mt-8 bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Sector Summary</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(sectorTotals).map(([sector, totals]) => (
                <div key={sector} className="border rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">{sector}</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Investment:</span>
                      <span>₹{totals.investment.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Present Value:</span>
                      <span>₹{totals.presentValue.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Gain/Loss:</span>
                      <span className={
                        totals.gainLoss >= 0 ? 'text-green-600' : 'text-red-600'
                      }>
                        {totals.gainLoss >= 0 ? '+' : ''}₹{totals.gainLoss.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stocks:</span>
                      <span>{totals.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
