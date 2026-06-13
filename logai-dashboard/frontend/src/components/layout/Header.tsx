import React from 'react';
import { Menu, Bell } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface HeaderProps {
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const location = useLocation();

  const getPageTitle = () => {
    if (location.pathname === '/') return 'Dashboard Overview';
    if (location.pathname === '/products') return 'Product Inventory';
    if (location.pathname === '/orders') return 'Orders Directory';
    if (location.pathname.startsWith('/orders/')) return 'Order Operations';
    return 'LogAI Dashboard';
  };

  return (
    <header className="h-16 px-6 bg-white border-b border-slate-200/80 flex items-center justify-between sticky top-0 z-30 shadow-sm shadow-slate-100/50">
      <div className="flex items-center gap-4">
        {/* Mobile menu toggle */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
        >
          <Menu size={20} />
        </button>

        <h1 className="text-lg font-bold text-slate-800 tracking-tight">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Notification indicator */}
        <button className="p-2 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all relative">
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full ring-2 ring-white" />
        </button>

        {/* User profile identifier */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-xs font-semibold text-slate-700">Administrator</span>
            <span className="text-[9px] font-medium text-slate-400 uppercase tracking-wider">LogAI Operations</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 font-bold text-sm select-none">
            AD
          </div>
        </div>
      </div>
    </header>
  );
};
