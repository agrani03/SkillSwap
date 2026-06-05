import React, { useEffect, useState } from 'react';
import { Bell, Search, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationsAPI } from '../../api/notifications';
import { Link } from 'react-router-dom';

const Header = () => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const data = await notificationsAPI.getUnreadCount();
        setUnreadCount(data.unread);
      } catch (err) {
        console.error('Failed to fetch unread count', err);
      }
    };
    
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        {/* Mobile Logo */}
        <div className="md:hidden flex items-center">
          <span className="bg-primary-600 text-white p-1 rounded-lg font-bold text-lg leading-none">S</span>
        </div>
        
        {/* Search - simplified for header */}
        <div className="hidden sm:flex items-center bg-slate-100 rounded-full px-4 py-2 w-64 lg:w-96">
          <Search className="w-4 h-4 text-slate-400 mr-2" />
          <input 
            type="text" 
            placeholder="Search for skills, people..." 
            className="bg-transparent border-none outline-none text-sm w-full placeholder-slate-400 text-slate-700"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Coins indicator (optional enhancement based on design) */}
        <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full text-sm font-semibold">
          <div className="w-4 h-4 rounded-full bg-amber-400 flex items-center justify-center text-[10px] text-white">C</div>
          {user?.coin_balance || 0}
        </div>

        <Link to="/notifications" className="relative p-2 text-slate-500 hover:text-slate-700 transition-colors">
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
          )}
        </Link>
        
        <div className="h-8 w-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm cursor-pointer md:hidden">
          {user?.name?.charAt(0) || 'U'}
        </div>
      </div>
    </header>
  );
};

export default Header;
