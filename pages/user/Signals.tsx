
import React, { useEffect, useState } from 'react';
import { GlassCard, StatusBadge } from '../../components/UIComponents';
import { getSignals } from '../../services/mockBackend';
import { Signal, SignalType } from '../../types';

export const Signals = () => {
  const [signals, setSignals] = useState<Signal[]>([]);
  useEffect(() => { getSignals().then(setSignals); }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Live Trading Signals</h1>
      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Time</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Pair</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Type</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Entry</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Stop Loss</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">TP 1</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">TP 2</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">TP 3</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {signals.map((signal) => (
                <tr key={signal.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{new Date(signal.timestamp).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-white">{signal.pair}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm"><span className={`font-bold ${signal.type === SignalType.BUY ? 'text-green-400' : 'text-red-400'}`}>{signal.type}</span></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{signal.entryPrice}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-red-400 font-medium">{signal.stopLoss}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400">{signal.takeProfit1}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400">{signal.takeProfit2 || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400">{signal.takeProfit3 || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={signal.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {signals.length === 0 && <div className="p-8 text-center text-gray-500">No signals available right now.</div>}
        </div>
      </GlassCard>
    </div>
  );
};
