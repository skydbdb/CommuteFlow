
import { mockApi, WorkStatusFilter } from '../mocks/api';
import { WorkStatusRecord } from '../types';

export const fetchWorkStatus = async (filter?: WorkStatusFilter): Promise<WorkStatusRecord[]> => {
  return await mockApi.getWorkStatus(filter);
};
