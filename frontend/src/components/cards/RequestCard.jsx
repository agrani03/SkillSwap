import React, { useState } from 'react';
import { Check, X, Clock } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { requestsAPI } from '../../api/requests';
import { Link } from 'react-router-dom';

const RequestCard = ({ request, type, onActionComplete }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // For incoming, show the sender. For outgoing, show the receiver.
  const person = type === 'incoming' ? request.sender : request.receiver;
  
  const handleAction = async (action) => {
    setLoading(true);
    try {
      if (action === 'accept') {
        await requestsAPI.acceptRequest(request.id);
        toast?.success("Request accepted! Check your sessions.");
      } else if (action === 'reject') {
        if (!window.confirm("Are you sure you want to decline this request?")) {
          setLoading(false);
          return;
        }
        await requestsAPI.rejectRequest(request.id);
        toast?.success("Request declined.");
      } else if (action === 'withdraw') {
        if (!window.confirm("Are you sure you want to withdraw this request?")) {
          setLoading(false);
          return;
        }
        await requestsAPI.withdrawRequest(request.id);
        toast?.success("Request withdrawn.");
      }
      onActionComplete();
    } catch (err) {
      toast?.error(err.response?.data?.detail || `Failed to ${action} request`);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    pending: "bg-amber-50 text-amber-600 border-amber-200",
    accepted: "bg-emerald-50 text-emerald-600 border-emerald-200",
    rejected: "bg-red-50 text-red-600 border-red-200"
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4 flex-1">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-lg text-slate-500 flex-shrink-0">
          {person.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2 mb-1">
            <Link to={`/profile/${person.id}`}>
              <h3 className="text-base font-semibold text-slate-900 hover:text-primary-600 transition-colors">
                {person.name}
              </h3>
            </Link>
            <span className={`inline-flex self-start text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border ${statusColors[request.status]}`}>
              {request.status}
            </span>
          </div>
          <p className="text-sm text-slate-600 mb-2">
            {type === 'incoming' ? 'Wants to learn ' : 'You requested to learn '}
            <span className="font-medium text-slate-900">{request.skill.name}</span>
          </p>
          {request.message && (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-sm text-slate-700 italic">
              "{request.message}"
            </div>
          )}
          <div className="flex items-center gap-1 mt-2 text-xs text-slate-400">
            <Clock className="w-3 h-3" />
            {new Date(request.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>

      <div className="flex md:flex-col gap-2 mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
        {type === 'incoming' && request.status === 'pending' && (
          <>
            <button
              onClick={() => handleAction('accept')}
              disabled={loading}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-xl transition-colors shadow-sm shadow-emerald-500/20 disabled:opacity-50"
            >
              <Check className="w-4 h-4" /> Accept
            </button>
            <button
              onClick={() => handleAction('reject')}
              disabled={loading}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
            >
              <X className="w-4 h-4" /> Decline
            </button>
          </>
        )}
        
        {type === 'outgoing' && request.status === 'pending' && (
          <button
            onClick={() => handleAction('withdraw')}
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" /> Withdraw
          </button>
        )}
      </div>
    </div>
  );
};

export default RequestCard;
