
import { mockApi, DashboardFilter } from '../mocks/api';
import { DashboardData } from '../types';

export const fetchDashboardData = async (filter?: DashboardFilter): Promise<DashboardData> => {
  return await mockApi.getDashboardData(filter);
};
