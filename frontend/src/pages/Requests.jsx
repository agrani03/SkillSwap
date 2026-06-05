import React, { useState, useEffect } from 'react';
import { requestsAPI } from '../api/requests';
import RequestCard from '../components/cards/RequestCard';
import EmptyState from '../components/common/EmptyState';
import { Inbox, Send } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const Requests = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('incoming');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = activeTab === 'incoming' 
        ? await requestsAPI.getIncoming() 
        : await requestsAPI.getOutgoing();
      
      // Sort: pending first, then by date descending
      data.sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
      
      setRequests(data);
    } catch (err) {
      toast?.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <h1 className="text-2xl font-bold text-slate-900">Connection Requests</h1>
        
        {/* Tabs */}
        <div className="flex p-1 bg-slate-200 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'incoming' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Inbox className="w-4 h-4" /> Incoming
          </button>
          <button
            onClick={() => setActiveTab('outgoing')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'outgoing' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Send className="w-4 h-4" /> Sent
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map(req => (
            <RequestCard 
              key={req.id} 
              request={req} 
              type={activeTab} 
              onActionComplete={fetchRequests} 
            />
          ))}
        </div>
      ) : (
        <EmptyState 
          icon={activeTab === 'incoming' ? Inbox : Send}
          title={activeTab === 'incoming' ? "No pending requests" : "No sent requests"}
          description={activeTab === 'incoming' 
            ? "When someone wants to learn from you, their request will appear here."
            : "You haven't sent any requests yet. Browse students and send requests to start learning!"}
          actionLabel="Browse Students"
          onAction={() => window.location.href = '/browse'}
        />
      )}
    </div>
  );
};

export default Requests;
