
import { AttendanceStatus, CorrectionStatus } from '../types';

// 1. Departments Table (PK: id)
export const departments = [
  { id: 1, name: '개발팀', code: 'DEV' },
  { id: 2, name: '디자인팀', code: 'DES' },
  { id: 3, name: '인사팀', code: 'HR' },
  { id: 4, name: '마케팅팀', code: 'MKT' },
  { id: 5, name: '경영지원팀', code: 'MGT' }
];

// 2. Employees Table (PK: id, FK: department_id)
export const employees = [
  { id: 1, employee_code: 'E001', name: '홍길동', department_id: 1, position: '팀장', join_date: '2020-01-01' },
  { id: 2, employee_code: 'E002', name: '김철수', department_id: 2, position: '사원', join_date: '2021-03-15' },
  { id: 3, employee_code: 'E003', name: '이순신', department_id: 3, position: '부장', join_date: '2015-03-01' }, // 관리자
  { id: 4, employee_code: 'E004', name: '박서연', department_id: 4, position: '대리', join_date: '2021-07-01' },
  { id: 5, employee_code: 'E005', name: '최서아', department_id: 1, position: '사원', join_date: '2022-02-28' },
  { id: 6, employee_code: 'E006', name: '정예은', department_id: 2, position: '대리', join_date: '2020-05-10' },
  { id: 7, employee_code: 'E007', name: '박지성', department_id: 3, position: '사원', join_date: '2023-01-10' },
  { id: 8, employee_code: 'E008', name: '최민준', department_id: 1, position: '사원', join_date: '2023-04-05' },
  { id: 9, employee_code: 'E009', name: '이영희', department_id: 3, position: '대리', join_date: '2019-11-20' },
  { id: 10, employee_code: 'E010', name: '세종대왕', department_id: 5, position: '이사', join_date: '2010-01-01' },
];

// Helper to generate mock history
const generateHistoricalLogs = () => {
  const logs = [];
  let logIdCounter = 1000;
  
  // Generate data for Jan(01) to Sep(09)
  for (let month = 1; month <= 9; month++) {
    const daysInMonth = new Date(2023, month, 0).getDate();
    // Randomly select some days for some employees
    for (let day = 1; day <= daysInMonth; day++) {
        // Skip weekends roughly
        const dateObj = new Date(2023, month - 1, day);
        if (dateObj.getDay() === 0 || dateObj.getDay() === 6) continue;

        const dateStr = `2023-0${month}-${day < 10 ? '0' + day : day}`;
        
        employees.forEach(emp => {
            // Random chance to have a log
            if (Math.random() > 0.1) { 
                // Determine status randomly
                const rand = Math.random();
                let status = AttendanceStatus.Normal;
                let workMin = 540; // 9 hours
                
                if (rand > 0.85) { status = AttendanceStatus.Late; workMin = 500; }
                else if (rand > 0.95) { status = AttendanceStatus.Absent; workMin = 0; }
                else if (rand > 0.98) { status = AttendanceStatus.EarlyLeave; workMin = 400; }

                if (status !== AttendanceStatus.Absent) {
                     logs.push({
                        id: logIdCounter++,
                        employee_id: emp.id,
                        date: dateStr,
                        start_time: status === AttendanceStatus.Late ? '09:30' : '09:00',
                        end_time: '18:00',
                        status: status,
                        work_minutes: workMin,
                        overtime_minutes: 0
                    });
                } else {
                     // Log for absent (explicit record)
                     logs.push({
                        id: logIdCounter++,
                        employee_id: emp.id,
                        date: dateStr,
                        start_time: null,
                        end_time: null,
                        status: AttendanceStatus.Absent,
                        work_minutes: 0,
                        overtime_minutes: 0
                    });
                }
            }
        });
    }
  }
  return logs;
};

// 3. Attendance Logs Table (PK: id, FK: employee_id)
const historicalLogs = generateHistoricalLogs();

export let attendanceLogs = [
  // --- 2023-10-26 (Today) ---
  { id: 1, employee_id: 1, date: '2023-10-26', start_time: '08:52', end_time: '18:05', status: AttendanceStatus.Normal, work_minutes: 553, overtime_minutes: 0 },
  { id: 2, employee_id: 2, date: '2023-10-26', start_time: '09:15', end_time: '18:10', status: AttendanceStatus.Late, work_minutes: 535, overtime_minutes: 0 },
  { id: 3, employee_id: 9, date: '2023-10-26', start_time: '09:01', end_time: '16:30', status: AttendanceStatus.EarlyLeave, work_minutes: 449, overtime_minutes: 0 },
  { id: 4, employee_id: 3, date: '2023-10-26', start_time: '08:50', end_time: '19:00', status: AttendanceStatus.Overtime, work_minutes: 610, overtime_minutes: 60 },
  { id: 5, employee_id: 4, date: '2023-10-26', start_time: null, end_time: null, status: AttendanceStatus.Absent, work_minutes: 0, overtime_minutes: 0 },
  { id: 6, employee_id: 7, date: '2023-10-26', start_time: null, end_time: null, status: AttendanceStatus.Vacation, work_minutes: 0, overtime_minutes: 0 },

  // --- 2023-10-25 (Yesterday) ---
  { id: 7, employee_id: 5, date: '2023-10-25', start_time: '08:58', end_time: '18:01', status: AttendanceStatus.Normal, work_minutes: 543, overtime_minutes: 0 },
  { id: 8, employee_id: 6, date: '2023-10-25', start_time: '09:05', end_time: '18:00', status: AttendanceStatus.Late, work_minutes: 535, overtime_minutes: 0 },
  { id: 9, employee_id: 2, date: '2023-10-25', start_time: '09:00', end_time: '18:30', status: AttendanceStatus.Normal, work_minutes: 570, overtime_minutes: 0 },
  
  // Append Generated History
  ...historicalLogs
];

// 4. Correction Requests Table (PK: id, FK: requester_id, attendance_log_id, approver_id)
export let correctionRequests = [
  { 
    id: 1, 
    requester_id: 1, // 홍길동
    attendance_log_id: 1, 
    target_date: '2023-10-26', 
    original_record: '출근: 08:52 / 퇴근: 18:05', 
    correction_detail: '퇴근: 18:03 (누락)', 
    status: CorrectionStatus.Pending, 
    approver_id: null 
  },
  { 
    id: 2, 
    requester_id: 2, // 김철수
    attendance_log_id: 9, 
    target_date: '2023-10-25', 
    original_record: '출근: 09:00 / 퇴근: 18:30', 
    correction_detail: '출근: 08:55 (오기입)', 
    status: CorrectionStatus.Approved, 
    approver_id: 3 
  },
  { 
    id: 3, 
    requester_id: 4, // 박서연
    attendance_log_id: null, 
    target_date: '2023-10-25', 
    original_record: '기록 없음', 
    correction_detail: '외근: 14:00~16:00 (누락)', 
    status: CorrectionStatus.Rejected, 
    approver_id: 3 
  },
  { 
    id: 4, 
    requester_id: 6, // 정예은
    attendance_log_id: 8, 
    target_date: '2023-10-25', 
    original_record: '출근: 09:05 (지각)', 
    correction_detail: '출근: 09:00 (지각 처리 정정)', 
    status: CorrectionStatus.Pending, 
    approver_id: null 
  },
];
