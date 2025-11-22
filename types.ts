
export enum AttendanceStatus {
  Normal = 'Normal',
  Late = 'Late',
  EarlyLeave = 'EarlyLeave',
  Absent = 'Absent',
  Vacation = 'Vacation',
  Overtime = 'Overtime'
}

export enum CorrectionStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected'
}

export enum Department {
  Dev = '개발팀',
  Design = '디자인팀',
  HR = '인사팀',
  Marketing = '마케팅팀',
  Management = '경영지원팀'
}

export interface Employee {
  id: string;
  name: string;
  department: Department;
  avatar?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  employee: Employee;
  startTime: string;
  endTime: string;
  workHours: string;
  status: AttendanceStatus;
}

export interface WorkStatusRecord {
  id: string;
  date: string;
  employee: Employee;
  status: AttendanceStatus;
  totalWorkHours: string;
  overtime: string;
  vacationUsed: string;
  lateAbsentCount: string;
}

export interface CorrectionRequest {
  id: string;
  requestDate: string;
  employee: Employee;
  originalRecord: string;
  correctionDetail: string;
  status: CorrectionStatus;
  manager?: string;
}

// Dashboard Data Types
export interface AttendanceStat {
  name: string;
  value: number;
  color: string;
  [key: string]: any;
}

export interface CorrectionStat {
  name: string;
  value: number;
  [key: string]: any;
}

export interface MonthlyTrend {
  name: string;
  late: number;
  absent: number;
  [key: string]: any;
}

export interface DepartmentStat {
  name: string;
  late: number;
  absent: number;
  [key: string]: any;
}

export interface DashboardData {
  attendanceStats: AttendanceStat[];
  correctionStats: CorrectionStat[];
  monthlyTrends: MonthlyTrend[];
  departmentStats: DepartmentStat[];
}
