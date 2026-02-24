
import React, { useEffect, useState } from 'react';
import { GlassCard, PrimaryButton, StatusBadge, InputField } from '../../components/UIComponents';
import { getSignals, addSignal, updateSignal, deleteSignal } from '../../services/mockBackend';
import { Signal, SignalType, SignalStatus } from '../../types';
import { Trash2, Edit, CheckCircle, AlertTriangle } from 'lucide-react';

const Toast = ({ message, type }: { message: string, type: 'success' | 'error' }) => (
    <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-xl flex items-center gap-2 animate-bounce ${type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
        {type === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
        {message}
    </div>
);

export const AdminSignals = () => {
    const [signals, setSignals] = useState<Signal[]>([]);
    const [form, setForm] = useState<Partial<Signal>>({ pair: '', type: SignalType.BUY, entryPrice: 0, stopLoss: 0, takeProfit1: 0, takeProfit2: 0, takeProfit3: 0, description: '' });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [notification, setNotification] = useState<{message: string, type: 'success'|'error'} | null>(null);

    const notify = (message: string, type: 'success' | 'error' = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const refresh = () => getSignals().then(setSignals);
    useEffect(() => { refresh(); }, []);

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateSignal(editingId, form);
                notify('Signal updated', 'success');
            } else {
                await addSignal({ ...form, status: SignalStatus.ACTIVE } as Signal);
                notify('Signal created', 'success');
            }
            setForm({ pair: '', type: SignalType.BUY, entryPrice: 0, stopLoss: 0, takeProfit1: 0, takeProfit2: 0, takeProfit3: 0, description: '' });
            setEditingId(null);
            refresh();
        } catch (e) { notify('Error saving signal', 'error'); }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        await updateSignal(id, { status: status as SignalStatus });
        refresh();
        notify(`Signal marked as ${status}`, 'success');
    };

    const handleEdit = (s: Signal) => {
        setForm(s);
        setEditingId(s.id);
        window.scrollTo(0,0);
    };

    return (
        <div>
            {notification && <Toast message={notification.message} type={notification.type} />}
            <h2 className="text-2xl font-bold text-white mb-6">Manage Signals</h2>
            
            <div className="bg-white/5 p-6 rounded mb-8 border border-white/10">
                <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <InputField placeholder="Pair" value={form.pair} onChange={(e:any) => setForm({...form, pair: e.target.value.toUpperCase()})} required />
                    <select className="w-full bg-nexus-darker border border-white/10 rounded px-3 py-3 text-white" value={form.type} onChange={(e:any) => setForm({...form, type: e.target.value})}><option value="BUY">BUY</option><option value="SELL">SELL</option></select>
                    <InputField placeholder="Entry" type="number" value={form.entryPrice} onChange={(e:any) => setForm({...form, entryPrice: Number(e.target.value)})} required />
                    <InputField placeholder="Stop Loss" type="number" value={form.stopLoss} onChange={(e:any) => setForm({...form, stopLoss: Number(e.target.value)})} required />
                    <InputField placeholder="TP 1" type="number" value={form.takeProfit1} onChange={(e:any) => setForm({...form, takeProfit1: Number(e.target.value)})} required />
                    <InputField placeholder="TP 2" type="number" value={form.takeProfit2} onChange={(e:any) => setForm({...form, takeProfit2: Number(e.target.value)})} />
                    <InputField placeholder="TP 3" type="number" value={form.takeProfit3} onChange={(e:any) => setForm({...form, takeProfit3: Number(e.target.value)})} />
                    <InputField placeholder="Notes/Analysis" value={form.description} onChange={(e:any) => setForm({...form, description: e.target.value})} />
                    <div className="col-span-2 md:col-span-4 flex gap-2">
                        <PrimaryButton type="submit" className="w-full">{editingId ? 'Update Signal' : 'Post Signal'}</PrimaryButton>
                        {editingId && <button type="button" onClick={()=>{setEditingId(null); setForm({ pair: '', type: SignalType.BUY, entryPrice: 0, stopLoss: 0, takeProfit1: 0, takeProfit2: 0, takeProfit3: 0, description: '' });}} className="text-gray-400">Cancel</button>}
                    </div>
                </form>
            </div>

            <div className="space-y-4">
                {signals.map(s => (
                    <GlassCard key={s.id} className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-white text-lg">{s.pair}</span>
                                <span className={`px-2 py-0.5 rounded text-xs font-bold ${s.type==='BUY'?'bg-green-500/20 text-green-400':'bg-red-500/20 text-red-400'}`}>{s.type}</span>
                                <StatusBadge status={s.status} />
                            </div>
                            <div className="text-sm text-gray-400 mt-1">E: {s.entryPrice} | SL: {s.stopLoss} | TP: {s.takeProfit1} / {s.takeProfit2} / {s.takeProfit3}</div>
                        </div>
                        <div className="flex flex-wrap gap-2 justify-end">
                            <button onClick={()=>handleStatusUpdate(s.id, SignalStatus.HIT_TP)} className="px-2 py-1 rounded bg-green-500/10 text-xs font-bold text-green-400">TP Hit</button>
                            <button onClick={()=>handleStatusUpdate(s.id, SignalStatus.HIT_SL)} className="px-2 py-1 rounded bg-red-500/10 text-xs font-bold text-red-400">SL Hit</button>
                            <button onClick={()=>handleStatusUpdate(s.id, SignalStatus.EXPIRED)} className="px-2 py-1 rounded bg-gray-500/10 text-xs font-bold text-gray-400">Expire</button>
                            <button onClick={()=>handleEdit(s)} className="text-nexus-gold"><Edit size={18}/></button>
                            <button onClick={async()=>{await deleteSignal(s.id); refresh();}} className="text-red-400"><Trash2 size={18}/></button>
                        </div>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};
