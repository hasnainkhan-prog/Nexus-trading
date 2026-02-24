
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard } from '../../components/UIComponents';
import { Copy, Users, CheckCircle, Gift } from 'lucide-react';

export const Referrals = () => {
  const { user } = useAuth();
  
  if (!user) return null;

  const copyLink = () => {
      navigator.clipboard.writeText(`https://nexus-trading.com/signup?ref=${user.referralCode}`);
      alert("Referral link copied!");
  };

  const inviteProgress = (user.referralStats.invited / 15) * 100;
  const purchaseProgress = (user.referralStats.purchased / 5) * 100;

  return (
    <div className="space-y-8">
        <h1 className="text-3xl font-bold text-white">Partner Program</h1>

        {/* Hero Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <GlassCard className="p-8 bg-gradient-to-br from-nexus-gold/10 to-transparent border-nexus-gold/30">
                <h2 className="text-2xl font-bold text-nexus-gold mb-2">Invite & Earn $50</h2>
                <p className="text-gray-300 mb-6">Complete the milestone to unlock instant rewards.</p>
                
                <div className="bg-nexus-darker p-4 rounded-lg border border-white/10 flex justify-between items-center">
                    <div className="truncate text-gray-400 text-sm mr-4">
                        nexus-trading.com/signup?ref=<span className="text-white font-mono">{user.referralCode}</span>
                    </div>
                    <button onClick={copyLink} className="p-2 hover:text-nexus-gold text-white"><Copy size={18} /></button>
                </div>
            </GlassCard>

            <GlassCard className="p-8">
                <h3 className="text-lg font-bold text-white mb-4">Milestone Progress</h3>
                
                <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Total Invites</span>
                        <span className="text-white">{user.referralStats.invited} / 15</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${Math.min(inviteProgress, 100)}%` }}></div>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Course Purchases</span>
                        <span className="text-white">{user.referralStats.purchased} / 5</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${Math.min(purchaseProgress, 100)}%` }}></div>
                    </div>
                </div>

                {user.referralStats.rewardClaimed ? (
                    <div className="flex items-center text-green-400 text-sm font-bold bg-green-500/10 p-3 rounded">
                        <CheckCircle size={16} className="mr-2" /> Reward Claimed ($50)
                    </div>
                ) : (
                    <div className="flex items-center text-nexus-gold text-sm font-bold bg-nexus-gold/10 p-3 rounded">
                        <Gift size={16} className="mr-2" /> Reward Pending
                    </div>
                )}
            </GlassCard>
        </div>

        <GlassCard className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">How it works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-nexus-gold mb-3">
                        <Copy />
                    </div>
                    <h4 className="font-bold text-white">1. Share Link</h4>
                    <p className="text-sm text-gray-400 mt-2">Copy your unique referral link and share it with your friends or community.</p>
                </div>
                <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-nexus-gold mb-3">
                        <Users />
                    </div>
                    <h4 className="font-bold text-white">2. They Join</h4>
                    <p className="text-sm text-gray-400 mt-2">When they sign up using your link, they are added to your referral list.</p>
                </div>
                <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-nexus-gold mb-3">
                        <Gift />
                    </div>
                    <h4 className="font-bold text-white">3. You Earn</h4>
                    <p className="text-sm text-gray-400 mt-2">Once 15 people join and 5 buy a course, you instantly get $50.</p>
                </div>
            </div>
        </GlassCard>
    </div>
  );
};
