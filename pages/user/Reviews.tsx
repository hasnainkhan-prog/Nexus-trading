
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard, PakistanFlag, PrimaryButton } from '../../components/UIComponents';
import { getReviews, addReview } from '../../services/mockBackend';
import { Review } from '../../types';
import { Star } from 'lucide-react';

export const Reviews = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getReviews().then(setReviews);
  }, [showForm]); // Refresh when form closes (submitted)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const newReview: Review = {
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        userImage: user.profilePicture,
        rating,
        text,
        country: user.country,
        date: new Date().toISOString(),
        isApproved: false
    };
    
    await addReview(newReview);
    setText('');
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Academy Reviews</h1>
          <PrimaryButton onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Write a Review'}
          </PrimaryButton>
      </div>

      {showForm && (
          <GlassCard className="mb-8 p-6 border-nexus-gold/50">
              <h3 className="text-xl font-bold text-white mb-4">Share your experience</h3>
              <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                      <label className="block text-gray-400 text-sm mb-2">Rating</label>
                      <div className="flex space-x-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                type="button"
                                key={star}
                                onClick={() => setRating(star)}
                                className={`${star <= rating ? 'text-nexus-gold' : 'text-gray-600'} hover:text-nexus-goldhover transition-colors`}
                              >
                                  <Star fill={star <= rating ? "currentColor" : "none"} size={24} />
                              </button>
                          ))}
                      </div>
                  </div>
                  <div className="mb-4">
                      <label className="block text-gray-400 text-sm mb-2">Review</label>
                      <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        required
                        className="w-full bg-nexus-darker border border-white/10 rounded-lg p-3 text-white focus:border-nexus-gold focus:outline-none"
                        rows={4}
                        placeholder="Tell us about your learning experience..."
                      ></textarea>
                  </div>
                  <PrimaryButton>Submit Review</PrimaryButton>
              </form>
          </GlassCard>
      )}

      <div className="grid gap-6">
        {reviews.map((review) => (
            <GlassCard key={review.id} className="p-6">
                <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-4">
                        <img 
                            src={review.userImage || `https://ui-avatars.com/api/?name=${review.userName}`} 
                            className="w-12 h-12 rounded-full border border-white/10" 
                            alt={review.userName}
                        />
                        <div>
                            <div className="flex items-center space-x-2">
                                <h4 className="font-bold text-white">{review.userName}</h4>
                                <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded flex items-center gap-1">
                                    <PakistanFlag className="w-3 h-3" /> {review.country}
                                </span>
                            </div>
                            <div className="flex text-nexus-gold text-sm mt-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} />
                                ))}
                            </div>
                        </div>
                    </div>
                    <span className="text-xs text-gray-500">{new Date(review.date).toLocaleDateString()}</span>
                </div>
                <p className="mt-4 text-gray-300 leading-relaxed">{review.text}</p>
                {review.image && (
                    <img src={review.image} className="mt-4 rounded-lg max-h-48 object-cover" alt="Review attachment" />
                )}
            </GlassCard>
        ))}
      </div>
    </div>
  );
};
