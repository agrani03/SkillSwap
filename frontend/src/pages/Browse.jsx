import React, { useState, useEffect } from 'react';
import { usersAPI } from '../api/users';
import { requestsAPI } from '../api/requests';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import UserCard from '../components/cards/UserCard';
import { Filter, Search } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';

const Browse = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [skillQuery, setSkillQuery] = useState('');
  const [branch, setBranch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (skillQuery) params.skill = skillQuery;
      if (branch) params.branch = branch;
      
      const data = await usersAPI.getUsers(params);
      // Filter out self
      setUsers(data.filter(u => u.id !== user.id));
    } catch (err) {
      toast?.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search slightly
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [skillQuery, branch]);

  const handleConnect = async (targetUser) => {
    try {
      // Find a skill the target user teaches that we might want to learn
      const targetSkill = targetUser.teach_skills?.[0]?.id || 1; 
      
      await requestsAPI.sendRequest({
        receiver_id: targetUser.id,
        skill_id: targetSkill,
        message: `Hi ${targetUser.name}, I found your profile in Browse and would love to learn from you.`
      });
      toast?.success(`Connection request sent to ${targetUser.name}`);
      
      // We could mark them as connected locally to disable button, but keeping it simple for now.
    } catch (err) {
      toast?.error(err.response?.data?.detail || "Failed to send request");
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 animate-fade-in">
      {/* Sidebar Filters */}
      <div className="w-full md:w-64 flex-shrink-0 space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2 mb-4 font-semibold text-slate-900 border-b border-slate-100 pb-3">
            <Filter className="w-4 h-4" /> Filters
          </div>

          <div className="space-y-5 text-sm">
            <div>
              <label className="block text-slate-600 font-medium mb-1.5">Branch</label>
              <select 
                value={branch} onChange={(e) => setBranch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 outline-none focus:border-primary-500"
              >
                <option value="">All Branches</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">IT</option>
                <option value="Electronics">Electronics</option>
                <option value="Design">Design</option>
                <option value="Business">Business</option>
              </select>
            </div>
            
            <button 
              onClick={() => { setBranch(''); setSkillQuery(''); }}
              className="w-full py-2 text-primary-600 font-medium hover:bg-primary-50 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200">
          <h1 className="text-xl font-bold text-slate-900">Browse Students</h1>
          
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by skill name..." 
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : users.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(u => (
              <UserCard key={u.id} user={u} onConnect={handleConnect} />
            ))}
          </div>
        ) : (
          <EmptyState 
            icon={Search}
            title="No students found"
            description="Try adjusting your filters or searching for a different skill."
            actionLabel="Clear Filters"
            onAction={() => { setBranch(''); setSkillQuery(''); }}
          />
        )}
      </div>
    </div>
  );
};

export default Browse;
