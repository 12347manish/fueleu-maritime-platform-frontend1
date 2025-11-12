import React, { useState, useEffect } from 'react';
import { RouteService } from '../../infrastructure/api/RouteService';
import { ComparisonResult } from '../../../core/domain/entities/Route';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const CompareTab: React.FC = () => {
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const routeService = new RouteService();
  const TARGET_INTENSITY = 89.3368;

  useEffect(() => {
    fetchComparison();
  }, []);

  const fetchComparison = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await routeService.getComparison();
      setComparison(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-4">Loading...</div>;
  if (error) return <div className="text-red-500 text-center py-4">Error: {error}</div>;
  if (!comparison) return <div className="text-center py-4">No comparison data available</div>;

  const chartData = [
    {
      name: comparison.baseline.routeId,
      ghgIntensity: comparison.baseline.ghgIntensity,
      target: TARGET_INTENSITY,
    },
    ...comparison.comparisons.map(c => ({
      name: c.routeId,
      ghgIntensity: c.ghgIntensity,
      target: TARGET_INTENSITY,
    }))
  ];

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Baseline Route</h2>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Route ID</p>
            <p className="text-lg font-medium">{comparison.baseline.routeId}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Vessel Type</p>
            <p className="text-lg font-medium">{comparison.baseline.vesselType}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">GHG Intensity</p>
            <p className="text-lg font-medium">{comparison.baseline.ghgIntensity} gCO₂e/MJ</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Compliant</p>
            <p className="text-lg font-medium">
              {comparison.baseline.compliant ? (
                <span className="text-green-600">✅ Yes</span>
              ) : (
                <span className="text-red-600">❌ No</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Route Comparisons</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Route ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vessel Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fuel Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  GHG Intensity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  % Difference
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Compliant
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {comparison.comparisons.map((comp) => (
                <tr key={comp.routeId}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {comp.routeId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {comp.vesselType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {comp.fuelType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {comp.ghgIntensity} gCO₂e/MJ
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className={comp.percentDifference > 0 ? 'text-red-600' : 'text-green-600'}>
                      {comp.percentDifference.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {comp.compliant ? (
                      <span className="text-green-600">✅</span>
                    ) : (
                      <span className="text-red-600">❌</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">GHG Intensity Comparison</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="ghgIntensity" fill="#3B82F6" />
            <Bar dataKey="target" fill="#10B981" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};