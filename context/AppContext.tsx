
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppContextType {
  // Dashboard State
  dashboardDateRange: { start: string; end: string };
  setDashboardDateRange: (range: { start: string; end: string }) => void;

  // Attendance Records Filter State
  recordFilters: { name: string; date: string; dept: string; status: string };
  setRecordFilters: (filters: { name: string; date: string; dept: string; status: string }) => void;

  // Work Status Filter State
  statusFilters: { name: string; dept: string; start: string; end: string };
  setStatusFilters: (filters: { name: string; dept: string; start: string; end: string }) => void;

  // Correction Requests Filter State
  requestFilters: { date: string; name: string; status: string };
  setRequestFilters: (filters: { date: string; name: string; status: string }) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Dashboard Defaults
  const [dashboardDateRange, setDashboardDateRange] = useState({ 
    start: '2023-01-01', 
    end: '2023-10-31' 
  });
  
  // 2. Attendance Records Defaults
  const [recordFilters, setRecordFilters] = useState({ 
    name: '', 
    date: '2023-10-26', 
    dept: '', 
    status: '' 
  });

  // 3. Work Status Defaults
  const [statusFilters, setStatusFilters] = useState({
    name: '',
    dept: '',
    start: '2023-10-01',
    end: '2023-10-31'
  });

  // 4. Correction Requests Defaults
  const [requestFilters, setRequestFilters] = useState({
    date: '',
    name: '',
    status: ''
  });

  return (
    <AppContext.Provider value={{
      dashboardDateRange, setDashboardDateRange,
      recordFilters, setRecordFilters,
      statusFilters, setStatusFilters,
      requestFilters, setRequestFilters
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
