
import React, { useEffect, useState } from 'react';
import { GlassCard, PrimaryButton, StatusBadge, InputField } from '../../components/UIComponents';
import { 
    getAllRealtimeInvestments, approveInvestment, rejectInvestment, 
    getWithdrawals, updateWithdrawalStatus,
    getUsers, adjustUserPortfolio
} from '../../services/mockBackend';
import { UserInvestment, WithdrawalRequest, User } from '../../types';
import { CheckCircle, XCircle, FileText, Search, TrendingUp, TrendingDown, Eye } from 'lucide-react';

const DepositRequests = ({ notify }: { notify: Function }) => {
    const [requests, setRequests] = useState<UserInvestment[]>([]);
    const [selectedProof, setSelectedProof] = useState<string | null>(null);

    const refresh = async () => {
        const all = await getAllRealtimeInvestments();
        setRequests(all.filter(i => i.status === 'pending').sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };
    useEffect(() => { refresh(); }, []);

    const handleAction = async (userId: string, id: string, action: 'approve' | 'reject') => {
        if (!window.confirm(`Are you sure you want to ${action}?`)) return;
        if (action === 'approve') await approveInvestment(userId, id);
        else await rejectInvestment(userId, id);
        notify(`Deposit ${action}d`, action === 'approve' ? 'success' : 'error');
        refresh();
    };

    return (
        <div>
            <h3 className="text-xl font-bold text-white mb-4">Pending Deposits</h3>
            {selectedProof && (
                <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setSelectedProof(null)}>
                    <img src={selectedProof} className="max-h-[80vh] max-w-[80vw] object-contain" alt="Proof"/>
                </div>
            )}
            <div className="space-y-4">
                {requests.length === 0 && <p className="text-gray-500">No pending deposits.</p>}
                {requests.map(req => (
                    <GlassCard key={req.id} className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex-1">
                            <h4 className="font-bold text-white text-lg">{req.userName}</h4>
                            <p className="text-nexus-gold font-bold text-xl">${req.amount}</p>
                            <p className="text-gray-400 text-sm">{req.planName} | {req.paymentMethod}</p>
                            <p className="text-gray-500 text-xs">TRX: {req.transactionRef}</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setSelectedProof(req.paymentProof)} className="px-3 py-2 bg-blue-500/10 text-blue-400 rounded hover:bg-blue-500/20 flex items-center gap-2"><Eye size={16}/> Proof</button>
                            <button onClick={() => handleAction(req.userId, req.id, 'approve')} className="px-3 py-2 bg-green-500/10 text-green-400 rounded hover:bg-green-500/20 flex items-center gap-2"><CheckCircle size={16}/> Approve</button>
                            <button onClick={() => handleAction(req.userId, req.id, 'reject')} className="px-3 py-2 bg-red-500/10 text-red-400 rounded hover:bg-red-500/20 flex items-center gap-2"><XCircle size={16}/> Reject</button>
                        </div>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};

const WithdrawalManager = ({ notify }: { notify: Function }) => {
    const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
    const refresh = () => getWithdrawals().then(list => setRequests(list.filter(w => w.status === 'PENDING').reverse()));
    useEffect(() => { refresh(); }, []);

    const handleAction = async (id: string, action: 'APPROVED' | 'REJECTED') => {
        if (!window.confirm("Confirm Action?")) return;
        await updateWithdrawalStatus(id, action);
        if (action === 'APPROVED') await updateWithdrawalStatus(id, 'SUCCESS');
        notify(`Withdrawal ${action}`, action === 'APPROVED' ? 'success' : 'error');
        refresh();
    };

    return (
        <div>
            <h3 className="text-xl font-bold text-white mb-4">Pending Withdrawals</h3>
            <div className="space-y-4">
                {requests.length === 0 && <p className="text-gray-500">No pending withdrawals.</p>}
                {requests.map(req => (
                    <GlassCard key={req.id} className="p-4">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h4 className="font-bold text-white">{req.userName}</h4>
                                <span className={`text-xs px-2 py-1 rounded ${req.source==='WALLET' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>{req.source} Withdrawal</span>
                            </div>
                            <span className="text-2xl font-bold text-red-400">-${req.amount}</span>
                        </div>
                        <div className="bg-white/5 p-3 rounded mb-4 text-sm text-gray-300">
                            <p><strong className="text-gray-500">Method:</strong> {req.method}</p>
                            <p><strong className="text-gray-500">Details:</strong> {JSON.stringify(req.details)}</p>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => handleAction(req.id, 'APPROVED')} className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 font-bold">Mark Paid</button>
                            <button onClick={() => handleAction(req.id, 'REJECTED')} className="px-4 py-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30">Reject</button>
                        </div>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};

const PortfolioManager = ({ notify }: { notify: Function }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [userInvestments, setUserInvestments] = useState<UserInvestment[]>([]);
    
    // Manual Adjustment Form
    const [adjAmount, setAdjAmount] = useState('');
    const [adjType, setAdjType] = useState<'PROFIT' | 'LOSS'>('PROFIT');
    const [targetInvId, setTargetInvId] = useState('');

    useEffect(() => {
        getUsers().then(setUsers);
    }, []);

    const handleSearch = () => {
        const u = users.find(u => u.email.toLowerCase().includes(searchTerm.toLowerCase()) || u.name.toLowerCase().includes(searchTerm.toLowerCase()));
        if (u) {
            setSelectedUser(u);
            getAllRealtimeInvestments().then(all => setUserInvestments(all.filter(i => i.userId === u.id && i.status === 'approved')));
        } else {
            notify("User not found", 'error');
        }
    };

    const handleAdjustment = async () => {
        if (!selectedUser || !targetInvId || !adjAmount) return;
        try {
            await adjustUserPortfolio(selectedUser.id, targetInvId, Number(adjAmount), adjType);
            notify(`Successfully added ${adjType} of $${adjAmount}`, 'success');
            setAdjAmount('');
            getAllRealtimeInvestments().then(all => setUserInvestments(all.filter(i => i.userId === selectedUser.id && i.status === 'approved')));
        } catch (e) { notify('Error adjusting portfolio', 'error'); }
    };

    return (
        <div>
            <h3 className="text-xl font-bold text-white mb-6">Manage Portfolios</h3>
            
            {/* Search */}
            <div className="flex gap-2 mb-8">
                <InputField placeholder="Search User by Name or Email" value={searchTerm} onChange={(e:any) => setSearchTerm(e.target.value)} className="flex-1 !mb-0" />
                <PrimaryButton onClick={handleSearch}>Search</PrimaryButton>
            </div>

            {selectedUser && (
                <div className="space-y-6 animate-fade-in">
                    <div className="bg-white/5 p-4 rounded border border-white/10 flex justify-between items-center">
                        <div>
                            <h4 className="text-lg font-bold text-white">{selectedUser.name}</h4>
                            <p className="text-gray-400">{selectedUser.email}</p>
                        </div>
                        <button onClick={() => setSelectedUser(null)} className="text-sm text-gray-500 hover:text-white">Clear</button>
                    </div>

                    <h4 className="font-bold text-nexus-gold">Active Investments</h4>
                    {userInvestments.length === 0 && <p className="text-gray-500">No active investments found for this user.</p>}
                    
                    {userInvestments.map(inv => (
                        <GlassCard key={inv.id} className="p-4 border-l-4 border-nexus-gold">
                            <div className="flex justify-between mb-4">
                                <div>
                                    <p className="text-white font-bold">{inv.planName}</p>
                                    <p className="text-xs text-gray-400">Invested: ${inv.amount}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-400 text-xs">Current Profit</p>
                                    <p className={`font-bold ${inv.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>${inv.profit.toFixed(2)}</p>
                                </div>
                            </div>

                            {/* Manual Action Area */}
                            <div className="bg-black/20 p-3 rounded flex items-center gap-2">
                                <select className="bg-nexus-darker text-white text-sm p-2 rounded border border-white/10" value={adjType} onChange={(e:any) => setAdjType(e.target.value)}>
                                    <option value="PROFIT">Add Profit (+)</option>
                                    <option value="LOSS">Add Loss (-)</option>
                                </select>
                                <input 
                                    type="number" 
                                    placeholder="Amount" 
                                    className="bg-nexus-darker text-white text-sm p-2 rounded border border-white/10 w-24"
                                    value={adjAmount}
                                    onChange={(e) => setAdjAmount(e.target.value)}
                                />
                                <button 
                                    onClick={() => { setTargetInvId(inv.id); handleAdjustment(); }}
                                    className="bg-nexus-gold text-nexus-darker px-4 py-2 rounded text-sm font-bold hover:bg-nexus-goldhover"
                                >
                                    Apply
                                </button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            )}
        </div>
    );
};

export const AdminInvestments = () => {
    const [activeTab, setActiveTab] = useState('deposits');
    const [notification, setNotification] = useState<{message: string, type: 'success'|'error'} | null>(null);

    const notify = (message: string, type: 'success' | 'error' = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    return (
        <div className="relative">
             {notification && (
                <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-xl flex items-center gap-2 animate-bounce ${notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {notification.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                    {notification.message}
                </div>
            )}

            <div className="flex space-x-2 mb-8 border-b border-white/10 pb-4">
                <button onClick={() => setActiveTab('deposits')} className={`px-4 py-2 rounded ${activeTab === 'deposits' ? 'bg-nexus-gold text-nexus-darker font-bold' : 'text-gray-400'}`}>Deposit Requests</button>
                <button onClick={() => setActiveTab('withdrawals')} className={`px-4 py-2 rounded ${activeTab === 'withdrawals' ? 'bg-nexus-gold text-nexus-darker font-bold' : 'text-gray-400'}`}>Withdrawals</button>
                <button onClick={() => setActiveTab('portfolios')} className={`px-4 py-2 rounded ${activeTab === 'portfolios' ? 'bg-nexus-gold text-nexus-darker font-bold' : 'text-gray-400'}`}>Manage Portfolios</button>
            </div>

            {activeTab === 'deposits' && <DepositRequests notify={notify} />}
            {activeTab === 'withdrawals' && <WithdrawalManager notify={notify} />}
            {activeTab === 'portfolios' && <PortfolioManager notify={notify} />}
        </div>
    );
};
