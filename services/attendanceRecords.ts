
import { mockApi, AttendanceFilter } from '../mocks/api';
import { AttendanceRecord } from '../types';

export const fetchAttendanceRecords = async (filter?: AttendanceFilter): Promise<AttendanceRecord[]> => {
  return await mockApi.getAttendanceRecords(filter);
};

export const fetchEmployees = async () => {
    return await mockApi.getEmployees();
};

export const createAttendanceRecord = async (data: any) => {
    return await mockApi.createAttendanceRecord(data);
};

export const updateAttendanceRecord = async (id: string, data: any) => {
    return await mockApi.updateAttendanceRecord(id, data);
};

export const deleteAttendanceRecord = async (id: string) => {
    return await mockApi.deleteAttendanceRecord(id);
};
