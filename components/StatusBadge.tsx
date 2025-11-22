import React from 'react';
import { AttendanceStatus, CorrectionStatus } from '../types';

interface StatusBadgeProps {
  status: AttendanceStatus | CorrectionStatus | string;
  type?: 'attendance' | 'correction';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'attendance' }) => {
  let bgColor = 'bg-gray-100 dark:bg-gray-800';
  let textColor = 'text-gray-800 dark:text-gray-200';
  let label = status;

  // Mapping English enums to Korean labels and colors
  switch (status) {
    case AttendanceStatus.Normal:
      bgColor = 'bg-success/10 dark:bg-success/20';
      textColor = 'text-success';
      label = '정상근무';
      if (type === 'attendance') label = '정상';
      break;
    case AttendanceStatus.Overtime:
      bgColor = 'bg-primary/10 dark:bg-primary/20';
      textColor = 'text-primary';
      label = '연장근무';
      break;
    case AttendanceStatus.Late:
      bgColor = 'bg-danger/10 dark:bg-danger/20';
      textColor = 'text-danger';
      label = '지각';
      break;
    case AttendanceStatus.Absent:
      bgColor = 'bg-danger/10 dark:bg-danger/20';
      textColor = 'text-danger';
      label = '결근';
      break;
    case AttendanceStatus.EarlyLeave:
      bgColor = 'bg-warning/10 dark:bg-warning/20';
      textColor = 'text-yellow-600 dark:text-yellow-400';
      label = '조퇴';
      break;
    case AttendanceStatus.Vacation:
      bgColor = 'bg-yellow-500/10 dark:bg-yellow-500/20';
      textColor = 'text-yellow-600 dark:text-yellow-400';
      label = '휴가';
      break;
    
    // Correction Status
    case CorrectionStatus.Pending:
      bgColor = 'bg-warning/10 dark:bg-warning/20';
      textColor = 'text-amber-600 dark:text-amber-400';
      label = '승인대기';
      break;
    case CorrectionStatus.Approved:
      bgColor = 'bg-success/10 dark:bg-success/20';
      textColor = 'text-success';
      label = '승인';
      break;
    case CorrectionStatus.Rejected:
      bgColor = 'bg-danger/10 dark:bg-danger/20';
      textColor = 'text-danger';
      label = '반려';
      break;
    default:
        break;
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${bgColor} ${textColor}`}>
      {label}
    </span>
  );
};