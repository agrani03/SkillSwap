import React, { useState, useEffect } from 'react';
import { notificationsAPI } from '../api/notifications';
import EmptyState from '../components/common/EmptyState';
import { Bell, Check, Users, Calendar, Star, Info } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { Link } from 'react-router-dom';

const Notifications = () => {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const data = await notificationsAPI.getNotifications();
      setNotifications(data);
    } catch (err) {
      toast?.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      // ignore silently
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      toast?.success("All marked as read");
    } catch (err) {
      toast?.error("Action failed");
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'request': return <Users className="w-5 h-5 text-blue-500" />;
      case 'session': return <Calendar className="w-5 h-5 text-emerald-500" />;
      case 'feedback': return <Star className="w-5 h-5 text-amber-500" />;
      default: return <Info className="w-5 h-5 text-slate-500" />;
    }
  };

  const getBgColor = (type) => {
    switch (type) {
      case 'request': return "bg-blue-50";
      case 'session': return "bg-emerald-50";
      case 'feedback': return "bg-amber-50";
      default: return "bg-slate-50";
    }
  };

  const getLink = (type, relatedId) => {
    switch (type) {
      case 'request': return `/requests`;
      case 'session': return `/sessions/${relatedId}`;
      case 'feedback': return `/profile/me`; // Assuming feedback shows on profile
      default: return '#';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary-600" /> Notifications
        </h1>
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={handleMarkAllRead}
            className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 bg-primary-50 px-3 py-1.5 rounded-lg"
          >
            <Check className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3,4].map(i => <div key={i} className="h-20 bg-slate-200 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map(notification => (
            <div 
              key={notification.id} 
              className={`flex gap-4 p-5 rounded-2xl border transition-all ${
                notification.is_read ? 'bg-white border-slate-200 opacity-70' : 'bg-slate-50 border-primary-200 shadow-sm'
              }`}
              onMouseEnter={() => !notification.is_read && handleMarkRead(notification.id)}
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${getBgColor(notification.type)}`}>
                {getIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <p className={`text-slate-900 ${notification.is_read ? '' : 'font-semibold'}`}>
                  {notification.content}
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-xs text-slate-400 font-medium">
                    {new Date(notification.created_at).toLocaleString()}
                  </span>
                  <Link 
                    to={getLink(notification.type, notification.related_id)} 
                    className="text-xs font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wider"
                  >
                    View Details
                  </Link>
                </div>
              </div>
              {!notification.is_read && (
                <div className="w-2.5 h-2.5 bg-primary-500 rounded-full mt-2"></div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState 
          icon={Bell}
          title="All caught up!"
          description="You don't have any notifications right now."
        />
      )}
    </div>
  );
};

export default Notifications;
