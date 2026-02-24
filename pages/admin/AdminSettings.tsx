
import React, { useEffect, useState } from 'react';
import { GlassCard, PrimaryButton, InputField } from '../../components/UIComponents';
import { getPaymentSettings, savePaymentSettings } from '../../services/mockBackend';
import { PaymentSettings } from '../../types';
import { CheckCircle } from 'lucide-react';

export const AdminSettings = () => {
    const [settings, setSettings] = useState<PaymentSettings | null>(null);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        getPaymentSettings().then(setSettings);
    }, []);

    const handleSave = async () => {
        if (settings) {
            await savePaymentSettings(settings);
            setMsg('Settings Saved Successfully');
            setTimeout(() => setMsg(''), 3000);
        }
    };

    if (!settings) return <div>Loading...</div>;

    const updateSetting = (method: keyof PaymentSettings, field: string, value: any) => {
        setSettings({
            ...settings,
            [method]: {
                ...settings[method],
                [field]: value
            }
        });
    };

    return (
        <div className="max-w-4xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">App Settings</h2>
                <PrimaryButton onClick={handleSave}>Save Changes</PrimaryButton>
            </div>
            
            {msg && <div className="bg-green-500/20 text-green-400 p-3 rounded mb-4 flex items-center gap-2"><CheckCircle size={16}/> {msg}</div>}

            <div className="grid gap-6">
                <GlassCard className="p-6">
                    <h3 className="text-xl font-bold text-nexus-gold mb-4">Easypaisa Config</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="Number" value={settings.easypaisa.number} onChange={(e:any)=>updateSetting('easypaisa', 'number', e.target.value)} />
                        <InputField label="Title" value={settings.easypaisa.title} onChange={(e:any)=>updateSetting('easypaisa', 'title', e.target.value)} />
                    </div>
                    <label className="flex items-center gap-2 text-white mt-2">
                        <input type="checkbox" checked={settings.easypaisa.enabled} onChange={(e)=>updateSetting('easypaisa', 'enabled', e.target.checked)} /> Enable Easypaisa
                    </label>
                </GlassCard>

                <GlassCard className="p-6">
                    <h3 className="text-xl font-bold text-nexus-gold mb-4">JazzCash Config</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="Number" value={settings.jazzcash.number} onChange={(e:any)=>updateSetting('jazzcash', 'number', e.target.value)} />
                        <InputField label="Title" value={settings.jazzcash.title} onChange={(e:any)=>updateSetting('jazzcash', 'title', e.target.value)} />
                    </div>
                    <label className="flex items-center gap-2 text-white mt-2">
                        <input type="checkbox" checked={settings.jazzcash.enabled} onChange={(e)=>updateSetting('jazzcash', 'enabled', e.target.checked)} /> Enable JazzCash
                    </label>
                </GlassCard>

                <GlassCard className="p-6">
                    <h3 className="text-xl font-bold text-nexus-gold mb-4">Bank Transfer Config</h3>
                    <InputField label="Bank Name" value={settings.bank.bankName} onChange={(e:any)=>updateSetting('bank', 'bankName', e.target.value)} />
                    <div className="grid grid-cols-2 gap-4 mt-2">
                        <InputField label="Account Number" value={settings.bank.accountNumber} onChange={(e:any)=>updateSetting('bank', 'accountNumber', e.target.value)} />
                        <InputField label="Account Title" value={settings.bank.accountTitle} onChange={(e:any)=>updateSetting('bank', 'accountTitle', e.target.value)} />
                    </div>
                    <label className="flex items-center gap-2 text-white mt-2">
                        <input type="checkbox" checked={settings.bank.enabled} onChange={(e)=>updateSetting('bank', 'enabled', e.target.checked)} /> Enable Bank
                    </label>
                </GlassCard>
            </div>
        </div>
    );
};
