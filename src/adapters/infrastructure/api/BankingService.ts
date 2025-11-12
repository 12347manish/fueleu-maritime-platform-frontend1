import { apiClient } from './ApiClient';
import { BankingRecord } from '../../../../src/core/domain/entities/Route';

export class BankingService {
  async getBankingRecords(shipId: string, year: number): Promise<{
    records: BankingRecord[];
    totalBanked: number;
  }> {
    const response = await apiClient.get('/banking/records', {
      params: { shipId, year }
    });
    return response.data;
  }

  async bank(shipId: string, year: number, amount: number): Promise<any> {
    const response = await apiClient.post('/banking/bank', {
      shipId,
      year,
      amount
    });
    return response.data;
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<any> {
    const response = await apiClient.post('/banking/apply', {
      shipId,
      year,
      amount
    });
    return response.data;
  }
}