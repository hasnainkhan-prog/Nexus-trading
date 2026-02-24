
import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard, PrimaryButton, StatusBadge, InputField, HighRiskAlert, RiskDisclaimerFooter } from '../../components/UIComponents';
import { getInvestmentPlans, getRealtimeInvestments, createInvestment, requestWithdrawal, getWithdrawals, getPaymentSettings } from '../../services/mockBackend';
import { InvestmentPlan, UserInvestment, WithdrawalMethod, WithdrawalRequest, PaymentSettings } from '../../types';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownLeft, Clock, DollarSign, Activity, ShieldCheck, PieChart, CheckCircle2, AlertTriangle, X, Upload, Plus } from 'lucide-react';

export const Investments = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'plans' | 'withdraw' | 'history'>('dashboard');
  const [plans, setPlans] = useState<InvestmentPlan[]>([]);
  const [myInvestments, setMyInvestments] = useState<UserInvestment[]>([]);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings | null>(null);
  const [withdrawHistory, setWithdrawHistory] = useState<WithdrawalRequest[]>([]);
  
  // Single Frame Investment Form State
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [showInvestmentModal, setShowInvestmentModal] = useState(false);
  const [investmentForm, setInvestmentForm] = useState({ amount: '', method: 'easypaisa', transactionRef: '', notes: '', screenshotUrl: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Withdrawal State
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState<WithdrawalMethod>(WithdrawalMethod.EASYPAISA);
  const [withdrawDetails, setWithdrawDetails] = useState<any>({});
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [withdrawMsg, setWithdrawMsg] = useState('');

  useEffect(() => {
    if(user) {
        getInvestmentPlans().then(setPlans);
        getPaymentSettings().then(setPaymentSettings);
        const unsubscribe = getRealtimeInvestments(user.id, (data) => setMyInvestments(data.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())));
        getWithdrawals(user.id).then(list => setWithdrawHistory(list.filter(w => w.source === 'INVESTMENT').reverse()));
        return () => unsubscribe(); 
    }
  }, [user]);

  // Calculations
  const totalInvested = myInvestments.reduce((sum, inv) => sum + (inv.amount || 0), 0);
  const totalProfit = myInvestments.reduce((sum, inv) => sum + (inv.profit || 0), 0);
  const totalFees = myInvestments.reduce((sum, inv) => sum + (inv.companyFee || 0), 0);
  const totalWithdrawn = myInvestments.reduce((sum, inv) => sum + (inv.withdrawn || 0), 0);
  const netBalance = Math.max(0, totalInvested + totalProfit - totalFees - totalWithdrawn); 
  const roiPercentage = totalInvested > 0 ? ((totalProfit - totalFees) / totalInvested) * 100 : 0;

  const openInvestmentModal = (plan: InvestmentPlan) => {
      setSelectedPlan(plan);
      setInvestmentForm({ amount: plan.minDeposit.toString(), method: 'easypaisa', transactionRef: '', notes: '', screenshotUrl: '' });
      setShowInvestmentModal(true); setError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setInvestmentForm(prev => ({ ...prev, screenshotUrl: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const submitInvestment = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!user || !selectedPlan) return;
      const amt = Number(investmentForm.amount);
      if(amt < selectedPlan.minDeposit) { setError(`Minimum investment for ${selectedPlan.name} is $${selectedPlan.minDeposit}`); return; }
      if(!investmentForm.transactionRef || !investmentForm.screenshotUrl) { setError("Please provide Transaction ID and Screenshot proof."); return; }
      setLoading(true);
      try {
          await createInvestment(user.id, selectedPlan.id, amt, investmentForm.transactionRef, investmentForm.method, investmentForm.screenshotUrl, investmentForm.notes);
          alert("Investment request submitted successfully! Waiting for Admin Approval.");
          setShowInvestmentModal(false); setActiveTab('dashboard');
      } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const submitWithdrawal = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!user) return;
      const wAmt = Number(withdrawAmount);
      if(wAmt <= 0 || wAmt > netBalance) { setWithdrawMsg('Invalid Amount or Insufficient Balance'); return; }
      setWithdrawLoading(true);
      try {
           const req: WithdrawalRequest = { id: '', userId: user.id, userName: user.name, method: withdrawMethod, amount: wAmt, details: withdrawDetails, status: 'PENDING', date: new Date().toISOString(), source: 'INVESTMENT' };
          await requestWithdrawal(req);
          setWithdrawMsg("Withdrawal request submitted.");
          setWithdrawAmount('');
          getWithdrawals(user.id).then(list => setWithdrawHistory(list.filter(w => w.source === 'INVESTMENT').reverse()));
      } catch (err: any) { setWithdrawMsg(err.message); } finally { setWithdrawLoading(false); }
  };

  const getAdminPaymentDetails = () => {
      if(!paymentSettings) return null;
      const key = investmentForm.method as keyof PaymentSettings;
      const setting = paymentSettings[key];
      if(!setting || !setting.enabled) return <div className="text-red-400 text-sm mt-2">Method unavailable.</div>;
      return (
          <div className="bg-nexus-darker/50 border border-white/10 rounded-lg p-4 mt-2 mb-4">
              <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck size={16} className="text-nexus-gold" />
                  <p className="text-xs font-bold text-gray-400 uppercase">Secure Payment Gateway</p>
              </div>
              
              {'bankName' in setting && (
                  <div className="space-y-2 text-sm">
                      <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-gray-400">Bank Name</span>
                          <span className="text-white font-medium">{setting.bankName}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-gray-400">Account Title</span>
                          <span className="text-white font-medium">{setting.accountTitle}</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-400">Account No</span>
                          <span className="text-nexus-gold font-mono font-bold tracking-wider">{setting.accountNumber}</span>
                      </div>
                  </div>
              )}
              
              {'address' in setting && (
                  <div className="text-sm">
                      <p className="text-gray-400 mb-1">TRC20 Wallet Address:</p>
                      <div className="bg-black/30 p-2 rounded text-nexus-gold font-mono text-xs break-all border border-white/5">
                          {setting.address}
                      </div>
                  </div>
              )}
              
              {'number' in setting && (
                  <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Account Number</span>
                      <span className="text-nexus-gold font-bold text-lg">{setting.number}</span>
                  </div>
              )}
              
              <p className="text-[10px] text-gray-500 mt-3 italic text-center">{setting.instructions}</p>
          </div>
      );
  };

  const getRiskColor = (level: string) => {
      switch(level.toLowerCase()) {
          case 'low': return 'text-green-400 border-green-500/30 bg-green-500/10';
          case 'medium': return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10';
          case 'high': return 'text-red-400 border-red-500/30 bg-red-500/10';
          default: return 'text-gray-400';
      }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
          <div>
              <h1 className="text-3xl font-bold text-white">Investment <span className="text-nexus-gold">Hub</span></h1>
              <p className="text-gray-400 text-sm mt-1">Manage your capital, track growth, and withdraw profits.</p>
          </div>
          
          {/* Navigation Tabs */}
          <div className="bg-white/5 p-1 rounded-xl flex">
              {[
                  {id: 'dashboard', label: 'Overview', icon: PieChart},
                  {id: 'plans', label: 'New Plan', icon: Plus},
                  {id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight},
                  {id: 'history', label: 'History', icon: Clock}
              ].map(tab => (
                  <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
                        activeTab === tab.id 
                        ? 'bg-nexus-gold text-nexus-darker shadow-lg' 
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                      <tab.icon size={16} />
                      <span className="hidden md:inline">{tab.label}</span>
                  </button>
              ))}
          </div>
      </div>

      <HighRiskAlert />

      {activeTab === 'dashboard' && (
          <div className="space-y-6">
              {/* Hero Portfolio Card */}
              <GlassCard className="p-8 relative overflow-hidden border-t border-t-white/10 bg-gradient-to-br from-nexus-darker via-nexus-dark to-black">
                  <div className="absolute top-0 right-0 p-32 bg-nexus-gold/5 rounded-full blur-[80px] -mr-16 -mt-16"></div>
                  
                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                          <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">Net Portfolio Value</p>
                          <div className="flex items-baseline gap-2">
                              <h2 className="text-5xl font-bold text-white">${netBalance.toFixed(2)}</h2>
                              <span className={`text-sm font-bold px-2 py-1 rounded ${totalProfit >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                  {totalProfit >= 0 ? '+' : ''}{roiPercentage.toFixed(1)}% ROI
                              </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-2">Available for withdrawal or reinvestment.</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                              <div className="flex items-center gap-2 text-gray-400 mb-1">
                                  <Wallet size={14} /> <span className="text-xs uppercase">Total Invested</span>
                              </div>
                              <p className="text-xl font-bold text-white">${totalInvested.toLocaleString()}</p>
                          </div>
                          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                              <div className="flex items-center gap-2 text-gray-400 mb-1">
                                  <Activity size={14} /> <span className="text-xs uppercase">Lifetime Profit</span>
                              </div>
                              <p className={`text-xl font-bold ${totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  {totalProfit >= 0 ? '+' : ''}${totalProfit.toLocaleString()}
                              </p>
                          </div>
                          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                              <div className="flex items-center gap-2 text-gray-400 mb-1">
                                  <ArrowUpRight size={14} /> <span className="text-xs uppercase">Withdrawn</span>
                              </div>
                              <p className="text-xl font-bold text-white">${totalWithdrawn.toLocaleString()}</p>
                          </div>
                          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                              <div className="flex items-center gap-2 text-gray-400 mb-1">
                                  <ShieldCheck size={14} /> <span className="text-xs uppercase">Fees Paid</span>
                              </div>
                              <p className="text-xl font-bold text-red-300">-${totalFees.toLocaleString()}</p>
                          </div>
                      </div>
                  </div>
              </GlassCard>

              <div className="flex items-center justify-between mt-8 mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2"><Activity className="text-nexus-gold" size={20}/> Active Portfolios</h3>
                  <button onClick={() => setActiveTab('plans')} className="text-xs text-nexus-gold hover:underline">Add New Investment</button>
              </div>

              <div className="grid gap-4">
                  {myInvestments.map(inv => {
                      const profitPercent = inv.amount > 0 ? (inv.profit / inv.amount) * 100 : 0;
                      return (
                          <GlassCard key={inv.id} className="p-6 border-l-4 border-nexus-gold group hover:bg-white/5 transition-all">
                              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                  <div className="flex-1">
                                      <div className="flex items-center gap-3">
                                          <h4 className="font-bold text-lg text-white">{inv.planName}</h4>
                                          <StatusBadge status={inv.status} />
                                      </div>
                                      <p className="text-xs text-gray-500 mt-1">Started: {new Date(inv.date).toLocaleDateString()}</p>
                                  </div>
                                  
                                  <div className="flex items-center gap-8 text-right">
                                      <div>
                                          <p className="text-xs text-gray-400 uppercase font-bold">Capital</p>
                                          <p className="text-white font-mono">${inv.amount}</p>
                                      </div>
                                      <div>
                                          <p className="text-xs text-gray-400 uppercase font-bold">Profit/Loss</p>
                                          <p className={`font-mono font-bold ${inv.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                              {inv.profit >= 0 ? '+' : ''}${inv.profit.toFixed(2)}
                                          </p>
                                      </div>
                                  </div>
                              </div>
                              
                              {/* Simple Profit Visualizer */}
                              {inv.status === 'approved' && (
                                  <div className="mt-4 pt-4 border-t border-white/5">
                                      <div className="flex justify-between text-xs mb-1">
                                          <span className="text-gray-500">Growth Tracking</span>
                                          <span className={profitPercent >= 0 ? 'text-green-400' : 'text-red-400'}>{profitPercent.toFixed(2)}%</span>
                                      </div>
                                      <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
                                          <div 
                                            className={`h-full rounded-full ${profitPercent >= 0 ? 'bg-green-500' : 'bg-red-500'}`} 
                                            style={{width: `${Math.min(Math.abs(profitPercent), 100)}%`}}
                                          ></div>
                                      </div>
                                  </div>
                              )}
                          </GlassCard>
                      );
                  })}
                  {myInvestments.length === 0 && (
                      <div className="text-center py-12 bg-white/5 rounded-xl border border-dashed border-white/10">
                          <DollarSign className="mx-auto text-gray-600 mb-3" size={32} />
                          <p className="text-gray-400">No active investments found.</p>
                          <PrimaryButton className="mt-4" onClick={() => setActiveTab('plans')}>Start Investing</PrimaryButton>
                      </div>
                  )}
              </div>
          </div>
      )}

      {activeTab === 'plans' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan, idx) => (
                  <GlassCard key={plan.id} className="relative p-6 flex flex-col hover:border-nexus-gold/50 transition-all duration-300 group overflow-hidden">
                      {idx === 1 && (
                          <div className="absolute top-0 right-0 bg-nexus-gold text-black text-[10px] font-bold px-3 py-1 rounded-bl-lg z-10">
                              RECOMMENDED
                          </div>
                      )}
                      
                      <div className="mb-4">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-wider ${getRiskColor(plan.riskLevel)}`}>
                              {plan.riskLevel} Risk
                          </span>
                      </div>

                      <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-nexus-gold transition-colors">{plan.name}</h3>
                      <p className="text-gray-400 text-sm h-10 line-clamp-2">{plan.description}</p>
                      
                      <div className="my-6 space-y-3">
                          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                              <span className="text-gray-500">Min Deposit</span>
                              <span className="text-white font-bold">${plan.minDeposit}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                              <span className="text-gray-500">Est. Returns</span>
                              <span className="text-nexus-gold font-bold">{plan.expectedReturnRange}</span>
                          </div>
                      </div>

                      <ul className="space-y-2 mb-6">
                          {plan.features.map((feat, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-gray-300">
                                  <CheckCircle2 size={14} className="text-nexus-gold mt-0.5 shrink-0" />
                                  {feat}
                              </li>
                          ))}
                      </ul>

                      <div className="mt-auto">
                          <PrimaryButton className="w-full" onClick={() => openInvestmentModal(plan)}>
                              Start Plan
                          </PrimaryButton>
                      </div>
                  </GlassCard>
              ))}
          </div>
      )}

      {activeTab === 'withdraw' && (
          <div className="max-w-xl mx-auto">
              <GlassCard className="p-8 border-nexus-gold/20">
                  <div className="text-center mb-8">
                      <div className="w-16 h-16 bg-nexus-gold/10 rounded-full flex items-center justify-center mx-auto mb-4 text-nexus-gold">
                          <ArrowUpRight size={32} />
                      </div>
                      <h3 className="text-2xl font-bold text-white">Withdraw Funds</h3>
                      <p className="text-gray-400 text-sm mt-2">Transfer profits to your preferred account.</p>
                  </div>

                  <div className="bg-nexus-darker/50 p-4 rounded-xl border border-white/10 mb-6 flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Available to Withdraw</span>
                      <span className="text-white font-bold text-xl">${netBalance.toFixed(2)}</span>
                  </div>
                  
                  {withdrawMsg && (
                      <div className={`p-4 rounded-lg mb-6 flex items-start gap-3 text-sm ${withdrawMsg.includes('submitted') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                          {withdrawMsg.includes('submitted') ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                          {withdrawMsg}
                      </div>
                  )}
                  
                  <form onSubmit={submitWithdrawal}>
                       <InputField 
                            label="Amount to Withdraw ($)" 
                            type="number" 
                            value={withdrawAmount} 
                            onChange={(e: any) => setWithdrawAmount(e.target.value)} 
                            required 
                            placeholder="Enter amount (e.g. 500)"
                       />
                       
                       <div className="mb-6">
                           <label className="text-sm font-medium text-gray-300 block mb-3">Payout Method</label>
                           <div className="grid grid-cols-2 gap-3">
                               {['BANK', 'EASYPAISA', 'JAZZCASH', 'CRYPTO'].map(m => (
                                   <button 
                                        type="button" 
                                        key={m} 
                                        onClick={() => setWithdrawMethod(m as any)} 
                                        className={`p-3 rounded-lg text-xs font-bold border transition-all ${
                                            withdrawMethod === m 
                                            ? 'bg-nexus-gold text-nexus-darker border-nexus-gold shadow-md' 
                                            : 'border-white/10 text-gray-500 hover:border-white/30 hover:text-white'
                                        }`}
                                    >
                                       {m}
                                   </button>
                               ))}
                           </div>
                       </div>
                       
                       <InputField 
                            label="Account Details" 
                            placeholder="Bank Name, Account Number, or Wallet Address"
                            onChange={(e: any) => setWithdrawDetails({...withdrawDetails, info: e.target.value})} 
                            required 
                       />
                       
                       <PrimaryButton type="submit" className="w-full mt-6 py-4 text-lg" disabled={withdrawLoading}>
                           {withdrawLoading ? 'Processing Request...' : 'Confirm Withdrawal'}
                       </PrimaryButton>
                  </form>
              </GlassCard>
          </div>
      )}

      {activeTab === 'history' && (
          <div className="space-y-4">
              <h3 className="text-xl font-bold text-white mb-6">Transaction History</h3>
              {withdrawHistory.length === 0 && <p className="text-gray-500">No withdrawal history found.</p>}
              <div className="grid gap-3">
                  {withdrawHistory.map(w => (
                      <GlassCard key={w.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-4">
                              <div className={`p-3 rounded-full ${w.status === 'SUCCESS' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}>
                                  <ArrowUpRight size={20} />
                              </div>
                              <div>
                                  <p className="text-white font-bold text-sm">{w.method} Withdrawal</p>
                                  <p className="text-xs text-gray-500">{new Date(w.date).toLocaleDateString()}</p>
                              </div>
                          </div>
                          <div className="text-right">
                              <p className="text-nexus-gold font-bold mb-1">${w.amount}</p>
                              <StatusBadge status={w.status} />
                          </div>
                      </GlassCard>
                  ))}
              </div>
          </div>
      )}

      {/* SINGLE FRAME MODAL */}
      {showInvestmentModal && selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 overflow-y-auto">
              <GlassCard className="max-w-lg w-full p-0 overflow-hidden my-8 animate-scale-in">
                  <div className="bg-nexus-darker p-4 border-b border-white/10 flex justify-between items-center">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <TrendingUp className="text-nexus-gold" size={18}/> Invest in {selectedPlan.name}
                      </h3>
                      <button onClick={() => setShowInvestmentModal(false)} className="text-gray-400 hover:text-white transition-colors"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6">
                      {error && (
                          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-lg flex items-center gap-2">
                              <AlertTriangle size={16} /> {error}
                          </div>
                      )}
                      
                      <form onSubmit={submitInvestment} className="space-y-5">
                          <InputField 
                                label="Investment Amount ($)" 
                                type="number" 
                                value={investmentForm.amount} 
                                onChange={(e: any) => setInvestmentForm({...investmentForm, amount: e.target.value})} 
                                required 
                                className="!mb-0"
                          />
                          <p className="text-xs text-gray-500 text-right -mt-4">Min Deposit: ${selectedPlan.minDeposit}</p>

                          <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Select Payment Method</label>
                              <div className="grid grid-cols-4 gap-2">
                                  {['easypaisa', 'jazzcash', 'bank', 'usdt'].map(m => (
                                      <button 
                                        key={m} 
                                        type="button" 
                                        onClick={() => setInvestmentForm({...investmentForm, method: m})} 
                                        className={`p-2.5 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                                            investmentForm.method === m 
                                            ? 'bg-nexus-gold text-nexus-darker border-nexus-gold shadow-md transform scale-105' 
                                            : 'border-white/10 text-gray-500 hover:border-white/30 hover:text-white'
                                        }`}
                                      >
                                          {m}
                                      </button>
                                  ))}
                              </div>
                          </div>

                          {getAdminPaymentDetails()}

                          <InputField 
                                label="Transaction ID / Hash" 
                                value={investmentForm.transactionRef} 
                                onChange={(e: any) => setInvestmentForm({...investmentForm, transactionRef: e.target.value})} 
                                required 
                                placeholder="Paste ID here"
                          />

                          <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Payment Proof</label>
                              <div 
                                onClick={() => fileInputRef.current?.click()} 
                                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                                    investmentForm.screenshotUrl ? 'border-green-500/50 bg-green-500/5' : 'border-white/10 hover:border-nexus-gold/50 hover:bg-white/5'
                                }`}
                              >
                                  {investmentForm.screenshotUrl ? (
                                      <div className="flex flex-col items-center">
                                          <CheckCircle2 size={32} className="text-green-400 mb-2" />
                                          <span className="text-green-400 text-sm font-bold">Screenshot Uploaded</span>
                                          <span className="text-xs text-gray-500 mt-1">Click to change</span>
                                      </div>
                                  ) : (
                                      <div className="flex flex-col items-center text-gray-500">
                                          <Upload size={24} className="mb-2" />
                                          <span className="text-xs font-bold">Click to Upload Screenshot</span>
                                          <span className="text-[10px] mt-1">JPG, PNG allowed</span>
                                      </div>
                                  )}
                              </div>
                              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                          </div>

                          <PrimaryButton className="w-full py-4 text-lg shadow-xl" type="submit" disabled={loading}>
                              {loading ? 'Submitting...' : 'Complete Investment'}
                          </PrimaryButton>
                      </form>
                  </div>
              </GlassCard>
          </div>
      )}

      <RiskDisclaimerFooter />
    </div>
  );
};
