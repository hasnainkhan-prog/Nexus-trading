
import { 
  User, Course, Signal, Review, UserRole, SignalStatus, SignalType, 
  Payment, PaymentStatus, PaymentType, WalletTransaction, WithdrawalRequest, 
  Coupon, InvestmentPlan, UserInvestment, RiskLevel, PaymentSettings, AdminStats, InvestmentTransaction, Log 
} from '../types';
import { auth, rtdb, storage } from './firebase'; 
import firebase from 'firebase/compat/app';

// --- HELPERS ---
const logActivity = async (action: string, details: string) => {
    try {
        await rtdb.ref('logs').push({
            action, details, timestamp: new Date().toISOString()
        });
    } catch (e) { console.error("Log error", e); }
};

const getUser = async (uid: string): Promise<User> => {
    const s = await rtdb.ref(`users/${uid}`).once('value');
    return s.val();
};

// --- AUTH ---
export const mockLogin = async (email: string, pass: string): Promise<User> => {
    // 1. DEFINE ADMIN CREDENTIALS
    const ADMIN_EMAIL = "hasnainkhanmrd811@gmail.com";
    const ADMIN_PASS = "Hasnain@#$khan1122";

    const cleanEmail = email.trim();
    const cleanPass = pass.trim();

    // 2. CHECK IF TRYING TO LOG IN AS ADMIN
    if (cleanEmail === ADMIN_EMAIL && cleanPass === ADMIN_PASS) {
        try {
            // Try to sign in with Firebase to get the session token
            const cred = await auth.signInWithEmailAndPassword(cleanEmail, cleanPass);
            
            // Construct Admin Object
            return {
                id: cred.user?.uid || 'admin_master',
                name: 'Nexus Admin',
                email: ADMIN_EMAIL,
                role: UserRole.ADMIN,
                country: 'Pakistan',
                joinDate: new Date().toISOString(),
                coursesEnrolled: [],
                isBlocked: false,
                subscriptionExpiry: new Date(Date.now() + 3650*24*3600*1000).toISOString(),
                walletBalance: 0,
                referralCode: 'ADMIN',
                referralStats: { invited: 0, purchased: 0, rewardClaimed: false }
            };
        } catch (error: any) {
            // If Admin doesn't exist in Firebase yet, create it automatically
            if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                console.log("Admin account not found in Firebase. Creating it now...");
                const newCred = await auth.createUserWithEmailAndPassword(cleanEmail, cleanPass);
                return {
                    id: newCred.user?.uid || 'admin_master',
                    name: 'Nexus Admin',
                    email: ADMIN_EMAIL,
                    role: UserRole.ADMIN,
                    country: 'Pakistan',
                    joinDate: new Date().toISOString(),
                    coursesEnrolled: [],
                    isBlocked: false,
                    subscriptionExpiry: new Date(Date.now() + 3650*24*3600*1000).toISOString(),
                    walletBalance: 0,
                    referralCode: 'ADMIN',
                    referralStats: { invited: 0, purchased: 0, rewardClaimed: false }
                };
            }
            throw error; // Rethrow other errors
        }
    }

    // 3. NORMAL USER LOGIN
    const cred = await auth.signInWithEmailAndPassword(cleanEmail, cleanPass);
    if (!cred.user) throw new Error("Login failed");
    
    // Fetch User Profile
    const snap = await rtdb.ref(`users/${cred.user.uid}`).once('value');
    if (!snap.exists()) {
        // If user exists in Auth but not DB (rare edge case), force logout or handle error
        throw new Error("User profile not found in database.");
    }
    
    return snap.val() as User;
};

export const mockRegister = async (name: string, email: string, pass: string, referralCode?: string): Promise<User> => {
    // Prevent creating account with Admin Email via Signup
    if (email.trim() === "hasnainkhanmrd811@gmail.com") {
        throw new Error("Cannot create admin account via signup. Please login.");
    }

    const cred = await auth.createUserWithEmailAndPassword(email, pass);
    if (!cred.user) throw new Error("Registration failed");
    
    const newUser: User = {
        id: cred.user.uid,
        name,
        email,
        role: UserRole.USER,
        country: 'Pakistan',
        joinDate: new Date().toISOString(),
        coursesEnrolled: [],
        isBlocked: false,
        subscriptionExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 day trial
        walletBalance: 0,
        referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        referralStats: { invited: 0, purchased: 0, rewardClaimed: false }
    };

    if (referralCode) {
        const usersSnap = await rtdb.ref('users').orderByChild('referralCode').equalTo(referralCode).once('value');
        if (usersSnap.exists()) {
             const referrerId = Object.keys(usersSnap.val())[0];
             newUser.referredBy = referrerId;
             const refUser = usersSnap.val()[referrerId];
             await rtdb.ref(`users/${referrerId}/referralStats`).update({ invited: (refUser.referralStats?.invited || 0) + 1 });
        }
    }

    await rtdb.ref(`users/${cred.user.uid}`).set(newUser);
    return newUser;
};

export const seedDatabase = async () => {
    try {
        if(!auth.currentUser) return; // Prevent seeding if not logged in

        // 1. Seed Courses
        const courseSnap = await rtdb.ref('courses').once('value');
        if (!courseSnap.exists()) {
            const courses = [
                { id: 'c1', title: 'Forex Mastery: Zero to Hero', description: 'Complete roadmap to becoming a profitable trader.', price: 49, difficulty: 'Beginner', isPublished: true, instructor: 'Nexus Team', modules: ['Basics', 'Analysis', 'Risk'], rating: 4.9, thumbnail: 'https://images.unsplash.com/photo-1611974765270-ca12586343bb?auto=format&fit=crop&q=80&w=400' },
                { id: 'c2', title: 'Gold (XAUUSD) Sniper', description: 'Advanced strategies for trading Gold volatility.', price: 99, difficulty: 'Advanced', isPublished: true, instructor: 'Master Trader', modules: ['Gold Correl', 'News Trading'], rating: 5, thumbnail: 'https://images.unsplash.com/photo-1621504450168-38f647315d30?auto=format&fit=crop&q=80&w=400' }
            ];
            courses.forEach(async c => await rtdb.ref('courses').push(c));
        }

        // 2. Seed Reviews (Pakistani Profiles)
        const reviewSnap = await rtdb.ref('reviews').once('value');
        if (!reviewSnap.exists()) {
            const pkReviews = [
                { name: 'Ali Hassan', city: 'Lahore', gender: 'male', text: "Best platform for learning. The signals are very accurate." },
                { name: 'Ayesha Khan', city: 'Karachi', gender: 'female', text: "I started with zero knowledge. Now I'm profitable. Thank you Nexus!" },
                { name: 'Bilal Ahmed', city: 'Islamabad', gender: 'male', text: "Investment system is very transparent. Withdrawals are fast." },
                { name: 'Zainab Bibi', city: 'Multan', gender: 'female', text: "Support team is very helpful. Payment method via Easypaisa is easy." },
                { name: 'Usman Malik', city: 'Faisalabad', gender: 'male', text: "The Gold strategy course changed my trading style completely." }
            ];
            
            pkReviews.forEach(async (r, i) => {
                const img = r.gender === 'male' 
                    ? `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100&h=100` 
                    : `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100`;
                
                await rtdb.ref('reviews').push({
                    id: Date.now().toString() + i, userId: 'seed', userName: r.name, userImage: img,
                    rating: 5, text: r.text, country: r.city, date: new Date().toISOString(), isApproved: true
                });
            });
        }

        // 3. Seed Plans
        const planSnap = await rtdb.ref('investmentPlans').once('value');
        if(!planSnap.exists()){
            const plans = [
                { id: 'p1', name: 'Starter Plan', minDeposit: 100, riskLevel: 'Low', expectedReturnRange: '3-5%', description: 'Best for new investors.', features: ['Safe Growth', 'Monthly Payout'] },
                { id: 'p2', name: 'Pro Growth', minDeposit: 1000, riskLevel: 'Medium', expectedReturnRange: '8-12%', description: 'For serious investors.', features: ['Compounding', 'Priority Support'] }
            ];
            plans.forEach(async p => await rtdb.ref('investmentPlans').push(p));
        }

        // 4. Seed Signals
        const sigSnap = await rtdb.ref('signals').once('value');
        if(!sigSnap.exists()){
            await rtdb.ref('signals').push({
                id: 's1', pair: 'XAUUSD', type: 'BUY', entryPrice: 2025, stopLoss: 2015, takeProfit1: 2030, takeProfit2: 2035, takeProfit3: 2045,
                status: 'ACTIVE', timestamp: new Date().toISOString(), description: 'Gold rejecting support zone.'
            });
        }

    } catch(e) { console.error("Seeding error", e); }
};

// --- ADMIN STATS ---
export const getAdminStats = async (): Promise<AdminStats> => {
    try {
        const usersSnap = await rtdb.ref('users').once('value');
        const invSnap = await rtdb.ref('investments').once('value');
        const withdrawSnap = await rtdb.ref('withdrawals').once('value');

        const users = usersSnap.exists() ? Object.values(usersSnap.val()) : [];
        let activePortfolios = 0;
        let totalAUM = 0;
        let totalProfitsDistributed = 0;
        let companyEarnings = 0;
        let pendingDeposits = 0;
        let pendingWithdrawals = 0;

        if (invSnap.exists()) {
            const data = invSnap.val();
            Object.values(data).forEach((userInvs: any) => {
                Object.values(userInvs).forEach((inv: any) => {
                    if (inv.status === 'approved') {
                        activePortfolios++;
                        totalAUM += (inv.amount + (inv.profit || 0) - (inv.withdrawn || 0));
                        totalProfitsDistributed += (inv.profit || 0);
                        companyEarnings += (inv.companyFee || 0);
                    }
                    if (inv.status === 'pending') pendingDeposits++; 
                });
            });
        }

        if (withdrawSnap.exists()) {
            const wData = withdrawSnap.val();
            Object.values(wData).forEach((w: any) => {
                if (w.status === 'PENDING') pendingWithdrawals++;
            });
        }

        return {
            totalUsers: users.length,
            activePortfolios,
            totalAUM,
            totalProfitsDistributed,
            companyEarnings,
            pendingDeposits,
            pendingWithdrawals
        };
    } catch (e) { return { totalUsers: 0, activePortfolios: 0, totalAUM: 0, totalProfitsDistributed: 0, companyEarnings: 0, pendingDeposits: 0, pendingWithdrawals: 0 }; }
};

export const getLogs = async (): Promise<Log[]> => {
    const s = await rtdb.ref('logs').limitToLast(20).once('value');
    return s.exists() ? Object.values(s.val()).reverse() as Log[] : [];
};

// --- INVESTMENT PLANS ---
export const getInvestmentPlans = async (): Promise<InvestmentPlan[]> => {
    const s = await rtdb.ref('investmentPlans').once('value');
    return s.exists() ? Object.values(s.val()) : [];
};
export const createInvestmentPlan = async (plan: InvestmentPlan) => {
    await rtdb.ref('investmentPlans').push({ ...plan, id: Date.now().toString() });
};
export const deleteInvestmentPlan = async (id: string) => {
    const s = await rtdb.ref('investmentPlans').once('value');
    if(s.exists()) {
        const plans = s.val();
        const key = Object.keys(plans).find(k => plans[k].id === id);
        if(key) await rtdb.ref(`investmentPlans/${key}`).remove();
    }
};

// --- USER INVESTMENTS ---
export const createInvestment = async (userId: string, planId: string, amount: number, txnRef: string, method: string, proof: string, notes?: string) => {
    const plans = await getInvestmentPlans();
    const plan = plans.find(p => p.id === planId);
    if (!plan) throw new Error("Plan not found");

    const inv: UserInvestment = {
        id: Date.now().toString(),
        userId, userName: (await getUser(userId)).name,
        planId, planName: plan.name,
        amount, date: new Date().toISOString(),
        status: 'pending',
        profit: 0, companyFee: 0, paymentProof: proof, withdrawRequested: 0, withdrawn: 0,
        paymentMethod: method, transactionRef: txnRef, notes
    };
    await rtdb.ref(`investments/${userId}`).push(inv);
    await logActivity('INVESTMENT_REQUEST', `User ${inv.userName} requested invest $${amount} in ${plan.name}`);
};

export const getRealtimeInvestments = (userId: string, cb: (data: UserInvestment[]) => void) => {
    const ref = rtdb.ref(`investments/${userId}`);
    ref.on('value', (snap) => {
        const data = snap.exists() ? Object.values(snap.val()) as UserInvestment[] : [];
        cb(data);
    });
    return () => ref.off();
};

export const getAllRealtimeInvestments = async (): Promise<UserInvestment[]> => {
    const snap = await rtdb.ref('investments').once('value');
    if (!snap.exists()) return [];
    const all: UserInvestment[] = [];
    Object.values(snap.val()).forEach((userInv: any) => {
        Object.values(userInv).forEach((inv: any) => all.push(inv));
    });
    return all;
};

export const approveInvestment = async (userId: string, investmentId: string) => {
    const ref = rtdb.ref(`investments/${userId}`);
    const snap = await ref.orderByChild('id').equalTo(investmentId).once('value');
    if (snap.exists()) {
        const key = Object.keys(snap.val())[0];
        await ref.child(key).update({ status: 'approved' });
        await logActivity('INVESTMENT_APPROVED', `Approved investment ${investmentId} for user ${userId}`);
    }
};

export const rejectInvestment = async (userId: string, investmentId: string) => {
    const ref = rtdb.ref(`investments/${userId}`);
    const snap = await ref.orderByChild('id').equalTo(investmentId).once('value');
    if (snap.exists()) {
        const key = Object.keys(snap.val())[0];
        await ref.child(key).update({ status: 'rejected' });
    }
};

// --- WITHDRAWALS (Dual System) ---
export const requestWithdrawal = async (req: WithdrawalRequest): Promise<User> => {
    // 1. Wallet Withdrawal: Deduct immediately to hold funds
    if (req.source === 'WALLET') {
        const user = await getUser(req.userId);
        if (user.walletBalance < req.amount) throw new Error("Insufficient balance");
        await rtdb.ref(`users/${req.userId}`).update({ walletBalance: user.walletBalance - req.amount });
        
        await rtdb.ref(`wallet_transactions/${req.userId}`).push({
            id: Date.now().toString(), userId: req.userId, type: 'WITHDRAWAL', 
            amount: req.amount, description: 'Wallet Withdrawal Request', date: new Date().toISOString(), status: 'PENDING'
        } as WalletTransaction);
    }
    
    // 2. Investment Withdrawal: Just log the request, deduction happens on approval/success
    await rtdb.ref('withdrawals').push(req);
    await logActivity('WITHDRAWAL_REQUEST', `${req.userName} requested $${req.amount} via ${req.method} from ${req.source}`);
    return await getUser(req.userId);
};

export const getWithdrawals = async (userId?: string): Promise<WithdrawalRequest[]> => {
    const snap = await rtdb.ref('withdrawals').once('value');
    let all = snap.exists() ? Object.values(snap.val()) as WithdrawalRequest[] : [];
    if (userId) all = all.filter(w => w.userId === userId);
    return all;
};

export const updateWithdrawalStatus = async (id: string, status: 'APPROVED' | 'SUCCESS' | 'REJECTED', adminNote?: string) => {
    const snap = await rtdb.ref('withdrawals').orderByChild('id').equalTo(id).once('value');
    if (snap.exists()) {
        const key = Object.keys(snap.val())[0];
        const w = snap.val()[key] as WithdrawalRequest;
        
        // Refund if Wallet Withdrawal is Rejected
        if (status === 'REJECTED' && w.source === 'WALLET') {
             const user = await getUser(w.userId);
             await rtdb.ref(`users/${w.userId}`).update({ walletBalance: user.walletBalance + w.amount });
             await logActivity('WITHDRAWAL_REFUND', `Refunded $${w.amount} to wallet for user ${w.userId}`);
        }
        
        // If Investment Withdrawal is Approved/Paid, update portfolio 'withdrawn' amount
        if (status === 'SUCCESS' && w.source === 'INVESTMENT') {
            const userRef = rtdb.ref(`investments/${w.userId}`);
            const uSnap = await userRef.once('value');
            if (uSnap.exists()) {
                const invs = uSnap.val();
                let remaining = w.amount;
                // Distribute withdrawal across approved investments
                for (const k in invs) {
                    const inv = invs[k];
                    if (inv.status === 'approved' && remaining > 0) {
                        const avail = (inv.amount + (inv.profit || 0) - (inv.companyFee || 0) - (inv.withdrawn || 0));
                        if(avail > 0) {
                            const take = Math.min(avail, remaining);
                            await userRef.child(k).update({ withdrawn: (inv.withdrawn || 0) + take });
                            remaining -= take;
                        }
                    }
                }
            }
        }
        
        await rtdb.ref(`withdrawals/${key}`).update({ status, adminNote });
    }
};

// --- PAYMENTS & COURSES (REFERRAL LOGIC) ---
export const purchaseCourse = async (userId: string, courseId: string, method: 'WALLET' | 'EXTERNAL', amount: number, coupon?: string, paymentDetails?: any): Promise<User> => {
    const user = await getUser(userId);
    
    // Referral Logic Check Function
    const checkReferralReward = async (referrerId: string) => {
        const referrer = await getUser(referrerId);
        if (!referrer) return;
        
        // 1. Increment Purchased Count for Referrer
        const newPurchasedCount = (referrer.referralStats.purchased || 0) + 1;
        await rtdb.ref(`users/${referrerId}/referralStats`).update({ purchased: newPurchasedCount });

        // 2. Check 15 Invited + 5 Purchased Rule
        if (referrer.referralStats.invited >= 15 && newPurchasedCount >= 5 && !referrer.referralStats.rewardClaimed) {
             // Grant $50 Reward
             await rtdb.ref(`users/${referrerId}`).update({ 
                 walletBalance: referrer.walletBalance + 50,
                 'referralStats/rewardClaimed': true 
             });
             await rtdb.ref(`wallet_transactions/${referrerId}`).push({
                 id: Date.now().toString(), userId: referrerId, type: 'REWARD', amount: 50, 
                 description: 'Referral Milestone Bonus (15 Invites + 5 Buys)', date: new Date().toISOString(), status: 'COMPLETED'
             });
             await logActivity('REFERRAL_REWARD', `Granted $50 to ${referrer.name} for referral milestone.`);
        }
    };

    if (method === 'WALLET') {
        if (user.walletBalance < amount) throw new Error("Insufficient funds");
        
        await rtdb.ref(`users/${userId}`).update({
            walletBalance: user.walletBalance - amount,
            coursesEnrolled: [...(user.coursesEnrolled || []), courseId]
        });

        await rtdb.ref(`wallet_transactions/${userId}`).push({
            id: Date.now().toString(), userId, type: 'SPEND', amount, 
            description: `Course Purchase: ${courseId}`, date: new Date().toISOString(), status: 'COMPLETED'
        });

        // Trigger Referral Logic if user was referred
        if (user.referredBy) {
            await checkReferralReward(user.referredBy);
        }
        
        return await getUser(userId);
    } else {
        await createPayment({
            id: Date.now().toString(), userId, userName: user.name, amount, type: PaymentType.COURSE, 
            itemId: courseId, status: PaymentStatus.PENDING, transactionRef: paymentDetails.transactionRef, 
            paymentMethod: paymentDetails.method, screenshotUrl: paymentDetails.screenshotUrl, date: new Date().toISOString()
        });
        return user;
    }
};

export const validateCoupon = async (code: string): Promise<Coupon> => {
    const s = await rtdb.ref('coupons').orderByChild('code').equalTo(code).once('value');
    if (!s.exists()) throw new Error("Invalid coupon");
    const coupon = Object.values(s.val())[0] as Coupon;
    if (!coupon.isActive) throw new Error("Coupon inactive");
    if (new Date(coupon.expiryDate) < new Date()) throw new Error("Coupon expired");
    if (coupon.usedCount >= coupon.maxUses) throw new Error("Coupon limit reached");
    return coupon;
};

export const createPayment = async (p: Payment) => {
    await rtdb.ref('payments').push(p);
};

export const getPayments = async (): Promise<Payment[]> => {
    const s = await rtdb.ref('payments').once('value');
    return s.exists() ? Object.values(s.val()) : [];
};

export const updatePaymentStatus = async (id: string, status: PaymentStatus) => {
    const s = await rtdb.ref('payments').orderByChild('id').equalTo(id).once('value');
    if(s.exists()) {
        const k = Object.keys(s.val())[0];
        await rtdb.ref(`payments/${k}`).update({ status });
        
        if (status === PaymentStatus.APPROVED) {
            const p = s.val()[k] as Payment;
            // Handle Course Unlock + Referral Logic on Approval
            if (p.type === PaymentType.COURSE && p.itemId) {
                const u = await getUser(p.userId);
                if (!u.coursesEnrolled?.includes(p.itemId)) {
                     await rtdb.ref(`users/${p.userId}`).update({
                         coursesEnrolled: [...(u.coursesEnrolled || []), p.itemId]
                     });
                     // Check Referral Logic
                     if (u.referredBy) {
                         // Logic duplication for simplicity, ideally separate function
                         const referrer = await getUser(u.referredBy);
                         if(referrer) {
                             const count = (referrer.referralStats.purchased || 0) + 1;
                             await rtdb.ref(`users/${u.referredBy}/referralStats`).update({ purchased: count });
                             if(referrer.referralStats.invited >= 15 && count >= 5 && !referrer.referralStats.rewardClaimed) {
                                  await rtdb.ref(`users/${u.referredBy}`).update({ walletBalance: referrer.walletBalance + 50, 'referralStats/rewardClaimed': true });
                             }
                         }
                     }
                }
            }
            if (p.type === PaymentType.SUBSCRIPTION) {
                 await rtdb.ref(`users/${p.userId}`).update({ subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() });
            }
        }
    }
};

export const getPaymentSettings = async (): Promise<PaymentSettings> => {
    const s = await rtdb.ref('settings/payments').once('value');
    if (!s.exists()) return {
        easypaisa: { enabled: true, number: '03001234567', title: 'Nexus Admin', instructions: 'Send money to this Easypaisa account.' },
        jazzcash: { enabled: true, number: '03001234567', title: 'Nexus Admin', instructions: 'Send money to this Jazzcash account.' },
        bank: { enabled: true, bankName: 'Meezan Bank', accountNumber: '0101010101', accountTitle: 'Nexus Institute', iban: 'PK00MEZN0000000000', instructions: 'Inter-bank transfer.' },
        usdt: { enabled: true, network: 'TRC20', address: 'T9y...xxxx', instructions: 'Send only USDT TRC20.' }
    };
    return s.val();
};

export const savePaymentSettings = async (settings: PaymentSettings) => {
    await rtdb.ref('settings/payments').set(settings);
};

// --- USER PROFILE & WALLET ---
export const updateUserProfile = async (userId: string, updates: Partial<User>): Promise<User> => {
    await rtdb.ref(`users/${userId}`).update(updates);
    return await getUser(userId);
};

export const uploadImageToStorage = async (path: string, file: File): Promise<string> => {
    const ref = storage.ref(path);
    await ref.put(file);
    return await ref.getDownloadURL();
};

export const updateUserEmail = async (newEmail: string) => {
    if (!auth.currentUser) throw new Error("Not logged in");
    await auth.currentUser.updateEmail(newEmail);
    // Sync to DB
    await rtdb.ref(`users/${auth.currentUser.uid}`).update({ email: newEmail });
};

export const updateUserPassword = async (newPass: string) => {
    if (!auth.currentUser) throw new Error("Not logged in");
    await auth.currentUser.updatePassword(newPass);
};

export const toggleBlockUser = async (userId: string) => {
    const user = await getUser(userId);
    if (!user) return;
    const newStatus = !user.isBlocked;
    await rtdb.ref(`users/${userId}`).update({ isBlocked: newStatus });
    await logActivity('USER_BLOCK_TOGGLE', `Admin toggled block status for ${user.name} to ${newStatus}`);
};

export const getWalletHistory = async (userId: string): Promise<WalletTransaction[]> => {
    const s = await rtdb.ref(`wallet_transactions/${userId}`).once('value');
    return s.exists() ? Object.values(s.val()).reverse() as WalletTransaction[] : [];
};

// --- INVESTMENT MANAGEMENT (ENHANCED) ---
export const adjustUserPortfolio = async (userId: string, investmentId: string, amount: number, type: 'PROFIT' | 'LOSS') => {
    const invRef = rtdb.ref(`investments/${userId}/${investmentId}`);
    const snap = await invRef.once('value');
    if (!snap.exists()) throw new Error("Investment not found");
    
    const inv = snap.val() as UserInvestment;
    
    // Calculate updates
    let newProfit = (inv.profit || 0);
    let feeChange = 0;

    if (type === 'PROFIT') {
        const fee = amount * 0.20; // 20% Fee on manual profit
        feeChange = fee;
        newProfit += amount;
        
        await invRef.update({
            profit: newProfit,
            companyFee: (inv.companyFee || 0) + fee
        });
        await logActivity('MANUAL_PROFIT', `Added $${amount} profit to ${inv.userName} (ID: ${inv.id})`);
    } else {
        // Loss - No fee deduction, just profit reduction (can go negative)
        newProfit -= amount;
        await invRef.update({
            profit: newProfit
        });
        await logActivity('MANUAL_LOSS', `Deducted $${amount} loss from ${inv.userName} (ID: ${inv.id})`);
    }

    // Record Transaction
    await rtdb.ref(`investment_transactions/${userId}`).push({
        id: Date.now().toString(),
        userId,
        investmentId: inv.id,
        type: type,
        amount: amount,
        date: new Date().toISOString(),
        description: `Manual Admin Adjustment: ${type}`
    });
};

export const getInvestmentTransactions = async (userId: string): Promise<InvestmentTransaction[]> => {
    try {
        const s = await rtdb.ref(`investment_transactions/${userId}`).once('value');
        return s.exists() ? Object.values(s.val()).reverse() as InvestmentTransaction[] : [];
    } catch (e) { return []; }
};

// --- CRUD OPS ---
export const getCourses = async (): Promise<Course[]> => {
    try { const s = await rtdb.ref('courses').once('value'); return s.exists() ? Object.values(s.val()) as Course[] : []; } catch(e) { return []; }
};
export const addCourse = async (course: Course) => { await rtdb.ref('courses').push({ ...course, id: Date.now().toString() }); };
export const updateCourse = async (id: string, updates: Partial<Course>) => {
    const s = await rtdb.ref('courses').once('value');
    if(s.exists()){ const k = Object.keys(s.val()).find(k => s.val()[k].id === id); if(k) await rtdb.ref(`courses/${k}`).update(updates); }
};
export const deleteCourse = async (id: string) => {
    const s = await rtdb.ref('courses').once('value');
    if(s.exists()){ const k = Object.keys(s.val()).find(k => s.val()[k].id === id); if(k) await rtdb.ref(`courses/${k}`).remove(); }
};
export const getSignals = async (): Promise<Signal[]> => {
    try { const s = await rtdb.ref('signals').once('value'); return s.exists() ? (Object.values(s.val()) as Signal[]).sort((a:any,b:any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) : []; } catch (e) { return []; }
};
export const addSignal = async (signal: Signal) => { await rtdb.ref('signals').push({ ...signal, id: Date.now().toString(), timestamp: new Date().toISOString() }); };
export const updateSignal = async (id: string, updates: Partial<Signal>) => {
    const s = await rtdb.ref('signals').once('value');
    if(s.exists()){ const k = Object.keys(s.val()).find(k => s.val()[k].id === id); if(k) await rtdb.ref(`signals/${k}`).update(updates); }
};
export const deleteSignal = async (id: string) => {
    const s = await rtdb.ref('signals').once('value');
    if(s.exists()){ const k = Object.keys(s.val()).find(k => s.val()[k].id === id); if(k) await rtdb.ref(`signals/${k}`).remove(); }
};
export const getCoupons = async (): Promise<Coupon[]> => { const s = await rtdb.ref('coupons').once('value'); return s.exists() ? Object.values(s.val()) : []; };
export const createCoupon = async (c: Coupon) => { await rtdb.ref('coupons').push(c); };
export const deleteCoupon = async (id: string) => { const s = await rtdb.ref('coupons').once('value'); if(s.exists()){ const k = Object.keys(s.val()).find(k => s.val()[k].id === id); if(k) await rtdb.ref(`coupons/${k}`).remove(); } };
export const toggleCouponStatus = async (id: string) => {
    const s = await rtdb.ref('coupons').once('value');
    if(s.exists()){ const k = Object.keys(s.val()).find(k => s.val()[k].id === id); if(k) await rtdb.ref(`coupons/${k}`).update({ isActive: !s.val()[k].isActive }); }
};
export const getReviews = async (): Promise<Review[]> => { try { const s = await rtdb.ref('reviews').once('value'); return s.exists() ? (Object.values(s.val()) as Review[]).reverse() : []; } catch(e) { return []; } };
export const addReview = async (review: Review) => { await rtdb.ref('reviews').push({ ...review, id: Date.now().toString() }); };
export const deleteReview = async (id: string) => {
    const s = await rtdb.ref('reviews').once('value');
    if(s.exists()){ const k = Object.keys(s.val()).find(k => s.val()[k].id === id); if(k) await rtdb.ref(`reviews/${k}`).remove(); }
};
export const getUsers = async (): Promise<User[]> => { const s = await rtdb.ref('users').once('value'); return s.exists() ? Object.values(s.val()) as User[] : []; };