
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard, PrimaryButton, InputField } from '../../components/UIComponents';
import { requestWithdrawal } from '../../services/mockBackend';
import { WithdrawalMethod, WithdrawalRequest } from '../../types';
import { Building2, Bitcoin, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Withdraw = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [method, setMethod] = useState<WithdrawalMethod>(WithdrawalMethod.BANK);
  const [amount, setAmount] = useState('');
  const [form, setForm] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const numAmount = Number(amount);
    
    if (numAmount <= 0) {
        setError("Amount must be greater than 0");
        return;
    }
    if (numAmount > user.walletBalance) {
        setError("Insufficient balance");
        return;
    }

    setLoading(true);
    setError('');

    try {
        const req: WithdrawalRequest = {
            id: Date.now().toString(),
            userId: user.id,
            userName: user.name,
            method,
            amount: numAmount,
            details: { ...form },
            status: 'PENDING',
            date: new Date().toISOString(),
            source: 'WALLET'
        };

        const updatedUser = await requestWithdrawal(req);
        updateUser(updatedUser); // Update local balance
        navigate('/user/wallet');
    } catch (err: any) {
        setError(err.message || "Withdrawal failed");
    } finally {
        setLoading(false);
    }
  };

  const handleInput = (key: string, value: string) => {
      setForm({ ...form, [key]: value });
  };

  return (
    <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">Withdraw Funds</h1>
        
        <GlassCard className="p-8">
            <div className="mb-8 p-4 bg-nexus-gold/10 border border-nexus-gold/30 rounded-lg flex justify-between items-center">
                <span className="text-nexus-gold font-bold">Available Balance</span>
                <span className="text-2xl font-bold text-white">${user?.walletBalance.toFixed(2)}</span>
            </div>

            {error && <div className="mb-4 p-3 bg-red-500/20 text-red-300 text-sm rounded">{error}</div>}

            <div className="grid grid-cols-3 gap-4 mb-6">
                <button 
                    onClick={() => setMethod(WithdrawalMethod.BANK)}
                    className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                        method === WithdrawalMethod.BANK ? 'bg-nexus-gold text-nexus-darker border-nexus-gold' : 'bg-transparent border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                >
                    <Building2 />
                    <span className="text-xs font-bold">Local Bank</span>
                </button>
                <button 
                    onClick={() => setMethod(WithdrawalMethod.CRYPTO)}
                    className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                        method === WithdrawalMethod.CRYPTO ? 'bg-nexus-gold text-nexus-darker border-nexus-gold' : 'bg-transparent border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                >
                    <Bitcoin />
                    <span className="text-xs font-bold">USDT (TRC20)</span>
                </button>
                <button 
                    onClick={() => setMethod(WithdrawalMethod.ADDRESS)}
                    className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                        method === WithdrawalMethod.ADDRESS ? 'bg-nexus-gold text-nexus-darker border-nexus-gold' : 'bg-transparent border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                >
                    <MapPin />
                    <span className="text-xs font-bold">Physical</span>
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                <InputField label="Withdrawal Amount ($)" type="number" value={amount} onChange={(e: any) => setAmount(e.target.value)} required />

                {method === WithdrawalMethod.BANK && (
                    <div className="space-y-4">
                        <InputField label="Full Name" onChange={(e: any) => handleInput('fullName', e.target.value)} required />
                        <InputField label="Bank Name" onChange={(e: any) => handleInput('bankName', e.target.value)} required />
                        <InputField label="Account Number" onChange={(e: any) => handleInput('accountNumber', e.target.value)} required />
                        <InputField label="IBAN" onChange={(e: any) => handleInput('iban', e.target.value)} required />
                        <InputField label="CNIC" onChange={(e: any) => handleInput('cnic', e.target.value)} required />
                    </div>
                )}

                {method === WithdrawalMethod.CRYPTO && (
                    <div className="space-y-4">
                        <InputField label="Full Name" onChange={(e: any) => handleInput('fullName', e.target.value)} required />
                        <InputField label="TRC20 Wallet Address" onChange={(e: any) => handleInput('walletAddress', e.target.value)} required />
                    </div>
                )}

                {method === WithdrawalMethod.ADDRESS && (
                    <div className="space-y-4">
                        <InputField label="Full Name" onChange={(e: any) => handleInput('fullName', e.target.value)} required />
                        <InputField label="Full Address" onChange={(e: any) => handleInput('fullAddress', e.target.value)} required />
                        <div className="grid grid-cols-2 gap-4">
                            <InputField label="City" onChange={(e: any) => handleInput('city', e.target.value)} required />
                            <InputField label="Postal Code" onChange={(e: any) => handleInput('postalCode', e.target.value)} required />
                        </div>
                    </div>
                )}

                <PrimaryButton className="w-full mt-8" disabled={loading}>
                    {loading ? 'Processing...' : 'Submit Request'}
                </PrimaryButton>
            </form>
        </GlassCard>
    </div>
  );
};
