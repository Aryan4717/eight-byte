'use client';

import React, { useMemo } from 'react';
// Note: TanStack React Table imports removed as we're using custom sector grouping
import { PortfolioItem } from '@/lib/stockData';

interface PortfolioTableProps {
  data: PortfolioItem[];
  isLoading?: boolean;
}


export default function PortfolioTable({ data, isLoading }: PortfolioTableProps) {
  const [expandedSectors, setExpandedSectors] = React.useState<Set<string>>(new Set());

  // Group data by sector
  const groupedData = useMemo(() => {
    const grouped = data.reduce((acc, item) => {
      if (!acc[item.sector]) {
        acc[item.sector] = [];
      }
      acc[item.sector].push(item);
      return acc;
    }, {} as Record<string, PortfolioItem[]>);

    // Sort sectors by total investment
    const sortedSectors = Object.keys(grouped).sort((a, b) => {
      const totalA = grouped[a].reduce((sum, item) => sum + item.investment, 0);
      const totalB = grouped[b].reduce((sum, item) => sum + item.investment, 0);
      return totalB - totalA;
    });

    return { grouped, sortedSectors };
  }, [data]);

  const toggleSector = (sector: string) => {
    setExpandedSectors(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sector)) {
        newSet.delete(sector);
      } else {
        newSet.add(sector);
      }
      return newSet;
    });
  };

  const expandAllSectors = () => {
    setExpandedSectors(new Set(groupedData.sortedSectors));
  };

  const collapseAllSectors = () => {
    setExpandedSectors(new Set());
  };

  // Note: Column definitions removed as we're using custom rendering for sector grouping

  // Note: Table functionality simplified for sector grouping
  // const table = useReactTable({...});

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      {/* Expand/Collapse Controls */}
      <div className="mb-4 flex justify-end space-x-2">
        <button
          onClick={expandAllSectors}
          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Expand All
        </button>
        <button
          onClick={collapseAllSectors}
          className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Collapse All
        </button>
      </div>

      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Sector / Particulars
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Purchase Price
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Quantity
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Investment
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Portfolio %
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              NSE/BSE Code
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              CMP
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Present Value
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Gain/Loss
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              P/E Ratio
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Latest Earnings
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {groupedData.sortedSectors.map(sector => {
            const sectorItems = groupedData.grouped[sector];
            const sectorTotal = sectorItems.reduce((sum, item) => sum + item.investment, 0);
            const sectorPresentValue = sectorItems.reduce((sum, item) => sum + item.presentValue, 0);
            const sectorGainLoss = sectorPresentValue - sectorTotal;
            const sectorPortfolioPercent = data.length > 0 ? 
              (sectorTotal / data.reduce((sum, item) => sum + item.investment, 0)) * 100 : 0;
            const isExpanded = expandedSectors.has(sector);

            return (
              <React.Fragment key={sector}>
                {/* Sector Header Row */}
                <tr className="bg-blue-50 border-b-2 border-blue-200">
                  <td className="px-6 py-4 font-bold text-blue-900">
                    <button
                      onClick={() => toggleSector(sector)}
                      className="flex items-center space-x-2 hover:text-blue-700"
                    >
                      <span className="text-lg">
                        {isExpanded ? '▼' : '▶'}
                      </span>
                      <span className="text-lg">
                        {sector} ({sectorItems.length} stocks)
                      </span>
                    </button>
                  </td>
                  <td className="px-6 py-4"></td>
                  <td className="px-6 py-4"></td>
                  <td className="px-6 py-4 font-bold text-blue-900">
                    ₹{sectorTotal.toLocaleString('en-IN')}
                  </td>
                  <td className="px-6 py-4 font-bold text-blue-900">
                    {sectorPortfolioPercent.toFixed(1)}%
                  </td>
                  <td className="px-6 py-4"></td>
                  <td className="px-6 py-4"></td>
                  <td className="px-6 py-4 font-bold text-blue-900">
                    ₹{sectorPresentValue.toLocaleString('en-IN')}
                  </td>
                  <td className={`px-6 py-4 font-bold ${
                    sectorGainLoss >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {sectorGainLoss >= 0 ? '+' : ''}₹{sectorGainLoss.toLocaleString('en-IN')}
                  </td>
                  <td className="px-6 py-4"></td>
                  <td className="px-6 py-4"></td>
                </tr>

                {/* Individual Stock Rows */}
                {isExpanded && sectorItems.map((item, index) => (
                  <tr key={`${sector}-${index}`} className="hover:bg-gray-50 bg-white">
                    <td className="px-6 py-4 pl-12 text-gray-900">
                      {item.particulars}
                    </td>
                    <td className="px-6 py-4 text-right">
                      ₹{item.purchasePrice.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      ₹{item.investment.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.portfolioPercent.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 font-mono text-sm text-gray-600">
                      {item.nseBseCode}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-blue-600">
                      ₹{item.cmp.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      ₹{item.presentValue.toLocaleString('en-IN')}
                    </td>
                    <td className={`px-6 py-4 text-right font-medium ${
                      item.gainLoss >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {item.gainLoss >= 0 ? '+' : ''}₹{item.gainLoss.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.peRatio > 0 ? item.peRatio.toFixed(2) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.latestEarnings}
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
