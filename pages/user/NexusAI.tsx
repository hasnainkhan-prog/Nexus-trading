
import React, { useState, useRef, useEffect } from 'react';
import { GlassCard, PrimaryButton, InputField, PaymentModal } from '../../components/UIComponents';
import { generateNexusResponse } from '../../services/geminiService';
import { createPayment, getPayments } from '../../services/mockBackend';
import { ChatMessage, PaymentType, PaymentStatus } from '../../types';
import { Send, Bot, User, Lock, Clock, CreditCard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const NexusAI = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [pendingPayment, setPendingPayment] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
        // Calculate Trial Status
        const expiryDate = new Date(user.subscriptionExpiry);
        const now = new Date();
        const diffTime = expiryDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setTrialDaysLeft(diffDays);

        if (diffTime <= 0) {
             setIsExpired(true);
             checkPendingStatus();
        }

        setMessages([
             { id: 'init', role: 'model', text: `Hello ${user.name || 'Trader'}. I am Nexus AI. How can I assist with your market analysis or trading psychology today?`, timestamp: Date.now() }
        ]);
    }
  }, [user]);

  const checkPendingStatus = async () => {
      if(!user) return;
      const payments = await getPayments();
      const myPending = payments.find(p => p.userId === user.id && p.type === PaymentType.SUBSCRIPTION && p.status === PaymentStatus.PENDING);
      if (myPending) {
          setPendingPayment(true);
      }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || isExpired) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const responseText = await generateNexusResponse(userMsg.text, history);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handlePaymentSubmit = async (data: { method: string, transactionRef: string, screenshotUrl: string }) => {
      if(!user) return;
      await createPayment({
          id: Date.now().toString(),
          userId: user.id,
          userName: user.name,
          amount: 10,
          type: PaymentType.SUBSCRIPTION,
          status: PaymentStatus.PENDING,
          transactionRef: data.transactionRef,
          paymentMethod: data.method,
          screenshotUrl: data.screenshotUrl,
          date: new Date().toISOString()
      });
      setShowPaymentModal(false);
      setPendingPayment(true);
  };

  if (isExpired) {
      return (
          <div className="h-[calc(100vh-8rem)] flex items-center justify-center">
              <GlassCard className="max-w-md w-full p-8 text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-2 bg-nexus-gold"></div>
                  <div className="mb-6 flex justify-center">
                      <div className="p-4 bg-nexus-gold/20 rounded-full text-nexus-gold">
                          {pendingPayment ? <Clock size={48} /> : <Lock size={48} />}
                      </div>
                  </div>
                  
                  <h2 className="text-2xl font-bold text-white mb-2">
                      {pendingPayment ? 'Payment Under Review' : 'Trial Expired'}
                  </h2>
                  
                  <p className="text-gray-400 mb-8">
                      {pendingPayment 
                        ? 'We are verifying your transaction. Access will be restored shortly by Admin.' 
                        : 'Your 7-day free trial has ended. Subscribe now to continue using Nexus AI for professional analysis.'}
                  </p>

                  {!pendingPayment ? (
                      <div className="text-left space-y-4">
                          <div className="bg-nexus-darker p-4 rounded-lg border border-white/10 text-center">
                              <p className="text-sm text-gray-400 mb-1">Monthly Subscription</p>
                              <p className="text-2xl font-bold text-white">$10.00 <span className="text-sm font-normal text-gray-500">/ month</span></p>
                          </div>
                          <PrimaryButton className="w-full flex items-center justify-center gap-2" onClick={() => setShowPaymentModal(true)}>
                              <CreditCard size={18} /> Pay Now
                          </PrimaryButton>
                      </div>
                  ) : (
                      <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded text-yellow-200 text-sm">
                          Please allow up to 24 hours for admin approval.
                      </div>
                  )}
              </GlassCard>

              {showPaymentModal && (
                  <PaymentModal 
                    amount={10} 
                    title="Subscribe to Nexus AI" 
                    onClose={() => setShowPaymentModal(false)}
                    onSubmit={handlePaymentSubmit}
                  />
              )}
          </div>
      );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-4 flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-white">Nexus <span className="text-nexus-gold">AI Assistant</span></h1>
            <p className="text-gray-400">Your 24/7 Market Analyst powered by Hasnain Khan.</p>
        </div>
        <div className="text-right">
             <span className="text-xs text-gray-500 uppercase">Trial Status</span>
             <p className={`${trialDaysLeft <= 3 ? 'text-red-400' : 'text-green-400'} font-bold text-sm flex items-center justify-end`}>
                 <span className={`w-2 h-2 ${trialDaysLeft <= 3 ? 'bg-red-500' : 'bg-green-500'} rounded-full mr-2 animate-pulse`}></span> 
                 {trialDaysLeft > 0 ? `${trialDaysLeft} Days Remaining` : 'Active'}
             </p>
             <p className="text-xs text-gray-600">Expires: {new Date(user!.subscriptionExpiry).toLocaleDateString()}</p>
        </div>
      </div>

      <GlassCard className="flex-1 flex flex-col overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 flex items-start space-x-3 ${
                msg.role === 'user' 
                  ? 'bg-nexus-gold/20 text-white rounded-tr-none' 
                  : 'bg-white/5 text-gray-200 rounded-tl-none border border-white/5'
              }`}>
                {msg.role === 'model' && <Bot size={20} className="mt-1 text-nexus-gold min-w-[20px]" />}
                <div className="whitespace-pre-wrap">{msg.text}</div>
                {msg.role === 'user' && <User size={20} className="mt-1 text-nexus-gold min-w-[20px]" />}
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start">
               <div className="bg-white/5 rounded-2xl p-4 flex items-center space-x-2">
                 <Bot size={20} className="text-nexus-gold animate-pulse" />
                 <span className="text-gray-400 text-sm animate-pulse">Thinking...</span>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-nexus-darker border-t border-white/10">
          <div className="flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about XAUUSD analysis, market structure..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-nexus-gold focus:ring-1 focus:ring-nexus-gold placeholder-gray-600"
            />
            <PrimaryButton onClick={handleSend} disabled={loading} className="!py-0 flex items-center justify-center w-14">
              <Send size={20} />
            </PrimaryButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
