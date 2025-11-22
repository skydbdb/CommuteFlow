
import React, { useEffect, useState, useCallback } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { CorrectionRequest, CorrectionStatus } from '../types';
import { fetchCorrectionRequests, updateCorrectionStatus } from '../services/correctionRequests';
import { useAppContext } from '../context/AppContext';

const CorrectionRequests: React.FC = () => {
  const [requests, setRequests] = useState<CorrectionRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Use Global State
  const { requestFilters, setRequestFilters } = useAppContext();
  const { date: requestDate, name: requesterName, status: statusFilter } = requestFilters;

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCorrectionRequests({
        date: requestDate,
        name: requesterName,
        status: statusFilter
      });
      setRequests(data);
    } catch (error) {
      console.error("Failed to fetch correction requests", error);
    } finally {
      setLoading(false);
    }
  }, [requestDate, requesterName, statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleFilterChange = (field: keyof typeof requestFilters, value: string) => {
      setRequestFilters({
          ...requestFilters,
          [field]: value
      });
  };

  const handleSearch = () => {
      loadRequests();
  };

  const handleReset = () => {
      setRequestFilters({
          date: '',
          name: '',
          status: ''
      });
      // The useEffect will trigger reload when filters update
  };

  const handleStatusChange = async (id: string, status: CorrectionStatus) => {
      if(!window.confirm(`정말로 ${status === CorrectionStatus.Approved ? '승인' : '반려'}하시겠습니까?`)) return;
      
      try {
          await updateCorrectionStatus(id, status);
          loadRequests(); // Refresh list
      } catch(e) {
          alert("처리 중 오류가 발생했습니다.");
      }
  };

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-black tracking-[-0.033em] md:text-4xl">출퇴근 정정 요청 관리</h1>
      </div>

      <div className="rounded-xl border border-border-light bg-surface-light p-6 shadow-sm dark:border-border-dark dark:bg-surface-dark">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:w-auto lg:flex-1 lg:grid-cols-3">
            <div className="relative">
              <label className="absolute -top-2 left-2 inline-block bg-surface-light px-1 text-xs font-medium text-text-light-secondary dark:bg-surface-dark dark:text-dark-secondary" htmlFor="request-date">요청일</label>
              <input 
                className="block w-full rounded-lg border border-border-light bg-transparent px-3 py-2.5 text-sm placeholder:text-text-light-secondary/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-border-dark dark:placeholder:text-dark-secondary/50 dark:text-white" 
                id="request-date" 
                type="date"
                value={requestDate}
                onChange={(e) => handleFilterChange('date', e.target.value)}
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-2 inline-block bg-surface-light px-1 text-xs font-medium text-text-light-secondary dark:bg-surface-dark dark:text-dark-secondary" htmlFor="requester-name">요청자</label>
              <input 
                className="block w-full rounded-lg border border-border-light bg-transparent px-3 py-2.5 text-sm placeholder:text-text-light-secondary/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-border-dark dark:placeholder:text-dark-secondary/50 dark:text-white" 
                id="requester-name" 
                placeholder="이름으로 검색" 
                type="text" 
                value={requesterName}
                onChange={(e) => handleFilterChange('name', e.target.value)}
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-2 inline-block bg-surface-light px-1 text-xs font-medium text-text-light-secondary dark:bg-surface-dark dark:text-dark-secondary" htmlFor="status-filter">처리 상태</label>
              <select 
                className="block w-full rounded-lg border border-border-light bg-transparent px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-border-dark dark:text-white" 
                id="status-filter"
                value={statusFilter}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="">전체</option>
                <option value={CorrectionStatus.Pending}>승인대기</option>
                <option value={CorrectionStatus.Approved}>승인</option>
                <option value={CorrectionStatus.Rejected}>반려</option>
              </select>
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            <button 
                onClick={handleSearch}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white hover:bg-primary/90 lg:w-auto transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">search</span>
              <span>검색</span>
            </button>
            <button 
                onClick={handleReset}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border-light bg-background-light px-4 text-sm font-medium text-text-light-secondary hover:bg-border-light/80 dark:border-border-dark dark:bg-background-dark dark:text-dark-secondary dark:hover:bg-border-dark/80 lg:w-auto transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span>초기화</span>
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border-light bg-surface-light shadow-sm dark:border-border-dark dark:bg-surface-dark custom-scrollbar">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 dark:bg-gray-800/50 text-text-light-secondary dark:text-dark-secondary">
            <tr>
              <th className="px-6 py-3 font-medium">요청일</th>
              <th className="px-6 py-3 font-medium">요청자</th>
              <th className="px-6 py-3 font-medium">원본 기록</th>
              <th className="px-6 py-3 font-medium">정정 내용</th>
              <th className="px-6 py-3 font-medium">처리 상태</th>
              <th className="px-6 py-3 font-medium">담당자</th>
              <th className="px-6 py-3 font-medium text-center">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light dark:divide-border-dark">
            {loading ? (
               <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-text-light-secondary dark:text-dark-secondary">
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                    <span>데이터를 불러오는 중...</span>
                  </div>
                </td>
              </tr>
            ) : requests.length === 0 ? (
               <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-text-light-secondary dark:text-dark-secondary">
                  데이터가 없습니다.
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4">{request.requestDate}</td>
                  <td className="px-6 py-4 font-medium">{request.employee.name}</td>
                  <td className="px-6 py-4 text-text-light-secondary dark:text-dark-secondary text-xs">{request.originalRecord}</td>
                  <td className="px-6 py-4 text-xs font-medium">{request.correctionDetail}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={request.status} type="correction" />
                  </td>
                  <td className="px-6 py-4">{request.manager || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    {request.status === CorrectionStatus.Pending ? (
                      <div className="flex justify-center gap-2">
                        <button 
                            onClick={() => handleStatusChange(request.id, CorrectionStatus.Approved)}
                            className="rounded-md bg-success px-3 py-1 text-xs font-medium text-white hover:bg-success/90 shadow-sm transition-colors"
                        >
                            승인
                        </button>
                        <button 
                            onClick={() => handleStatusChange(request.id, CorrectionStatus.Rejected)}
                            className="rounded-md bg-danger px-3 py-1 text-xs font-medium text-white hover:bg-danger/90 shadow-sm transition-colors"
                        >
                            반려
                        </button>
                      </div>
                    ) : (
                      <button className="rounded-md bg-text-light-secondary/20 px-3 py-1 text-xs font-medium text-text-light-secondary dark:bg-text-dark-secondary/20 dark:text-dark-secondary cursor-default">
                        처리완료
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <nav className="flex flex-col items-center justify-between gap-4 sm:flex-row border-t border-border-light dark:border-border-dark pt-4">
        <p className="text-sm text-text-light-secondary dark:text-dark-secondary">총 {requests.length}개 항목</p>
        <div className="flex items-center gap-2">
          <button className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-light text-text-light-secondary hover:bg-background-light disabled:opacity-50 dark:border-border-dark dark:text-dark-secondary dark:hover:bg-background-dark transition-colors">
            <span className="material-symbols-outlined text-base">first_page</span>
          </button>
          <button className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-light text-text-light-secondary hover:bg-background-light disabled:opacity-50 dark:border-border-dark dark:text-dark-secondary dark:hover:bg-background-dark transition-colors">
            <span className="material-symbols-outlined text-base">chevron_left</span>
          </button>
          <button className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-primary bg-primary text-sm font-bold text-white shadow-sm">1</button>
          <button className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-light text-text-light-secondary hover:bg-background-light disabled:opacity-50 dark:border-border-dark dark:text-dark-secondary dark:hover:bg-background-dark transition-colors">
            <span className="material-symbols-outlined text-base">chevron_right</span>
          </button>
          <button className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-light text-text-light-secondary hover:bg-background-light disabled:opacity-50 dark:border-border-dark dark:text-dark-secondary dark:hover:bg-background-dark transition-colors">
            <span className="material-symbols-outlined text-base">last_page</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default CorrectionRequests;
