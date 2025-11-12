import { apiClient } from './ApiClient';
import { Pool } from '../../../../src/core/domain/entities/Route';

export class PoolService {
  async createPool(year: number, shipIds: string[]): Promise<Pool> {
    const response = await apiClient.post<Pool>('/pools', {
      year,
      shipIds
    });
    return response.data;
  }
}