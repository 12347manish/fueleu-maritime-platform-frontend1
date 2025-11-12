import { apiClient } from './ApiClient';
import { ComplianceBalance } from '../../../../src/core/domain/entities/Route';

export class ComplianceService {
  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await apiClient.get<ComplianceBalance>('/compliance/cb', {
      params: { shipId, year }
    });
    return response.data;
  }

  async getAdjustedComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await apiClient.get<ComplianceBalance>('/compliance/adjusted-cb', {
      params: { shipId, year }
    });
    return response.data;
  }
}