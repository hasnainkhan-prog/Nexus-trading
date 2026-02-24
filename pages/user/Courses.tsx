
import React, { useEffect, useState } from 'react';
import { GlassCard, PrimaryButton, PaymentModal } from '../../components/UIComponents';
import { getCourses, purchaseCourse, validateCoupon, getPayments } from '../../services/mockBackend';
import { Course, PaymentType, PaymentStatus } from '../../types';
import { Star, Users, CheckCircle, Wallet, CreditCard, Clock, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Courses = () => {
  const { user, updateUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // Purchase State
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showPaymentFlow, setShowPaymentFlow] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingCourses, setPendingCourses] = useState<string[]>([]);

  useEffect(() => {
    getCourses().then(setCourses);
    const loadPending = async () => {
        if(!user) return;
        const payments = await getPayments();
        const pending = payments.filter(p => p.userId === user.id && p.type === PaymentType.COURSE && p.status === PaymentStatus.PENDING).map(p => p.itemId!);
        setPendingCourses(pending);
    };
    loadPending();
  }, [user]);

  const handleApplyCoupon = async () => {
      try {
          const coupon = await validateCoupon(couponCode);
          setDiscount(coupon.discountPercent);
          setError('');
      } catch (err: any) { setError(err.message); setDiscount(0); }
  };

  const getFinalPrice = () => selectedCourse ? selectedCourse.price * ((100 - discount) / 100) : 0;

  const handleWalletPurchase = async () => {
      if (!user || !selectedCourse) return;
      setLoading(true); setError('');
      try {
          const updatedUser = await purchaseCourse(user.id, selectedCourse.id, 'WALLET', getFinalPrice(), couponCode);
          updateUser(updatedUser);
          setSuccess("Enrollment Successful!");
          setTimeout(() => { setShowPurchaseModal(false); setSuccess(''); setSelectedCourse(null); }, 2000);
      } catch (err: any) { setError(err.message || "Purchase failed"); } finally { setLoading(false); }
  };

  const handleExternalPayment = async (data: any) => {
      if (!user || !selectedCourse) return;
      try {
          await purchaseCourse(user.id, selectedCourse.id, 'EXTERNAL', getFinalPrice(), couponCode, data);
          setSuccess("Submitted for Approval!");
          setTimeout(() => { setShowPaymentFlow(false); setShowPurchaseModal(false); setSuccess(''); setSelectedCourse(null); }, 3000);
      } catch (e: any) { setError(e.message); }
  };

  // FIX: Safely access coursesEnrolled, defaulting to [] if undefined
  const isEnrolled = (id: string) => (user?.coursesEnrolled || []).includes(id);
  const isPending = (id: string) => pendingCourses.includes(id);

  return (
    <div>
        <h1 className="text-3xl font-bold text-white mb-8">Premium Forex Courses</h1>
        {showPaymentFlow && selectedCourse && (
            <PaymentModal amount={getFinalPrice()} title={`Pay for ${selectedCourse.title}`} onClose={() => setShowPaymentFlow(false)} onSubmit={handleExternalPayment} />
        )}

        {showPurchaseModal && selectedCourse && !showPaymentFlow && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                <GlassCard className="max-w-md w-full p-6">
                    <h3 className="text-xl font-bold text-white mb-4">Enrollment</h3>
                    <div className="mb-4">
                        <div className="flex justify-between text-white font-bold text-lg border-b border-white/10 pb-2">
                             <span>Total</span><span>${getFinalPrice().toFixed(2)}</span>
                        </div>
                    </div>
                    <div className="flex gap-2 mb-4">
                        <input type="text" placeholder="Coupon Code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="flex-1 bg-nexus-darker border border-white/10 rounded px-3 text-white text-sm" />
                        <button onClick={handleApplyCoupon} className="px-3 py-2 bg-white/10 rounded text-sm hover:bg-white/20">Apply</button>
                    </div>
                    {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
                    {success && <p className="text-green-400 text-sm mb-4">{success}</p>}
                    <div className="space-y-3">
                        <button onClick={handleWalletPurchase} disabled={loading || user!.walletBalance < getFinalPrice()} className="w-full py-3 bg-nexus-gold text-nexus-darker font-bold rounded hover:bg-nexus-goldhover flex justify-center items-center disabled:opacity-50">
                            <Wallet size={18} className="mr-2" /> Pay with Wallet (${user?.walletBalance.toFixed(2)})
                        </button>
                        <button onClick={() => setShowPaymentFlow(true)} className="w-full py-3 bg-white/10 text-white font-bold rounded hover:bg-white/20 flex justify-center items-center">
                            <CreditCard size={18} className="mr-2" /> Direct Transfer
                        </button>
                        <button onClick={() => setShowPurchaseModal(false)} className="w-full py-2 text-gray-400 text-sm hover:text-white">Cancel</button>
                    </div>
                </GlassCard>
            </div>
        )}

        {selectedCourse && !showPurchaseModal && !showPaymentFlow ? (
            <div className="space-y-6">
                <button onClick={() => setSelectedCourse(null)} className="text-nexus-gold hover:underline mb-4">← Back to courses</button>
                <GlassCard className="p-8">
                    <div className="flex flex-col md:flex-row gap-8">
                        <img src={selectedCourse.thumbnail} alt={selectedCourse.title} className="w-full md:w-1/3 rounded-lg object-cover" />
                        <div className="flex-1">
                            <h2 className="text-3xl font-bold text-white mb-2">{selectedCourse.title}</h2>
                            <p className="text-gray-300 mb-6">{selectedCourse.description}</p>
                            <h3 className="text-xl font-semibold text-white mb-3">Modules</h3>
                            <ul className="space-y-2 mb-8">{selectedCourse.modules.map((mod, idx) => <li key={idx} className="text-gray-400">{idx+1}. {mod}</li>)}</ul>
                            <div className="flex items-center justify-between mt-auto">
                                <span className="text-3xl font-bold text-nexus-gold">${selectedCourse.price}</span>
                                {isEnrolled(selectedCourse.id) ? (
                                    <span className="px-6 py-2 bg-green-500/20 text-green-400 rounded-lg font-bold flex items-center"><CheckCircle className="mr-2" size={20} /> Enrolled</span>
                                ) : isPending(selectedCourse.id) ? (
                                    <span className="px-6 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg font-bold flex items-center"><Clock className="mr-2" size={20} /> Pending Approval</span>
                                ) : (
                                    <PrimaryButton onClick={() => setShowPurchaseModal(true)}>Enroll Now</PrimaryButton>
                                )}
                            </div>
                        </div>
                    </div>
                </GlassCard>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(course => (
                    <GlassCard 
                        key={course.id} 
                        className="overflow-hidden group hover:border-nexus-gold/30 transition-colors cursor-pointer" 
                        onClick={() => setSelectedCourse(course)}
                    >
                        <div className="h-48 overflow-hidden relative">
                            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            {isEnrolled(course.id) && <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">OWNED</div>}
                        </div>
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-white mb-2">{course.title}</h3>
                            <div className="flex justify-between items-center">
                                <span className="text-nexus-gold font-bold">${course.price}</span>
                                <span className="text-sm text-gray-400 flex items-center gap-1"><Star size={12} fill="currentColor"/> {course.rating}</span>
                            </div>
                        </div>
                    </GlassCard>
                ))}
            </div>
        )}
    </div>
  );
};
