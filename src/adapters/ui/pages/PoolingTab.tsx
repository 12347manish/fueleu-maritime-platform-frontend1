import React, { useState, useEffect } from 'react';
import { ComplianceService } from '../../infrastructure/api/ComplianceService';
import { PoolService } from '../../infrastructure/api/PoolService';
import { ComplianceBalance } from '../../../core/domain/entities/Route';

interface PoolMemberData {
  shipId: string;
  cb: number;
  selected: boolean;
}

export const PoolingTab: React.FC = () => {
  const [year, setYear] = useState(2024);
  const [members, setMembers] = useState<PoolMemberData[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const complianceService = new ComplianceService();
  const poolService = new PoolService();

  const ships = ['R001', 'R002', 'R003', 'R004', 'R005'];

  useEffect(() => {
    fetchComplianceData();
  }, [year]);

  const fetchComplianceData = async () => {
    setLoading(true);
    try {
      const memberData: PoolMemberData[] = [];
      for (const shipId of ships) {
        try {
          const compliance = await complianceService.getAdjustedComplianceBalance(shipId, year);
          memberData.push({
            shipId,
            cb: compliance.adjustedCbGCO2eq ?? compliance.cbGCO2eq,
            selected: false
          });
        } catch (error) {
          memberData.push({
            shipId,
            cb: 0,
            selected: false
          });
        }
      }
      setMembers(memberData);
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const toggleMember = (shipId: string) => {
    setMembers(prev => prev.map(m => 
      m.shipId === shipId ? { ...m, selected: !m.selected } : m
    ));
  };

  const selectedMembers = members.filter(m => m.selected);
  const poolTotal = selectedMembers.reduce((sum, m) => sum + m.cb, 0);
  const isValidPool = poolTotal >= 0 && selectedMembers.length >= 2;

  const createPool = async () => {
    if (!isValidPool) {
      setMessage('Invalid pool configuration');
      return;
    }

    setLoading(true);
    try {
      const shipIds = selectedMembers.map(m => m.shipId);
      const pool = await poolService.createPool(year, shipIds);
      setMessage('Pool created successfully!');
      await fetchComplianceData(); // Refresh data
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Year Selection */}
      <div className="bg-white shadow rounded-lg p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
        <select
          className="block w-full max-w-xs border-gray-300 rounded-md shadow-sm"
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value))}
        >
          <option value="2024">2024</option>
          <option value="2025">2025</option>
        </select>
      </div>

      {/* Pool Summary */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Pool Summary</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">Selected Members</p>
            <p className="text-2xl font-bold">{selectedMembers.length}</p>
          </div>
          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">Pool Total CB</p>
            <p className={`text-2xl font-bold ${poolTotal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {poolTotal.toFixed(2)} gCO₂eq
            </p>
          </div>
          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">Status</p>
            <p className={`text-lg font-bold ${isValidPool ? 'text-green-600' : 'text-red-600'}`}>
              {isValidPool ? '✅ Valid' : '❌ Invalid'}
            </p>
          </div>
        </div>
      </div>

      {/* Members Selection */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Select Pool Members</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Select
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ship ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current CB
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {members.map((member) => (
                <tr key={member.shipId} className={member.selected ? 'bg-blue-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={member.selected}
                      onChange={() => toggleMember(member.shipId)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {member.shipId}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm ${member.cb >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {member.cb.toFixed(2)} gCO₂eq
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {member.cb >= 0 ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Surplus
                      </span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                        Deficit
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Pool Button */}
      <div className="flex justify-end">
        <button
          onClick={createPool}
          disabled={!isValidPool || loading}
          className={`py-2 px-6 rounded-md text-white font-medium
            ${isValidPool && !loading
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-gray-400 cursor-not-allowed'
            }`}
        >
          Create Pool
        </button>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-md ${message.startsWith('Error') ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`}>
          {message}
        </div>
      )}

      {/* Pool Rules */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Pool Rules</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Sum of all members' CB must be ≥ 0</li>
          <li>• Deficit ships cannot exit worse than entry</li>
          <li>• Surplus ships cannot exit with negative CB</li>
          <li>• Minimum 2 members required</li>
        </ul>
      </div>
    </div>
  );
};