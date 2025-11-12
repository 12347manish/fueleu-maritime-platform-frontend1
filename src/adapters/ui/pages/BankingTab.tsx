import React, { useState, useEffect } from 'react';
import { ComplianceService } from '../../infrastructure/api/ComplianceService';
import { BankingService } from '../../infrastructure/api/BankingService';
import { ComplianceBalance, BankingRecord } from '../../../core/domain/entities/Route';

export const BankingTab: React.FC = () => {
  const [selectedShip, setSelectedShip] = useState('R001');
  const [selectedYear, setSelectedYear] = useState(2024);
  const [compliance, setCompliance] = useState<ComplianceBalance | null>(null);
  const [bankingRecords, setBankingRecords] = useState<BankingRecord[]>([]);
  const [totalBanked, setTotalBanked] = useState(0);
  const [bankAmount, setBankAmount] = useState('');
  const [applyAmount, setApplyAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const complianceService = new ComplianceService();
  const bankingService = new BankingService();

  useEffect(() => {
    fetchData();
  }, [selectedShip, selectedYear]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [complianceData, bankingData] = await Promise.all([
        complianceService.getComplianceBalance(selectedShip, selectedYear),
        bankingService.getBankingRecords(selectedShip, selectedYear)
      ]);
      setCompliance(complianceData);
      setBankingRecords(bankingData.records);
      setTotalBanked(bankingData.totalBanked);
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleBank = async () => {
    if (!bankAmount || parseFloat(bankAmount) <= 0) {
      setMessage('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await bankingService.bank(selectedShip, selectedYear, parseFloat(bankAmount));
      setMessage('Successfully banked surplus');
      setBankAmount('');
      await fetchData();
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!applyAmount || parseFloat(applyAmount) <= 0) {
      setMessage('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await bankingService.applyBanked(selectedShip, selectedYear, parseFloat(applyAmount));
      setMessage('Successfully applied banked amount');
      setApplyAmount('');
      await fetchData();
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const canBank = compliance && compliance.cbGCO2eq > 0;

  return (
    <div className="space-y-6">
      {/* Ship Selection */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Ship/Route ID</label>
            <select
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
              value={selectedShip}
              onChange={(e) => setSelectedShip(e.target.value)}
            >
              <option value="R001">R001</option>
              <option value="R002">R002</option>
              <option value="R003">R003</option>
              <option value="R004">R004</option>
              <option value="R005">R005</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Year</label>
            <select
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            >
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
        </div>
      </div>

      {/* Compliance Balance KPIs */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Compliance Balance</h2>
        {compliance && (
          <div className="grid grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-500">CB Before</p>
              <p className={`text-2xl font-bold ${compliance.cbGCO2eq >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {compliance.cbGCO2eq.toFixed(2)} gCO₂eq
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-500">Total Banked</p>
              <p className="text-2xl font-bold text-blue-600">
                {totalBanked.toFixed(2)} gCO₂eq
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-500">Adjusted CB</p>
              <p className={`text-2xl font-bold ${(compliance.adjustedCbGCO2eq ?? compliance.cbGCO2eq) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {(compliance.adjustedCbGCO2eq ?? compliance.cbGCO2eq).toFixed(2)} gCO₂eq
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Banking Actions */}
      <div className="grid grid-cols-2 gap-6">
        {/* Bank Surplus */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Bank Surplus</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount to Bank</label>
              <input
                type="number"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={bankAmount}
                onChange={(e) => setBankAmount(e.target.value)}
                disabled={!canBank}
                placeholder="Enter amount"
              />
            </div>
            <button
              onClick={handleBank}
              disabled={!canBank || loading}
              className={`w-full py-2 px-4 rounded-md text-white font-medium
                ${canBank && !loading
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-gray-400 cursor-not-allowed'
                }`}
            >
              Bank Surplus
            </button>
            {!canBank && (
              <p className="text-sm text-red-500">Cannot bank negative or zero compliance balance</p>
            )}
          </div>
        </div>

        {/* Apply Banked */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Apply Banked Amount</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount to Apply</label>
              <input
                type="number"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={applyAmount}
                onChange={(e) => setApplyAmount(e.target.value)}
                disabled={totalBanked <= 0}
                placeholder="Enter amount"
              />
            </div>
            <button
              onClick={handleApply}
              disabled={totalBanked <= 0 || loading}
              className={`w-full py-2 px-4 rounded-md text-white font-medium
                ${totalBanked > 0 && !loading
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-gray-400 cursor-not-allowed'
                }`}
            >
              Apply Banked
            </button>
            {totalBanked <= 0 && (
              <p className="text-sm text-red-500">No banked amount available</p>
            )}
          </div>
        </div>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-md ${message.startsWith('Error') ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`}>
          {message}
        </div>
      )}

      {/* Banking Records */}
      {bankingRecords.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Banking History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ship ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount Banked
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Remaining
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bankingRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.shipId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.amountGCO2eq.toFixed(2)} gCO₂eq
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.remainingGCO2eq.toFixed(2)} gCO₂eq
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};