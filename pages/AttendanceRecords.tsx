
import React, { useEffect, useState, useCallback } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { AttendanceRecord, AttendanceStatus, Department } from '../types';
import { fetchAttendanceRecords, createAttendanceRecord, updateAttendanceRecord, deleteAttendanceRecord, fetchEmployees } from '../services/attendanceRecords';
import { useAppContext } from '../context/AppContext';

interface EmployeeOption {
    id: number;
    name: string;
    department: string;
}

const AttendanceRecords: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Use Global State
  const { recordFilters, setRecordFilters } = useAppContext();
  const { name: searchName, date: searchDate, dept: searchDept, status: searchStatus } = recordFilters;

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form Data
  const [formData, setFormData] = useState({
      employeeId: '',
      date: '',
      startTime: '',
      endTime: '',
      status: AttendanceStatus.Normal as string
  });

  // Load Data
  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const [recordData, employeeData] = await Promise.all([
          fetchAttendanceRecords({
            name: searchName,
            date: searchDate,
            department: searchDept,
            status: searchStatus
          }),
          fetchEmployees()
      ]);
      setRecords(recordData);
      setEmployees(employeeData);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  }, [searchName, searchDate, searchDept, searchStatus]);

  // Reload when filters change
  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleFilterChange = (field: keyof typeof recordFilters, value: string) => {
      setRecordFilters({
          ...recordFilters,
          [field]: value
      });
  };

  // -- Handlers --

  const handleAddClick = () => {
      setModalMode('create');
      setEditingId(null);
      setFormData({
          employeeId: employees.length > 0 ? employees[0].id.toString() : '',
          date: searchDate || new Date().toISOString().split('T')[0],
          startTime: '09:00',
          endTime: '18:00',
          status: AttendanceStatus.Normal
      });
      setIsModalOpen(true);
  };

  const handleEditClick = (record: AttendanceRecord) => {
      setModalMode('edit');
      setEditingId(record.id);
      setFormData({
          employeeId: record.employee.id, // Note: Mock API expects employee ID
          date: record.date,
          startTime: record.startTime !== '-' ? record.startTime : '',
          endTime: record.endTime !== '-' ? record.endTime : '',
          status: record.status
      });
      setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
      if(window.confirm("정말 삭제하시겠습니까?")) {
          try {
              await deleteAttendanceRecord(id);
              alert("삭제되었습니다.");
              loadRecords();
          } catch(e) {
              alert("삭제 실패");
          }
      }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          if (modalMode === 'create') {
              await createAttendanceRecord(formData);
              alert("기록이 추가되었습니다.");
          } else {
              if (editingId) {
                  await updateAttendanceRecord(editingId, formData);
                  alert("수정되었습니다.");
              }
          }
          setIsModalOpen(false);
          loadRecords();
      } catch (e) {
          console.error(e);
          alert("처리 중 오류가 발생했습니다.");
      }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black tracking-[-0.033em] md:text-4xl">출퇴근 기록 관리</h1>
        <button 
            onClick={handleAddClick}
            className="flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 text-sm font-bold text-white hover:bg-primary/90 transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined">add</span>
          <span>신규 등록</span>
        </button>
      </div>

      <div className="rounded-xl border border-border-light bg-surface-light shadow-sm dark:border-border-dark dark:bg-surface-dark">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 border-b border-border-light p-4 dark:border-border-dark">
          <div className="relative w-full md:w-auto md:flex-1 lg:max-w-xs">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-light-secondary dark:text-dark-secondary">search</span>
            <input
              className="w-full rounded-lg border-border-light bg-background-light py-2 pl-10 pr-4 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:focus:border-primary dark:text-white"
              placeholder="직원명 검색"
              type="text"
              value={searchName}
              onChange={(e) => handleFilterChange('name', e.target.value)}
            />
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
            <input
              className="w-full rounded-lg border-border-light bg-background-light py-2 pl-4 pr-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:focus:border-primary dark:text-white sm:w-auto"
              type="date"
              value={searchDate}
              onChange={(e) => handleFilterChange('date', e.target.value)}
            />
            <select 
                className="w-full rounded-lg border-border-light bg-background-light py-2 pl-4 pr-10 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:focus:border-primary dark:text-white sm:w-auto"
                value={searchDept}
                onChange={(e) => handleFilterChange('dept', e.target.value)}
            >
              <option value="">전체 부서</option>
              {Object.values(Department).map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            <select 
                className="w-full rounded-lg border-border-light bg-background-light py-2 pl-4 pr-10 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:focus:border-primary dark:text-white sm:w-auto"
                value={searchStatus}
                onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">모든 상태</option>
              <option value={AttendanceStatus.Normal}>정상</option>
              <option value={AttendanceStatus.Late}>지각</option>
              <option value={AttendanceStatus.EarlyLeave}>조퇴</option>
              <option value={AttendanceStatus.Absent}>결근</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="border-b border-border-light text-text-light-secondary dark:border-border-dark dark:text-dark-secondary bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-4 font-medium">날짜</th>
                <th className="px-6 py-4 font-medium">직원명</th>
                <th className="px-6 py-4 font-medium">부서</th>
                <th className="px-6 py-4 font-medium">출근 시각</th>
                <th className="px-6 py-4 font-medium">퇴근 시각</th>
                <th className="px-6 py-4 font-medium">근무 시간</th>
                <th className="px-6 py-4 font-medium">상태</th>
                <th className="px-6 py-4 font-medium text-right">관리</th>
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
              ) : records.length === 0 ? (
                 <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-text-light-secondary dark:text-dark-secondary">
                    데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4">{record.date}</td>
                    <td className="px-6 py-4 font-semibold">{record.employee.name}</td>
                    <td className="px-6 py-4 text-text-light-secondary dark:text-dark-secondary">{record.employee.department}</td>
                    <td className="px-6 py-4 font-mono">{record.startTime}</td>
                    <td className="px-6 py-4 font-mono">{record.endTime}</td>
                    <td className="px-6 py-4">{record.workHours}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={record.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleEditClick(record)}
                        className="text-primary hover:underline font-medium mr-3"
                      >
                        수정
                      </button>
                      <button 
                        onClick={() => handleDeleteClick(record.id)}
                        className="text-danger hover:underline font-medium"
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-t border-border-light dark:border-border-dark">
          <span className="text-sm text-text-light-secondary dark:text-dark-secondary">총 {records.length}개 항목</span>
          <div className="flex items-center gap-2">
            <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-light bg-surface-light text-text-light-secondary hover:bg-background-light dark:border-border-dark dark:bg-surface-dark dark:text-dark-secondary dark:hover:bg-background-dark transition-colors">
              <span className="material-symbols-outlined text-base">chevron_left</span>
            </button>
            <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary bg-primary text-sm font-bold text-white shadow-sm">1</button>
            <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-light bg-surface-light text-text-light-secondary hover:bg-background-light dark:border-border-dark dark:bg-surface-dark dark:text-dark-secondary dark:hover:bg-background-dark transition-colors">
              <span className="material-symbols-outlined text-base">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-xl border border-border-light bg-surface-light p-6 shadow-xl dark:border-border-dark dark:bg-surface-dark">
                <h2 className="mb-4 text-xl font-bold text-text-light-primary dark:text-text-dark-primary">
                    {modalMode === 'create' ? '출퇴근 기록 등록' : '출퇴근 기록 수정'}
                </h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {/* Employee Selection */}
                        <div>
                            <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1">직원</label>
                            <select 
                                name="employeeId"
                                value={formData.employeeId}
                                onChange={handleFormChange}
                                disabled={modalMode === 'edit'} // Disable changing employee on edit for simplicity
                                required
                                className="w-full rounded-lg border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white disabled:opacity-50"
                            >
                                <option value="">직원 선택</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name} ({emp.department})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Date */}
                        <div>
                            <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1">날짜</label>
                            <input 
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleFormChange}
                                required
                                className="w-full rounded-lg border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white"
                            />
                        </div>

                        {/* Time */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1">출근 시각</label>
                                <input 
                                    type="time"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleFormChange}
                                    className="w-full rounded-lg border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1">퇴근 시각</label>
                                <input 
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleFormChange}
                                    className="w-full rounded-lg border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white"
                                />
                            </div>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-medium text-text-light-secondary dark:text-dark-secondary mb-1">상태</label>
                            <select 
                                name="status"
                                value={formData.status}
                                onChange={handleFormChange}
                                required
                                className="w-full rounded-lg border-border-light bg-background-light px-3 py-2 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:bg-background-dark dark:text-white"
                            >
                                {Object.values(AttendanceStatus).map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="rounded-lg border border-border-light px-4 py-2 text-sm font-medium text-text-light-secondary hover:bg-background-light dark:border-border-dark dark:text-dark-secondary dark:hover:bg-background-dark transition-colors"
                        >
                            취소
                        </button>
                        <button 
                            type="submit"
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary/90 transition-colors"
                        >
                            {modalMode === 'create' ? '등록' : '수정'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </>
  );
};

export default AttendanceRecords;
