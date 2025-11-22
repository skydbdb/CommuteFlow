
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts';
import { fetchDashboardData } from '../services/dashboard';
import { DashboardData } from '../types';
import { useAppContext } from '../context/AppContext';

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Use Global State
  const { dashboardDateRange, setDashboardDateRange } = useAppContext();
  const { start: startDate, end: endDate } = dashboardDateRange;

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchDashboardData({ startDate, endDate });
        setData(result);
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [startDate, endDate]);

  const handleDateChange = (field: 'start' | 'end', value: string) => {
    setDashboardDateRange({
      ...dashboardDateRange,
      [field]: value
    });
  };

  if (loading && !data) {
    return (
      <div className="flex h-full w-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="text-text-light-secondary dark:text-dark-secondary">데이터를 불러오는 중입니다...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-6 text-center text-danger">데이터를 불러오지 못했습니다.</div>;
  }

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-black tracking-[-0.033em] md:text-4xl">출퇴근관리 대시보드</h1>
        
        {/* Date Range Picker */}
        <div className="flex items-center gap-2 rounded-xl border border-border-light bg-surface-light p-2 shadow-sm dark:border-border-dark dark:bg-surface-dark">
            <div className="relative">
                <label htmlFor="start-date" className="sr-only">시작일</label>
                <input 
                    type="date" 
                    id="start-date"
                    value={startDate}
                    onChange={(e) => handleDateChange('start', e.target.value)}
                    className="block w-full rounded-lg border-border-light bg-transparent px-3 py-1.5 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:text-white"
                />
            </div>
            <span className="text-text-light-secondary dark:text-dark-secondary">~</span>
            <div className="relative">
                <label htmlFor="end-date" className="sr-only">종료일</label>
                <input 
                    type="date" 
                    id="end-date"
                    value={endDate}
                    onChange={(e) => handleDateChange('end', e.target.value)}
                    className="block w-full rounded-lg border-border-light bg-transparent px-3 py-1.5 text-sm focus:border-primary focus:ring-primary dark:border-border-dark dark:text-white"
                />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Overall Status Chart */}
        <div className="rounded-xl border border-border-light bg-surface-light p-6 shadow-sm dark:border-border-dark dark:bg-surface-dark">
          <div className="flex items-start justify-between">
            <h3 className="font-bold text-lg">전체 직원 출퇴근 현황 (기간 합계)</h3>
          </div>
          <div className="relative mx-auto mt-4 h-64 w-full">
            {loading && <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 z-10"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div></div>}
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.attendanceStats}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.attendanceStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', border: 'none' }}
                    itemStyle={{ color: '#333' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="rect" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Unprocessed Corrections Chart */}
        <div className="rounded-xl border border-border-light bg-surface-light p-6 shadow-sm dark:border-border-dark dark:bg-surface-dark">
          <h3 className="font-bold text-lg">미처리 출퇴근 정정 요청 현황 (건)</h3>
          <div className="relative mx-auto mt-4 h-64 w-full">
            {loading && <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 z-10"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div></div>}
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={data.correctionStats}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12, fill: '#6C757D'}} />
                <RechartsTooltip 
                     cursor={{fill: 'transparent'}}
                     contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', border: 'none' }}
                />
                <Bar dataKey="value" fill="#135bec" radius={[0, 4, 4, 0]} barSize={20}>
                   {
                        data.correctionStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={[ '#135bec', '#ffc107', '#0dcaf0', '#6c757d'][index % 4]} />
                        ))
                   }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="rounded-xl border border-border-light bg-surface-light p-6 shadow-sm dark:border-border-dark dark:bg-surface-dark">
        <h3 className="font-bold text-lg">월별 출퇴근 현황 추이 (건)</h3>
        <div className="relative mt-4 h-72 w-full">
          {loading && <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 z-10"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div></div>}
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data.monthlyTrends}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6C757D', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6C757D', fontSize: 12}} />
              <RechartsTooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', border: 'none' }}
              />
              <Legend verticalAlign="bottom" height={36} />
              <Line type="monotone" dataKey="late" name="지각" stroke="#ffc107" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              <Line type="monotone" dataKey="absent" name="결근" stroke="#DC3545" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Department Comparison */}
      <div className="rounded-xl border border-border-light bg-surface-light p-6 shadow-sm dark:border-border-dark dark:bg-surface-dark">
        <h3 className="font-bold text-lg">부서별 출퇴근 현황 비교 (건)</h3>
        <div className="relative mt-4 h-72 w-full">
          {loading && <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 z-10"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div></div>}
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.departmentStats}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6C757D', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6C757D', fontSize: 12}} />
              <RechartsTooltip 
                 contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', border: 'none' }}
              />
              <Legend verticalAlign="bottom" height={36} />
              <Bar dataKey="late" name="지각" fill="#ffc107" radius={[4, 4, 0, 0]} barSize={30} />
              <Bar dataKey="absent" name="결근" fill="#DC3545" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
