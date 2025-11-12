import { apiClient } from './ApiClient';
import { Route, ComparisonResult } from '../../../../src/core/domain/entities/Route';

export class RouteService {
  async getAllRoutes(): Promise<Route[]> {
    const response = await apiClient.get<Route[]>('/routes');
    return response.data;
  }

  async setBaseline(routeId: string): Promise<void> {
    await apiClient.post(`/routes/${routeId}/baseline`);
  }

  async getComparison(): Promise<ComparisonResult> {
    const response = await apiClient.get<ComparisonResult>('/routes/comparison');
    return response.data;
  }
}