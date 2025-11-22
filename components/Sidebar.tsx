import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { APP_NAME } from '../constants';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const getLinkClass = (path: string) => {
    const activeClass = "bg-primary/10 text-primary dark:bg-primary/20 font-bold";
    const inactiveClass = "text-text-light-secondary dark:text-text-dark-secondary hover:bg-primary/10 hover:text-primary dark:hover:bg-primary/20 font-medium";
    return `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-colors ${isActive(path) ? activeClass : inactiveClass}`;
  };

  return (
    <aside className="hidden lg:flex sticky top-0 h-screen w-64 flex-col border-r border-border-light bg-surface-light dark:border-border-dark dark:bg-surface-dark">
      <div className="flex h-16 items-center gap-3 border-b border-border-light px-6 dark:border-border-dark">
        <span className="material-symbols-outlined text-primary text-3xl">schedule</span>
        <h2 className="text-xl font-bold tracking-[-0.015em]">{APP_NAME}</h2>
      </div>
      <nav className="flex-1 space-y-2 p-4">
        <Link to="/" className={getLinkClass('/')}>
          <span className="material-symbols-outlined">dashboard</span>
          <span>대시보드</span>
        </Link>
        <Link to="/records" className={getLinkClass('/records')}>
          <span className="material-symbols-outlined">history</span>
          <span>출퇴근 기록 관리</span>
        </Link>
        <Link to="/status" className={getLinkClass('/status')}>
          <span className="material-symbols-outlined">monitoring</span>
          <span>근무 현황 조회</span>
        </Link>
        <Link to="/requests" className={getLinkClass('/requests')}>
          <span className="material-symbols-outlined">rule</span>
          <span>출퇴근 정정 관리</span>
        </Link>
      </nav>
    </aside>
  );
};

export default Sidebar;