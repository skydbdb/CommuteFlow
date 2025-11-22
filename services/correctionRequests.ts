
import { mockApi, CorrectionFilter } from '../mocks/api';
import { CorrectionRequest, CorrectionStatus } from '../types';

export const fetchCorrectionRequests = async (filter?: CorrectionFilter): Promise<CorrectionRequest[]> => {
  return await mockApi.getCorrectionRequests(filter);
};

export const createCorrectionRequest = async (data: any) => {
    return await mockApi.createCorrectionRequest(data);
};

export const updateCorrectionStatus = async (id: string, status: CorrectionStatus) => {
    // Assuming '9' is the current logged-in manager ID (Lee Soon-shin from mock data)
    return await mockApi.updateCorrectionStatus(id, status, 9);
};
