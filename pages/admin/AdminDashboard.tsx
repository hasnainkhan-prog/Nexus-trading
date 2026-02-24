
import React, { useEffect, useState } from 'react';
import { GlassCard } from '../../components/UIComponents';
import { getAdminStats, getLogs } from '../../services/mockBackend';
import { AdminStats, Log } from '../../types';
import { Clock } from 'lucide-react';

export const AdminDashboard = () => {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [logs, setLogs] = useState<Log[]>([]);

    useEffect(() => {
        getAdminStats().then(setStats);
        getLogs().then(setLogs);
    }, []);

    if (!stats) return <div className="text-white">Loading Stats...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-6">Admin Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <GlassCard className="p-6 border-l-4 border-nexus-gold">
                    <p className="text-gray-400 text-sm">Total Active AUM</p>
                    <p className="text-3xl font-bold text-white">${stats.totalAUM.toLocaleString()}</p>
                </GlassCard>
                <GlassCard className="p-6 border-l-4 border-blue-500">
                    <p className="text-gray-400 text-sm">Total Users</p>
                    <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
                </GlassCard>
                <GlassCard className="p-6 border-l-4 border-green-500">
                    <p className="text-gray-400 text-sm">Company Earnings</p>
                    <p className="text-3xl font-bold text-white">${stats.companyEarnings.toLocaleString()}</p>
                </GlassCard>
                <GlassCard className="p-6 border-l-4 border-purple-500">
                    <p className="text-gray-400 text-sm">Pending Requests</p>
                    <p className="text-xl font-bold text-white flex items-center gap-2">
                        {stats.pendingDeposits + stats.pendingWithdrawals} <Clock size={16} />
                    </p>
                    <p className="text-xs text-gray-500">Dep: {stats.pendingDeposits} | W/D: {stats.pendingWithdrawals}</p>
                </GlassCard>
            </div>
            
            <div className="mt-8">
                <h3 className="text-xl font-bold text-white mb-4">System Activity Logs</h3>
                <GlassCard className="overflow-hidden">
                    <table className="w-full text-left text-sm text-gray-400">
                        <thead className="bg-white/5 uppercase"><tr><th className="px-6 py-3">Action</th><th className="px-6 py-3">Details</th><th className="px-6 py-3">Time</th></tr></thead>
                        <tbody>
                            {logs.map(log => (
                                <tr key={log.id} className="hover:bg-white/5 border-b border-white/5">
                                    <td className="px-6 py-3 text-nexus-gold font-bold">{log.action}</td>
                                    <td className="px-6 py-3 text-white">{log.details}</td>
                                    <td className="px-6 py-3">{new Date(log.timestamp).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </GlassCard>
            </div>
        </div>
    );
};
