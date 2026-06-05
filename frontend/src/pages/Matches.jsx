import React, { useState, useEffect } from 'react';
import { matchesAPI } from '../api/matches';
import { requestsAPI } from '../api/requests';
import MatchCard from '../components/cards/MatchCard';
import EmptyState from '../components/common/EmptyState';
import { useToast } from '../hooks/useToast';
import { Sparkles, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Matches = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMatches = async () => {
    try {
      const data = await matchesAPI.getMatches();
      setMatches(data.matches || []);
    } catch (err) {
      toast?.error("Failed to load matches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await matchesAPI.refreshMatches();
      setMatches(data.matches || []);
      toast?.success("Matches refreshed!");
    } catch (err) {
      toast?.error("Failed to refresh matches");
    } finally {
      setRefreshing(false);
    }
  };

  const handleConnect = async (targetUser) => {
    try {
      await requestsAPI.sendRequest({
        receiver_id: targetUser.id,
        skill_id: user.learn_skills[0]?.id || 1, 
        message: `Hi! SkillSwap suggested we'd be a great match for skill exchange.`
      });
      toast?.success(`Connection request sent to ${targetUser.name}`);
    } catch (err) {
      toast?.error(err.response?.data?.detail || "Failed to send request");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/30 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary-500/20 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-primary-300 font-semibold text-sm tracking-wider uppercase mb-2">
            <Sparkles className="w-4 h-4" /> AI Matchmaker
          </div>
          <h1 className="text-3xl font-bold mb-2">Your Perfect Learning Partners</h1>
          <p className="text-slate-400 max-w-xl">
            We've analyzed your skills, goals, and availability to find students who can teach what you want to learn, and want to learn what you can teach.
          </p>
        </div>
        
        <button 
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="relative z-10 flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Matches
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="h-80 bg-slate-200 animate-pulse rounded-3xl"></div>
          ))}
        </div>
      ) : matches.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map(match => (
            <MatchCard key={match.id} match={match} onConnect={handleConnect} />
          ))}
        </div>
      ) : (
        <EmptyState 
          icon={Sparkles}
          title="No matches found right now"
          description="Try updating your profile with more skills or expanding your availability to find more matches."
          actionLabel="Update Profile"
          onAction={() => window.location.href = '/profile/me'}
        />
      )}
    </div>
  );
};

export default Matches;
