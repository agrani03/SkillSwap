import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, BookOpen, Star, Calendar } from 'lucide-react';

const Landing = () => {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const trendingSkills = ['React', 'Python', 'UI Design', 'Photography', 'Music', 'Video Editing', 'Public Speaking', 'Marketing', 'Data Science'];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-primary-600 text-white p-1.5 rounded-lg font-bold text-xl leading-none">S</span>
            <span className="text-xl font-bold text-primary-600 tracking-tight">SkillSwap</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Log In</Link>
            <Link to="/signup" className="text-sm font-medium px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-sm shadow-primary-600/20">Get Started</Link>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28 text-center">
          <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight mb-6 leading-tight">
            Learn. Teach. <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">Grow Together.</span>
          </h1>
          <p className="mt-4 text-xl text-slate-600 max-w-2xl mx-auto mb-10">
            Connect with students, exchange skills, and build your future together. The peer-to-peer learning network for ambitious minds.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="w-full sm:w-auto px-8 py-4 bg-primary-600 text-white font-semibold rounded-2xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/30 text-lg">
              Get Started
            </Link>
            <Link to="/login" className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 font-semibold rounded-2xl border border-slate-200 hover:border-primary-300 hover:bg-slate-50 transition-colors text-lg">
              Browse Skills
            </Link>
          </div>
        </section>

        {/* Stats Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-y border-slate-200 bg-white">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-extrabold text-slate-900 mb-1">1200+</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Students Connected</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-slate-900 mb-1">350+</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Skills Shared</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-slate-900 mb-1">95%</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Positive Ratings</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-slate-900 mb-1">24/7</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Learning Anytime</div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center shadow-sm">
              <div className="w-16 h-16 bg-blue-50 text-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <User className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">1. Create Profile</h3>
              <p className="text-slate-500">List what you know and what you want to learn. Set your availability.</p>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center shadow-sm relative md:-top-4">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">2. Find Matches</h3>
              <p className="text-slate-500">Our AI connects you with peers who have complementary skills and goals.</p>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center shadow-sm">
              <div className="w-16 h-16 bg-amber-50 text-warning-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">3. Learn & Grow</h3>
              <p className="text-slate-500">Schedule sessions, exchange knowledge, and leave feedback to earn reputation.</p>
            </div>
          </div>
        </section>

        {/* Trending Skills */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 overflow-hidden">
          <h2 className="text-2xl font-bold text-center mb-8">Trending Skills to Exchange</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {trendingSkills.map(skill => (
              <span key={skill} className="px-5 py-2.5 bg-white border border-slate-200 rounded-full font-medium text-slate-700 hover:border-primary-400 hover:text-primary-600 transition-colors shadow-sm cursor-pointer">
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="bg-slate-900 rounded-3xl p-10 md:p-16 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary-500/20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
            
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 relative z-10">Ready to exchange skills?</h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto relative z-10 text-lg">Join hundreds of students already learning from each other on SkillSwap.</p>
            <Link to="/signup" className="inline-block px-8 py-4 bg-primary-500 hover:bg-primary-400 text-white font-bold rounded-xl transition-colors shadow-lg shadow-primary-500/30 relative z-10 text-lg">
              Join SkillSwap Today
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-slate-500 text-sm">
        <p>© 2026 SkillSwap Platform. Built for peer-to-peer learning.</p>
      </footer>
    </div>
  );
};

// Add User icon that was missing from imports
function User(props) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}

export default Landing;
