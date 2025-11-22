
import { departments, employees, attendanceLogs, correctionRequests } from './data';
import { AttendanceStatus, CorrectionStatus, Department, DepartmentStat } from '../types';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface AttendanceFilter {
  name?: string;
  date?: string;
  department?: string;
  status?: string;
}

export interface WorkStatusFilter {
  name?: string;
  department?: string;
  startDate?: string;
  endDate?: string;
}

export interface CorrectionFilter {
  date?: string;
  name?: string;
  status?: string;
}

export interface DashboardFilter {
  startDate?: string;
  endDate?: string;
}

class MockApi {
  // ======================================================
  // Employees API (JOIN departments)
  // ======================================================
  async getEmployees() {
    await delay(200);
    // Join with Departments
    return employees.map(e => ({
      ...e,
      department: departments.find(d => d.id === e.department_id)?.name || 'Unknown'
    }));
  }

  // ======================================================
  // Attendance Records API (CRUD + Filters)
  // ======================================================
  async getAttendanceRecords(filter?: AttendanceFilter) {
    await delay(300);
    
    // JOIN: attendance_logs -> employees -> departments
    let data = attendanceLogs.map(log => {
      const employee = employees.find(e => e.id === log.employee_id);
      const department = departments.find(d => d.id === employee?.department_id);
      
      const hours = Math.floor(log.work_minutes / 60);
      const minutes = log.work_minutes % 60;

      return {
        id: log.id.toString(),
        date: log.date,
        employee: {
          id: employee?.id.toString() || '',
          name: employee?.name || 'Unknown',
          department: (department?.name as Department) || Department.Dev,
        },
        startTime: log.start_time ? log.start_time.substring(0, 5) : '-', // HH:MM
        endTime: log.end_time ? log.end_time.substring(0, 5) : '-',
        workHours: log.work_minutes > 0 ? `${hours}시간 ${minutes}분` : '-',
        status: log.status
      };
    });

    // Apply Filters (WHERE clause)
    if (filter) {
      if (filter.name) {
        data = data.filter(d => d.employee.name.includes(filter.name!));
      }
      if (filter.date) {
        data = data.filter(d => d.date === filter.date);
      }
      if (filter.department && filter.department !== '전체 부서') {
        data = data.filter(d => d.employee.department === filter.department);
      }
      if (filter.status && filter.status !== '모든 상태') {
        data = data.filter(d => d.status === filter.status);
      }
    }

    return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createAttendanceRecord(data: any) {
    await delay(500);
    const newId = attendanceLogs.length > 0 ? Math.max(...attendanceLogs.map(l => l.id)) + 1 : 1;
    
    let workMinutes = 0;
    if(data.startTime && data.endTime) {
        const [sh, sm] = data.startTime.split(':').map(Number);
        const [eh, em] = data.endTime.split(':').map(Number);
        workMinutes = (eh * 60 + em) - (sh * 60 + sm);
    }

    // INSERT INTO attendance_logs ...
    const newRecord = {
      id: newId,
      employee_id: parseInt(data.employeeId),
      date: data.date,
      start_time: data.startTime ? `${data.startTime}:00` : null,
      end_time: data.endTime ? `${data.endTime}:00` : null,
      status: data.status,
      work_minutes: workMinutes > 0 ? workMinutes : 0,
      overtime_minutes: 0
    };
    
    attendanceLogs.unshift(newRecord); 
    return newRecord;
  }

  async updateAttendanceRecord(id: string, updates: any) {
    await delay(500);
    const index = attendanceLogs.findIndex(l => l.id === parseInt(id));
    if (index !== -1) {
      // UPDATE attendance_logs SET ... WHERE id = ...
      const cleanUpdates: any = {};
      
      if (updates.startTime) cleanUpdates.start_time = updates.startTime.length === 5 ? `${updates.startTime}:00` : updates.startTime;
      if (updates.endTime) cleanUpdates.end_time = updates.endTime.length === 5 ? `${updates.endTime}:00` : updates.endTime;
      if (updates.status) cleanUpdates.status = updates.status;
      
      // Merge updates
      attendanceLogs[index] = { ...attendanceLogs[index], ...cleanUpdates };
      
      // Trigger: Recalculate work_minutes
      const log = attendanceLogs[index];
      if(log.start_time && log.end_time) {
          const [sh, sm] = log.start_time.split(':').map(Number);
          const [eh, em] = log.end_time.split(':').map(Number);
          attendanceLogs[index].work_minutes = (eh * 60 + em) - (sh * 60 + sm);
      } else {
          attendanceLogs[index].work_minutes = 0;
      }
      
      return attendanceLogs[index];
    }
    throw new Error('Record not found');
  }

  async deleteAttendanceRecord(id: string) {
    await delay(300);
    // DELETE FROM attendance_logs WHERE id = ...
    const index = attendanceLogs.findIndex(l => l.id === parseInt(id));
    if (index !== -1) {
      attendanceLogs.splice(index, 1);
      return true;
    }
    return false;
  }

  // ======================================================
  // Work Status API (Dynamic Aggregation)
  // ======================================================
  async getWorkStatus(filter?: WorkStatusFilter) {
    await delay(600);
    
    // 1. Filter Logs by Date Range
    let targetLogs = attendanceLogs;
    if (filter?.startDate) {
      targetLogs = targetLogs.filter(l => l.date >= filter.startDate!);
    }
    if (filter?.endDate) {
      targetLogs = targetLogs.filter(l => l.date <= filter.endDate!);
    }

    // 2. GROUP BY employee_id
    let statusList = employees.map(emp => {
      const empLogs = targetLogs.filter(l => l.employee_id === emp.id);
      const department = departments.find(d => d.id === emp.department_id);

      // Aggregate calculations (SUM, COUNT)
      const totalWorkMinutes = empLogs.reduce((sum, log) => sum + log.work_minutes, 0);
      const totalOvertimeMinutes = empLogs.reduce((sum, log) => sum + log.overtime_minutes, 0);
      const vacationCount = empLogs.filter(l => l.status === AttendanceStatus.Vacation).length;
      const lateAbsentCount = empLogs.filter(l => l.status === AttendanceStatus.Late || l.status === AttendanceStatus.Absent).length;
      
      // Get latest status
      const latestLog = empLogs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      const currentStatus = latestLog ? latestLog.status : AttendanceStatus.Absent; // Default to Absent if no log

      return {
        id: emp.id.toString(),
        date: new Date().toISOString().split('T')[0], 
        employee: {
          id: emp.id.toString(),
          name: emp.name,
          department: (department?.name as Department) || Department.Dev,
        },
        status: currentStatus,
        totalWorkHours: `${Math.floor(totalWorkMinutes / 60)}시간 ${totalWorkMinutes % 60}분`,
        overtime: `${Math.floor(totalOvertimeMinutes / 60)}시간 ${totalOvertimeMinutes % 60}분`,
        vacationUsed: `${vacationCount}일`,
        lateAbsentCount: `${lateAbsentCount}회`
      };
    });

    // 3. Apply UI Filters
    if (filter) {
      if (filter.name) {
        statusList = statusList.filter(item => item.employee.name.includes(filter.name!));
      }
      if (filter.department && filter.department !== '전체 부서') {
        statusList = statusList.filter(item => item.employee.department === filter.department);
      }
    }

    return statusList;
  }

  // ======================================================
  // Correction Requests API (Transactions)
  // ======================================================
  async getCorrectionRequests(filter?: CorrectionFilter) {
    await delay(500);
    
    // JOIN: correction_requests -> employees (requester) -> departments
    // JOIN: correction_requests -> employees (approver)
    let requests = correctionRequests.map(req => {
      const requester = employees.find(e => e.id === req.requester_id);
      const dept = departments.find(d => d.id === requester?.department_id);
      const approver = employees.find(e => e.id === req.approver_id);

      return {
        id: req.id.toString(),
        requestDate: req.target_date,
        employee: {
          id: requester?.id.toString() || '',
          name: requester?.name || 'Unknown',
          department: (dept?.name as Department) || Department.Dev,
        },
        originalRecord: req.original_record,
        correctionDetail: req.correction_detail,
        status: req.status,
        manager: approver?.name
      };
    });

    // Apply Filters
    if (filter) {
      if (filter.date) {
        requests = requests.filter(r => r.requestDate === filter.date);
      }
      if (filter.name) {
        requests = requests.filter(r => r.employee.name.includes(filter.name!));
      }
      if (filter.status && filter.status !== '전체') {
        requests = requests.filter(r => r.status === filter.status);
      }
    }

    return requests.sort((a, b) => b.id.localeCompare(a.id));
  }

  async createCorrectionRequest(data: any) {
      await delay(400);
      const newId = correctionRequests.length > 0 ? Math.max(...correctionRequests.map(r => r.id)) + 1 : 1;
      const newReq = {
          id: newId,
          requester_id: parseInt(data.employeeId),
          attendance_log_id: null, // Logic to find log could be added here
          target_date: data.requestDate,
          original_record: data.originalRecord,
          correction_detail: data.correctionDetail,
          status: CorrectionStatus.Pending,
          approver_id: null
      };
      correctionRequests.unshift(newReq);
      return newReq;
  }

  // Helper: Parse string "출근: 09:00" -> { startTime: "09:00:00" }
  private parseCorrectionDetail(detail: string) {
      let startTime: string | undefined;
      let endTime: string | undefined;
      let status: AttendanceStatus | undefined;

      // Extract time patterns
      const timeRegex = /(\d{2}:\d{2})/;
      
      if (detail.includes('출근')) {
          const match = detail.match(/출근[:\s]*(\d{2}:\d{2})/);
          if (match) startTime = `${match[1]}:00`;
      }
      if (detail.includes('퇴근')) {
          const match = detail.match(/퇴근[:\s]*(\d{2}:\d{2})/);
          if (match) endTime = `${match[1]}:00`;
      }
      if (detail.includes('~')) {
           const matches = detail.match(/(\d{2}:\d{2})/g);
           if(matches && matches.length >= 2) {
               startTime = `${matches[0]}:00`;
               endTime = `${matches[1]}:00`;
           }
      }

      // Infer Status
      if (detail.includes('지각') && detail.includes('정정')) status = AttendanceStatus.Normal;
      else if (detail.includes('오기입')) status = AttendanceStatus.Normal;
      else if (detail.includes('외근') || detail.includes('출장')) status = AttendanceStatus.Normal;
      
      return { startTime, endTime, status };
  }

  async updateCorrectionStatus(id: string, status: CorrectionStatus, managerId?: number) {
    await delay(400);
    const index = correctionRequests.findIndex(r => r.id === parseInt(id));
    
    if (index !== -1) {
      const req = correctionRequests[index];
      
      // 1. Update Request Status
      req.status = status;
      if (managerId) {
        req.approver_id = managerId;
      }

      // 2. Transaction: If Approved, Update or Insert Attendance Log
      if (status === CorrectionStatus.Approved) {
          const { startTime, endTime, status: newStatus } = this.parseCorrectionDetail(req.correction_detail);
          
          // Find existing log using ID or (Employee + Date)
          let logIndex = -1;
          if (req.attendance_log_id) {
              logIndex = attendanceLogs.findIndex(l => l.id === req.attendance_log_id);
          } else {
              logIndex = attendanceLogs.findIndex(l => l.employee_id === req.requester_id && l.date === req.target_date);
          }

          if (logIndex !== -1) {
              // UPDATE existing log
              const log = attendanceLogs[logIndex];
              if (startTime) log.start_time = startTime;
              if (endTime) log.end_time = endTime;
              if (newStatus) log.status = newStatus;
              
              // Auto-recalculate minutes
              if (log.start_time && log.end_time) {
                  const [sh, sm] = log.start_time.split(':').map(Number);
                  const [eh, em] = log.end_time.split(':').map(Number);
                  log.work_minutes = (eh * 60 + em) - (sh * 60 + sm);
              }
          } else {
              // INSERT new log (e.g. for Missing Record)
              const newLogId = attendanceLogs.length > 0 ? Math.max(...attendanceLogs.map(l => l.id)) + 1 : 1;
              let workMinutes = 0;
              if (startTime && endTime) {
                   const [sh, sm] = startTime.split(':').map(Number);
                   const [eh, em] = endTime.split(':').map(Number);
                   workMinutes = (eh * 60 + em) - (sh * 60 + sm);
              }

              attendanceLogs.push({
                  id: newLogId,
                  employee_id: req.requester_id,
                  date: req.target_date,
                  start_time: startTime || null,
                  end_time: endTime || null,
                  status: newStatus || AttendanceStatus.Normal,
                  work_minutes: workMinutes > 0 ? workMinutes : 0,
                  overtime_minutes: 0
              });
          }
      }

      return req;
    }
    throw new Error('Request not found');
  }

  // ======================================================
  // Dashboard API (Real-time Stats)
  // ======================================================
  async getDashboardData(filter?: DashboardFilter) {
    await delay(700);
    
    // Filter logs based on date range (Default: All if no filter)
    let targetLogs = attendanceLogs;
    let targetReqs = correctionRequests;

    if (filter?.startDate) {
        targetLogs = targetLogs.filter(l => l.date >= filter.startDate!);
        targetReqs = targetReqs.filter(r => r.target_date >= filter.startDate!);
    }
    if (filter?.endDate) {
        targetLogs = targetLogs.filter(l => l.date <= filter.endDate!);
        targetReqs = targetReqs.filter(r => r.target_date <= filter.endDate!);
    }
    
    // 1. Attendance Status (Aggregate Counts over the selected Period)
    // Count occurrences of each status in the filtered logs
    let normal = 0, late = 0, absent = 0, early = 0;

    targetLogs.forEach(log => {
        if (log.status === AttendanceStatus.Normal || log.status === AttendanceStatus.Overtime) normal++;
        else if (log.status === AttendanceStatus.Late) late++;
        else if (log.status === AttendanceStatus.EarlyLeave) early++;
        else if (log.status === AttendanceStatus.Absent || log.status === AttendanceStatus.Vacation) absent++;
    });

    // 2. Correction Stats (Filtered by date)
    const pendingReqs = targetReqs.filter(r => r.status === CorrectionStatus.Pending);
    const correctionTypeStats = {
      '출근시간 오류': 0,
      '퇴근시간 누락': 0,
      '외근/출장': 0,
      '기타': 0
    };
    pendingReqs.forEach(req => {
      if (req.correction_detail.includes('출근')) correctionTypeStats['출근시간 오류']++;
      else if (req.correction_detail.includes('퇴근')) correctionTypeStats['퇴근시간 누락']++;
      else if (req.correction_detail.includes('외근') || req.correction_detail.includes('출장')) correctionTypeStats['외근/출장']++;
      else correctionTypeStats['기타']++;
    });

    // 3. Monthly Trends (Aggregated from Filtered Logs)
    // Use a Map to aggregate data by YYYY-MM
    const monthlyData: Record<string, { late: number, absent: number }> = {};
    
    targetLogs.forEach(log => {
        const monthKey = log.date.substring(0, 7); // "2023-10"
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { late: 0, absent: 0 };
        }
        if (log.status === AttendanceStatus.Late) monthlyData[monthKey].late++;
        if (log.status === AttendanceStatus.Absent) monthlyData[monthKey].absent++;
    });

    // Sort by month key (YYYY-MM)
    const sortedKeys = Object.keys(monthlyData).sort();
    const monthlyTrends = sortedKeys.map(key => {
        const [, m] = key.split('-');
        return {
            name: `${parseInt(m)}월`, // Display "10월"
            late: monthlyData[key].late,
            absent: monthlyData[key].absent
        };
    });

    // 4. Department Stats (Aggregated from Filtered Logs)
    const deptStatsMap: Record<string, DepartmentStat> = {};
    departments.forEach(d => {
        deptStatsMap[d.name] = { name: d.name, late: 0, absent: 0 };
    });

    targetLogs.forEach(log => {
        const emp = employees.find(e => e.id === log.employee_id);
        const dept = departments.find(d => d.id === emp?.department_id);
        if (dept && deptStatsMap[dept.name]) {
            if (log.status === AttendanceStatus.Late) deptStatsMap[dept.name].late++;
            if (log.status === AttendanceStatus.Absent) deptStatsMap[dept.name].absent++;
        }
    });

    return {
      attendanceStats: [
        { name: '정상 출근', value: normal, color: '#198754' },
        { name: '지각', value: late, color: '#ffc107' },
        { name: '결근', value: absent, color: '#DC3545' },
        { name: '조퇴', value: early, color: '#0dcaf0' },
      ],
      correctionStats: Object.entries(correctionTypeStats).map(([name, value]) => ({ name, value })),
      monthlyTrends: monthlyTrends,
      departmentStats: Object.values(deptStatsMap)
    };
  }
}

export const mockApi = new MockApi();
