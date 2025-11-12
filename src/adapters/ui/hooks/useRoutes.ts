import { useState, useEffect } from 'react';
import { Route } from '../../../core/domain/entities/Route';
import { RouteService } from '../../infrastructure/api/RouteService';

export const useRoutes = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const routeService = new RouteService();

  const fetchRoutes = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await routeService.getAllRoutes();
      setRoutes(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const setBaseline = async (routeId: string) => {
    setLoading(true);
    setError(null);
    try {
      await routeService.setBaseline(routeId);
      await fetchRoutes(); // Refresh routes
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  return { routes, loading, error, setBaseline, refetch: fetchRoutes };
};