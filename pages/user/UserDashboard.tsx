
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard, PakistanFlag } from '../../components/UIComponents';
import { getSignals, getReviews, seedDatabase } from '../../services/mockBackend';
import { Review } from '../../types';
import { Star, TrendingUp, BookOpen, MessageSquare, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';

export const UserDashboard = () => {
  const { user } = useAuth();
  const [activeSignals, setActiveSignals] = useState(0);
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    // Attempt to seed database when user lands on dashboard.
    // This will only work if the user is authenticated (which they are here).
    seedDatabase(); 

    const fetchData = async () => {
      const signals = await getSignals();
      setActiveSignals(signals.filter(s => s.status === 'ACTIVE').length);
      // FIX: Safely access length
      if (user) {
          setEnrolledCount((user.coursesEnrolled || []).length);
      }
      const allReviews = await getReviews();
      setReviews(allReviews); 
    };
    fetchData();
  }, [user]);

  return (
    <div className="space-y-8 overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome back, <span className="text-nexus-gold">{user?.name}</span></h1>
          <p className="text-gray-400 mt-1">Here is your trading overview for today.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
            <div className="mt-4 md:mt-0 flex items-center space-x-2 bg-nexus-darker px-4 py-2 rounded-full border border-white/10">
                <PakistanFlag />
                <span className="text-sm text-gray-300">Region: Pakistan</span>
            </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6 flex items-center space-x-4">
          <div className="p-4 bg-nexus-gold/10 rounded-full text-nexus-gold"><BookOpen size={24} /></div>
          <div><p className="text-gray-400 text-sm">My Courses</p><p className="text-2xl font-bold text-white">{enrolledCount} <span className="text-xs font-normal text-gray-500">Enrolled</span></p></div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center space-x-4">
          <div className="p-4 bg-blue-500/10 rounded-full text-blue-400"><TrendingUp size={24} /></div>
          <div><p className="text-gray-400 text-sm">Active Signals</p><p className="text-2xl font-bold text-white">{activeSignals} <span className="text-xs font-normal text-gray-500">Live Now</span></p></div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center space-x-4">
          <div className="p-4 bg-purple-500/10 rounded-full text-purple-400"><MessageSquare size={24} /></div>
          <div><p className="text-gray-400 text-sm">Nexus AI</p><p className="text-2xl font-bold text-white">Active <span className="text-xs font-normal text-gray-500">Assistant</span></p></div>
        </GlassCard>
      </div>

      {/* Reviews Slider */}
      <div className="space-y-4">
          <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">What Traders Say</h2>
              <Link to="/user/reviews" className="text-nexus-gold text-sm hover:underline">View All</Link>
          </div>
          <div className="relative w-full overflow-hidden mask-linear-fade">
              <div className="flex w-max animate-scroll hover:pause gap-6">
                  {[...reviews, ...reviews].map((review, i) => (
                      <GlassCard key={`${review.id}-${i}`} className="w-80 p-6 flex-shrink-0 border-nexus-gold/20">
                           <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <img src={review.userImage} className="w-10 h-10 rounded-full border border-nexus-gold/50" alt="User"/>
                                    <div>
                                        <h4 className="font-bold text-white text-sm truncate w-32">{review.userName}</h4>
                                        <div className="flex text-nexus-gold text-xs">
                                            {[...Array(5)].map((_, starI) => (
                                                <Star key={starI} size={10} fill={starI < Math.round(review.rating) ? "currentColor" : "none"} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <PakistanFlag className="w-4 h-4 opacity-70" />
                            </div>
                            <p className="text-gray-300 text-sm italic line-clamp-3">"{review.text}"</p>
                      </GlassCard>
                  ))}
              </div>
          </div>
      </div>
    </div>
  );
};
