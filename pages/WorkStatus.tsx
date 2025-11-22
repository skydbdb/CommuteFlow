
import React, { useEffect, useState, useCallback } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { WorkStatusRecord, Department } from '../types';
import { fetchWorkStatus } from '../services/workStatus';
import { useAppContext } from '../context/AppContext';

const WorkStatus: React.FC = () => {
  const [statusRecords, setStatusRecords] = useState<WorkStatusRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Use Global State
  const { statusFilters, setStatusFilters } = useAppContext();
  const { name: searchName, dept: searchDept, start: startDate, end: endDate } = statusFilters;

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchWorkStatus({
        name: searchName,
        department: searchDept,
        startDate: startDate,
        endDate: endDate
      });
      setStatusRecords(data);
    } catch (error) {
      console.error("Failed to fetch work status", error);
    } finally {
      setLoading(false);
    }
  }, [searchName, searchDept, startDate, endDate]);

  // Initial load
  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleFilterChange = (field: keyof typeof statusFilters, value: string) => {
      setStatusFilters({
          ...statusFilters,
          [field]: value
      });
  };

  const handleSearch = () => {
    loadStatus();
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black tracking-[-0.033em] md:text-4xl">근무 현황 조회</h1>
      </div>

      <div className="rounded-xl border border-border-light bg-surface-light p-6 shadow-sm dark:border-border-dark dark:bg-surface-dark">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1" htmlFor="employee-name">직원명</label>
            <input
              className="w-full rounded-md border-border-light bg-background-light px-3 py-2 text-sm placeholder-text-light-secondary/70 focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:placeholder-text-dark-secondary/70 dark:text-white"
              id="employee-name"
              placeholder="직원명 검색"
              type="text"
              value={searchName}
              onChange={(e) => handleFilterChange('name', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1" htmlFor="department">부서</label>
            <select 
                className="w-full rounded-md border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white" 
                id="department"
                value={searchDept}
                onChange={(e) => handleFilterChange('dept', e.target.value)}
            >
              <option value="">전체 부서</option>
              {Object.values(Department).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1" htmlFor="date-range">조회 기간</label>
            <div className="grid grid-cols-2 gap-2">
              <input 
                className="block w-full rounded-md border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white" 
                id="start-date" 
                type="date" 
                value={startDate}
                onChange={(e) => handleFilterChange('start', e.target.value)}
              />
              <input 
                className="block w-full rounded-md border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white" 
                id="end-date" 
                type="date" 
                value={endDate}
                onChange={(e) => handleFilterChange('end', e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button 
            onClick={handleSearch}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-white hover:bg-primary/90 shadow-sm transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">search</span>
            <span>조회</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border-light bg-surface-light shadow-sm dark:border-border-dark dark:bg-surface-dark custom-scrollbar">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 dark:bg-gray-800/50 text-text-light-secondary dark:text-dark-secondary">
            <tr>
              <th className="px-6 py-3 font-semibold" scope="col">날짜</th>
              <th className="px-6 py-3 font-semibold" scope="col">직원명</th>
              <th className="px-6 py-3 font-semibold" scope="col">부서</th>
              <th className="px-6 py-3 font-semibold" scope="col">근무 상태</th>
              <th className="px-6 py-3 font-semibold text-right" scope="col">총 근무 시간</th>
              <th className="px-6 py-3 font-semibold text-right" scope="col">연장 근무</th>
              <th className="px-6 py-3 font-semibold text-right" scope="col">휴가 사용</th>
              <th className="px-6 py-3 font-semibold text-right" scope="col">지각/결근</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light dark:divide-border-dark">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-text-light-secondary dark:text-dark-secondary">
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                    <span>데이터를 불러오는 중...</span>
                  </div>
                </td>
              </tr>
            ) : statusRecords.length === 0 ? (
               <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-text-light-secondary dark:text-dark-secondary">
                  데이터가 없습니다.
                </td>
              </tr>
            ) : (
              statusRecords.map((record, index) => (
                <tr key={`${record.id}-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4 text-text-light-secondary dark:text-dark-secondary">{record.date}</td>
                  <td className="px-6 py-4 font-medium">{record.employee.name}</td>
                  <td className="px-6 py-4 text-text-light-secondary dark:text-dark-secondary">{record.employee.department}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={record.status} />
                  </td>
                  <td className="px-6 py-4 text-right font-mono">{record.totalWorkHours}</td>
                  <td className="px-6 py-4 text-right font-mono">{record.overtime}</td>
                  <td className="px-6 py-4 text-right font-mono">{record.vacationUsed}</td>
                  <td className="px-6 py-4 text-right font-mono">{record.lateAbsentCount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default WorkStatus;
