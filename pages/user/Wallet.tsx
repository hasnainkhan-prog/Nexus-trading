
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard, PrimaryButton, InputField } from '../../components/UIComponents';
import { getWalletHistory, requestWithdrawal } from '../../services/mockBackend';
import { WalletTransaction, WithdrawalMethod, WithdrawalRequest } from '../../types';
import { ArrowDownLeft, ArrowUpRight, ShoppingBag, Gift, RefreshCw, Copy, Users, CheckCircle } from 'lucide-react';

export const Wallet = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<WalletTransaction[]>([]);
  
  // Withdrawal State
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState<WithdrawalMethod>(WithdrawalMethod.EASYPAISA);
  const [withdrawDetails, setWithdrawDetails] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user) getWalletHistory(user.id).then(setHistory);
  }, [user]);

  const handleWithdraw = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!user) return;
      const amt = Number(withdrawAmount);
      if(amt > user.walletBalance) { setMsg("Insufficient Balance"); return; }
      setLoading(true);
      try {
           const req: WithdrawalRequest = { id: '', userId: user.id, userName: user.name, method: withdrawMethod, amount: amt, details: withdrawDetails, status: 'PENDING', date: new Date().toISOString(), source: 'WALLET' };
           await requestWithdrawal(req);
           setMsg("Request submitted");
           setShowWithdraw(false);
      } catch (err: any) { setMsg(err.message); } finally { setLoading(false); }
  };

  const getIcon = (type: string) => {
      switch(type) {
          case 'DEPOSIT': return <ArrowDownLeft className="text-green-400" />;
          case 'WITHDRAWAL': return <ArrowUpRight className="text-red-400" />;
          case 'SPEND': return <ShoppingBag className="text-blue-400" />;
          case 'REWARD': return <Gift className="text-nexus-gold" />;
          default: return <RefreshCw className="text-gray-400" />;
      }
  };

  const inviteProgress = user ? (user.referralStats.invited / 15) * 100 : 0;
  const purchaseProgress = user ? (user.referralStats.purchased / 5) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">My Wallet</h1>
        <PrimaryButton onClick={() => setShowWithdraw(true)}>Withdraw Funds</PrimaryButton>
      </div>

      {/* Balance Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="p-8 bg-gradient-to-r from-nexus-gold/20 to-transparent border-nexus-gold/30">
            <div className="flex flex-col justify-between h-full">
                <div>
                    <p className="text-nexus-gold uppercase tracking-widest text-sm font-semibold mb-2">Total Balance</p>
                    <h2 className="text-5xl font-bold text-white">${user?.walletBalance.toFixed(2)}</h2>
                </div>
                <p className="text-gray-400 text-xs mt-4">Funds available for Course purchases or Withdrawal.</p>
            </div>
          </GlassCard>

          {/* Referral Stats */}
          <GlassCard className="p-6">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Gift size={18} className="text-nexus-gold"/> Referral Bonus ($50)</h3>
              <div className="space-y-4">
                  <div>
                      <div className="flex justify-between text-xs text-gray-400 mb-1"><span>Invited (Goal: 15)</span><span>{user?.referralStats.invited}/15</span></div>
                      <div className="w-full bg-gray-700 h-2 rounded-full"><div className="bg-blue-500 h-2 rounded-full" style={{width: `${Math.min(inviteProgress, 100)}%`}}></div></div>
                  </div>
                  <div>
                      <div className="flex justify-between text-xs text-gray-400 mb-1"><span>Purchased (Goal: 5)</span><span>{user?.referralStats.purchased}/5</span></div>
                      <div className="w-full bg-gray-700 h-2 rounded-full"><div className="bg-green-500 h-2 rounded-full" style={{width: `${Math.min(purchaseProgress, 100)}%`}}></div></div>
                  </div>
                  {user?.referralStats.rewardClaimed ? 
                      <div className="text-green-400 text-xs font-bold bg-green-500/10 p-2 rounded text-center">Reward Claimed!</div> : 
                      <div className="text-gray-500 text-xs text-center">Reward unlocks automatically when goals are met.</div>
                  }
              </div>
          </GlassCard>
      </div>

      {showWithdraw && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <GlassCard className="max-w-md w-full p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Withdraw from Wallet</h3>
                  <form onSubmit={handleWithdraw} className="space-y-3">
                      <InputField label="Amount" type="number" value={withdrawAmount} onChange={(e:any) => setWithdrawAmount(e.target.value)} required />
                      <div className="grid grid-cols-2 gap-2">
                           {['EASYPAISA', 'JAZZCASH', 'BANK', 'CRYPTO'].map(m => (
                               <button type="button" key={m} onClick={()=>setWithdrawMethod(m as any)} className={`p-2 text-xs border rounded ${withdrawMethod===m ? 'bg-nexus-gold text-nexus-darker' : 'text-gray-400'}`}>{m}</button>
                           ))}
                      </div>
                      <InputField label="Account Info" onChange={(e:any) => setWithdrawDetails({...withdrawDetails, info: e.target.value})} required />
                      <PrimaryButton type="submit" className="w-full" disabled={loading}>Submit</PrimaryButton>
                      <button type="button" onClick={()=>setShowWithdraw(false)} className="w-full text-center text-gray-400 text-sm mt-2">Cancel</button>
                  </form>
              </GlassCard>
          </div>
      )}

      <h3 className="text-xl font-bold text-white mt-8">Transaction History</h3>
      <GlassCard className="overflow-hidden">
          <table className="w-full text-sm text-left">
              <thead className="bg-white/5 text-gray-400"><tr><th className="px-6 py-3">Type</th><th className="px-6 py-3">Desc</th><th className="px-6 py-3">Amount</th><th className="px-6 py-3">Status</th></tr></thead>
              <tbody className="divide-y divide-white/10">
                  {history.map(tx => (
                      <tr key={tx.id}>
                          <td className="px-6 py-4 flex items-center gap-2">{getIcon(tx.type)} <span>{tx.type}</span></td>
                          <td className="px-6 py-4 text-gray-400">{tx.description}</td>
                          <td className={`px-6 py-4 font-bold ${['DEPOSIT','REWARD'].includes(tx.type) ? 'text-green-400' : 'text-red-400'}`}>${tx.amount}</td>
                          <td className="px-6 py-4">{tx.status}</td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </GlassCard>
    </div>
  );
};
