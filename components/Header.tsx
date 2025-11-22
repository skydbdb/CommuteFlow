import React from 'react';
import { COMPANY_SYSTEM_NAME } from '../constants';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between whitespace-nowrap border-b border-border-light bg-surface-light px-4 dark:border-border-dark dark:bg-surface-dark sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger could go here */}
        <span className="material-symbols-outlined lg:hidden text-text-light-secondary">menu</span>
        <h2 className="text-lg font-bold tracking-[-0.015em]">{COMPANY_SYSTEM_NAME}</h2>
      </div>
      <div className="flex flex-1 items-center justify-end gap-4">
        <button className="flex h-10 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-background-light px-4 text-sm font-bold hover:bg-primary/10 dark:bg-background-dark dark:hover:bg-primary/20 transition-colors text-text-light-primary dark:text-text-dark-primary">
          <span className="truncate">로그아웃</span>
        </button>
        <div 
          className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border border-border-light dark:border-border-dark" 
          style={{ backgroundImage: 'url("https://picsum.photos/200")' }}
          aria-label="User profile picture"
        ></div>
      </div>
    </header>
  );
};

export default Header;