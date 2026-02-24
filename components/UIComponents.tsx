import React, { useRef, useState, useEffect } from 'react';
import { SignalStatus, PaymentSettings } from '../types';
import { AlertTriangle, Upload, CheckCircle, Copy } from 'lucide-react';
import { getPaymentSettings } from '../services/mockBackend';

interface GlassCardProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`backdrop-blur-md bg-white/5 border border-white/10 rounded-xl shadow-xl ${className} ${onClick ? 'cursor-pointer' : ''}`}>
    {children}
  </div>
);

export const PrimaryButton = ({ children, onClick, className = '', disabled = false, type = 'button' }: any) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`px-6 py-2.5 bg-nexus-gold text-nexus-darker font-bold rounded-lg shadow-lg hover:bg-nexus-goldhover transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

export const InputField = ({ label, type = 'text', value, onChange, placeholder, required = false, className = '', readOnly = false }: any) => (
  <div className={`mb-4 ${className}`}>
    <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      readOnly={readOnly}
      className={`w-full px-4 py-3 bg-nexus-darker/50 border border-white/10 rounded-lg focus:ring-2 focus:ring-nexus-gold focus:outline-none text-white placeholder-gray-500 ${readOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
    />
  </div>
);

export const StatusBadge = ({ status }: { status: SignalStatus | string }) => {
  let colorClass = '';
  switch (status) {
    case SignalStatus.ACTIVE:
    case 'ACTIVE':
    case 'APPROVED':
    case 'COMPLETED':
    case 'SUCCESS':
      colorClass = 'bg-green-500/20 text-green-400 border-green-500/50';
      break;
    case SignalStatus.HIT_TP:
      colorClass = 'bg-green-500/20 text-green-400 border-green-500/50';
      break;
    case SignalStatus.HIT_SL:
      colorClass = 'bg-red-500/20 text-red-400 border-red-500/50';
      break;
    case SignalStatus.CLOSED:
    case 'REJECTED':
    case 'CLOSED':
      colorClass = 'bg-gray-500/20 text-gray-400 border-gray-500/50';
      break;
    case 'PENDING':
      colorClass = 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      break;
    default:
       colorClass = 'bg-gray-500/20 text-gray-400 border-gray-500/50';
  }

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded border ${colorClass}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

export const PakistanFlag = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 640 480" xmlns="http://www.w3.org/2000/svg">
        <path fill="#01411c" d="M0 0h640v480H0z"/>
        <path fill="#fff" d="M206.5 137.9c16.3-16.1 38.7-26 63.4-26 51.1 0 92.5 41.5 92.5 92.5s-41.5 92.5-92.5 92.5c-24.3 0-46.5-9.6-62.7-25.2 21.6 8.5 45.4 13.2 70.3 13.2 55.2 0 100-44.8 100-100s-44.8-100-100-100c-26.6 0-51.8 5.4-74.4 15.1l3.4-2.1z"/>
        <path fill="#fff" d="M363.3 176.6l19.5 59.9h63l-51 37 19.5 59.9-51-37-51 37 19.5-59.9-51-37h63z"/>
    </svg>
);

export const HighRiskAlert = () => (
  <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg flex items-start gap-3 my-4">
    <AlertTriangle className="text-red-500 shrink-0 mt-0.5" />
    <div className="text-sm">
      <h4 className="text-red-400 font-bold">High-Risk Warning</h4>
      <p className="text-red-200/80">
        Forex and financial markets involve significant risk. Market values fluctuate, and loss of capital is possible. 
        Nexus Trading Institute does not guarantee fixed profits. Invest only what you can afford to lose.
      </p>
    </div>
  </div>
);

export const RiskDisclaimerFooter = () => (
  <div className="mt-8 border-t border-white/5 pt-6 text-center">
    <p className="text-xs text-gray-500 leading-relaxed max-w-4xl mx-auto">
      <strong>LEGAL DISCLAIMER:</strong> All investments carry risks. Past performance is not indicative of future results. 
      The "Expected Returns" listed are estimates based on historical market conditions and expert management strategies, not guarantees.
      Nexus Trading Institute is not a bank and does not offer insured deposits. Users retain full responsibility for their financial decisions.
    </p>
  </div>
);

// --- PAYMENT MODAL ---

interface PaymentModalProps {
  amount: number;
  onClose: () => void;
  onSubmit: (data: { method: string, transactionRef: string, screenshotUrl: string }) => void;
  title?: string;
  isFixedAmount?: boolean;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ amount, onClose, onSubmit, title = "Complete Payment", isFixedAmount = true }) => {
  const [method, setMethod] = useState<'easypaisa' | 'jazzcash' | 'bank' | 'usdt'>('easypaisa');
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [txnRef, setTxnRef] = useState('');
  const [screenshot, setScreenshot] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getPaymentSettings().then(setSettings);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setScreenshot(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    onSubmit({ method: method.toUpperCase(), transactionRef: txnRef, screenshotUrl: screenshot });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied!");
  };

  if (!settings) return <div className="fixed inset-0 bg-black flex items-center justify-center text-white">Loading Payment System...</div>;

  const currentSetting = settings[method];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <GlassCard className="max-w-lg w-full p-6 max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
            <h3 className="text-xl font-bold text-white">{title}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
        </div>
        
        <div className="mb-6 text-center">
            <p className="text-gray-400 text-sm">Total Amount</p>
            <p className="text-4xl font-bold text-nexus-gold">${amount}</p>
        </div>

        {/* Method Selection */}
        <div className="grid grid-cols-4 gap-2 mb-6">
            {['easypaisa', 'jazzcash', 'bank', 'usdt'].map(m => (
                <button
                  key={m}
                  onClick={() => setMethod(m as any)}
                  className={`p-2 rounded border text-xs font-bold uppercase transition-all ${method === m ? 'bg-nexus-gold text-nexus-darker border-nexus-gold' : 'border-white/10 text-gray-500 hover:text-white'}`}
                >
                    {m}
                </button>
            ))}
        </div>

        {/* Details Card */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10 mb-6">
            <div className="flex justify-between items-start mb-2">
                <span className="text-nexus-gold font-bold uppercase">{method}</span>
                {currentSetting.enabled ? <span className="text-green-400 text-xs">● Active</span> : <span className="text-red-400 text-xs">● Disabled</span>}
            </div>
            {currentSetting.enabled ? (
              <div className="space-y-3 text-sm text-gray-300">
                  <p className="text-xs text-gray-500">{currentSetting.instructions}</p>
                  
                  {'number' in currentSetting && (
                      <div className="flex justify-between bg-black/20 p-2 rounded">
                          <span>Account: <span className="text-white font-mono">{currentSetting.number}</span></span>
                          <button onClick={() => copyToClipboard(currentSetting.number)}><Copy size={14}/></button>
                      </div>
                  )}
                  
                  {'title' in currentSetting && (
                       <p>Title: <span className="text-white font-bold">{currentSetting.title}</span></p>
                  )}

                  {'bankName' in currentSetting && (
                      <>
                        <p>Bank: <span className="text-white">{currentSetting.bankName}</span></p>
                        <div className="flex justify-between bg-black/20 p-2 rounded">
                          <span>IBAN: <span className="text-white font-mono truncate w-40 inline-block align-bottom">{currentSetting.iban}</span></span>
                          <button onClick={() => copyToClipboard(currentSetting.iban)}><Copy size={14}/></button>
                        </div>
                      </>
                  )}

                  {'address' in currentSetting && (
                      <div className="bg-black/20 p-2 rounded break-all">
                          <p className="text-xs text-gray-500 mb-1">TRC20 Address:</p>
                          <div className="flex justify-between">
                             <span className="text-white font-mono text-xs">{currentSetting.address}</span>
                             <button onClick={() => copyToClipboard(currentSetting.address)}><Copy size={14}/></button>
                          </div>
                      </div>
                  )}
              </div>
            ) : (
               <p className="text-red-400 text-sm">This payment method is currently disabled. Please select another.</p>
            )}
        </div>

        {/* Upload Form */}
        <form onSubmit={handleSubmit}>
            <InputField 
                label="Transaction ID (TRX / Hash)" 
                value={txnRef} 
                onChange={(e: any) => setTxnRef(e.target.value)} 
                required 
                placeholder="Enter Transaction ID"
            />
            
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">Upload Screenshot</label>
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-white/10 rounded-lg p-6 text-center cursor-pointer hover:border-nexus-gold/50 transition-colors"
                >
                    {screenshot ? (
                        <div className="flex flex-col items-center">
                            <img src={screenshot} className="h-32 object-contain mb-2" alt="Proof" />
                            <span className="text-green-400 text-xs flex items-center"><CheckCircle size={12} className="mr-1"/> Image Selected</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-gray-500">
                            <Upload className="mb-2" />
                            <span className="text-xs">Click to upload payment proof</span>
                        </div>
                    )}
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} required={!screenshot} />
            </div>

            <PrimaryButton className="w-full" disabled={!currentSetting.enabled || loading || !screenshot || !txnRef}>
                {loading ? 'Submitting for Approval...' : 'Confirm Payment'}
            </PrimaryButton>
        </form>

      </GlassCard>
    </div>
  );
};