
import React, { useEffect, useState } from 'react';
import { GlassCard } from '../../components/UIComponents';
import { getReviews, deleteReview } from '../../services/mockBackend';
import { Review } from '../../types';
import { Trash2, Star } from 'lucide-react';

export const AdminReviews = () => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const refresh = () => getReviews().then(setReviews);
    useEffect(() => { refresh(); }, []);

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-6">Manage Reviews</h2>
            <div className="space-y-4">
                {reviews.length === 0 && <p className="text-gray-500">No reviews found.</p>}
                {reviews.map(r => (
                    <GlassCard key={r.id} className="p-4 flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-white">{r.userName}</span>
                                <div className="flex text-nexus-gold text-xs">
                                    {[...Array(5)].map((_,i) => <Star key={i} size={10} fill={i<r.rating?"currentColor":"none"} />)}
                                </div>
                            </div>
                            <p className="text-sm text-gray-400">"{r.text}"</p>
                        </div>
                        <button onClick={async()=>{if(window.confirm('Delete review?')){await deleteReview(r.id); refresh();}}} className="text-red-400 hover:text-red-300">
                            <Trash2 size={18}/>
                        </button>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};
