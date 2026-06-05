import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sessionsAPI } from '../api/sessions';
import { feedbackAPI } from '../api/feedback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import StarRating from '../components/common/StarRating';

const Feedback = () => {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  const feedbackTags = ['Clear Explanations', 'Patient', 'Punctual', 'Knowledgeable', 'Friendly', 'Prepared'];

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const data = await sessionsAPI.getSession(sessionId);
        setSession(data);
      } catch (err) {
        toast?.error("Failed to load session details");
        navigate('/sessions');
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId]);

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast?.error("Please provide a rating");
      return;
    }
    
    setSubmitting(true);
    try {
      const isTeacher = session.teacher_id === user.id;
      const revieweeId = isTeacher ? session.learner_id : session.teacher_id;
      
      await feedbackAPI.submitFeedback({
        session_id: parseInt(sessionId),
        reviewee_id: revieweeId,
        rating,
        comment,
        tags: selectedTags.join(',')
      });
      
      toast?.success("Feedback submitted successfully!");
      navigate('/sessions');
    } catch (err) {
      toast?.error(err.response?.data?.detail || "Failed to submit feedback");
      setSubmitting(false);
    }
  };

  if (loading) return <div className="animate-pulse max-w-xl mx-auto h-96 bg-slate-200 rounded-3xl"></div>;

  const isTeacher = session.teacher_id === user.id;
  const otherPerson = isTeacher ? session.learner : session.teacher;

  return (
    <div className="max-w-xl mx-auto animate-fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-10 shadow-sm text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Rate your session</h1>
        <p className="text-slate-500 mb-8">How was your learning experience with {otherPerson.name}?</p>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="flex flex-col items-center">
            <StarRating value={rating} onChange={setRating} size="xl" />
            <p className="mt-4 text-sm font-medium text-amber-600 h-5">
              {rating === 1 && "Poor"}
              {rating === 2 && "Fair"}
              {rating === 3 && "Good"}
              {rating === 4 && "Very Good"}
              {rating === 5 && "Excellent"}
            </p>
          </div>

          <div className="text-left">
            <label className="block text-sm font-medium text-slate-700 mb-3 text-center">What stood out?</label>
            <div className="flex flex-wrap justify-center gap-2">
              {feedbackTags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedTags.includes(tag) 
                      ? 'bg-amber-100 text-amber-700 border-2 border-amber-300' 
                      : 'bg-white text-slate-600 border-2 border-slate-200 hover:border-amber-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="text-left">
            <label className="block text-sm font-medium text-slate-700 mb-2">Additional comments (optional)</label>
            <textarea
              rows="4"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Leave a review to help others know what to expect..."
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-amber-500 focus:border-amber-500 bg-slate-50 resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting || rating === 0}
            className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors shadow-lg shadow-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Feedback;
