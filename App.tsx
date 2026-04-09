
import { sendEmailVerification } from 'firebase/auth';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { INITIAL_STATE, DAILY_CHARGE, YEARLY_DAILY_CHARGE, STANDARD_BROKER_CHARGES } from './constants';
import { AppState, Voucher, Ledger, StockItem, VoucherType, Strategy, TradeLogic, WalletTransaction, ExpenseCharge } from './types';
import { generateID, generateRefNo, safeFloat, getFinancialYearDates, getFinancialYearLabel, getLocalISODate, generateReferralCode } from './utils';
import { Icon } from './components/Icons';
import { Modal, ConfirmModal, Button, Card, UpgradeModal, ProOverlay } from './components/UI';
import { AuthProvider, useAuth } from './AuthContext';
import { db, auth } from './firebaseConfig';
import { doc, getDoc, setDoc, query, where, collection, getDocs, limit } from 'firebase/firestore';
import { logout } from './authService';

// Views
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import MastersView from './views/MastersView';
import TradeVoucher from './views/TradeVoucher';
import ExpenseVoucher from './views/ExpenseVoucher';
import FundVoucher from './views/FundVoucher';
import { MonthlyRegister, DayBook, StockAnalysis, LedgerView, ProfitLoss, BalanceSheet, StrategyReport } from './views/Reports';
import { ProfileView } from './views/ProfileView';
import { ReferralView } from './views/ReferralView';
import ToolsView from './views/ToolsView';
import LandingPage from './views/LandingPage';
import AdminView from './views/AdminView';
import { WithdrawView } from './views/WithdrawView';
import TradingJournal from './src/pages/TradingJournal';

const OWNER_EMAILS = ['admin@traderkhata.com', 'ythdofficial@gmail.com'];

const VerificationView: React.FC<{ user: any, notify: any }> = ({ user, notify }) => {
  const [isSending, setIsSending] = useState(false);

  const resendEmail = async () => {
    if (isSending) return;
    setIsSending(true);
    try {
      await sendEmailVerification(user);
      notify("Activation link re-dispatched! Please check your inbox.", "success");
    } catch (e: any) {
      notify(e.message, "error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-mesh p-6">
      <div className="max-w-md w-full animate-in fade-in zoom-in duration-700">
        <Card className="p-0 border-2 border-slate-950 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] overflow-hidden bg-white rounded-[40px]">
          {/* Header Branding */}
          <div className="bg-slate-950 p-8 flex flex-col items-center text-center space-y-4">
            <div className="w-20 h-20 bg-blue-600 rounded-[28px] flex items-center justify-center shadow-2xl ring-4 ring-slate-900 animate-pulse">
              <Icon name="shield-check" size={40} className="text-white" />
            </div>
            <div className="space-y-1">
              <h1 className="text-white font-black text-lg tracking-[0.2em] uppercase">Trader Khata</h1>
              <p className="text-blue-400 font-black text-[8px] tracking-[0.3em] uppercase">Identity Verification System</p>
            </div>
          </div>

          <div className="p-10 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black text-slate-950 tracking-tighter uppercase leading-none">Security Clearance</h2>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-100">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                <span className="text-[9px] font-black uppercase tracking-widest">Awaiting Activation</span>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 space-y-4 text-center">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-relaxed">
                A secure activation link has been dispatched to:
              </p>
              <p className="text-blue-600 font-black text-base break-all uppercase tracking-tight">
                {user.email}
              </p>
              <div className="h-px bg-slate-200 w-12 mx-auto" />
              <p className="text-slate-700 font-bold text-xs leading-relaxed uppercase">
                Please verify your address to unlock your institutional-grade trading ledger and ensure the highest level of data integrity.
              </p>
            </div>

            <div className="space-y-4">
              <Button
                onClick={() => window.location.reload()}
                className="w-full h-14 bg-slate-950 text-white uppercase tracking-[0.2em] font-black text-xs shadow-xl hover:bg-black transition-all active:scale-95"
              >
                ACCESS DASHBOARD
              </Button>

              <div className="flex flex-col items-center gap-6 pt-2">
                <button
                  disabled={isSending}
                  onClick={resendEmail}
                  className="group flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-colors disabled:opacity-50"
                >
                  <Icon name="refresh-cw" size={12} className={isSending ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'} />
                  {isSending ? "Dispatching..." : "Resend Activation Link"}
                </button>

                <button
                  onClick={() => logout()}
                  className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-red-600 transition-colors py-2 px-4 border border-transparent hover:border-slate-100 rounded-xl"
                >
                  Logout & Use Different Identity
                </button>
              </div>
            </div>
          </div>
        </Card>

        <p className="text-center mt-8 text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">
          End-to-End Encrypted Registry
        </p>
      </div>
    </div>
  );
};

const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) setIsVisible(true);
      else setIsVisible(false);
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  if (!isVisible) return null;
  return (
    <button onClick={scrollToTop} className="fixed bottom-20 right-6 z-[100] p-4 bg-slate-950 text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all border-2 border-slate-700">
      <Icon name="chevron-up" size={24} />
    </button>
  );
};

const AppContent: React.FC = () => {
  const { currentUser } = useAuth();
  const [data, setData] = useState<AppState>(INITIAL_STATE);
  const [viewStack, setViewStack] = useState<string[]>(['DASHBOARD']);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const view = viewStack[viewStack.length - 1];
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [editingStockFromVoucher, setEditingStockFromVoucher] = useState<StockItem | null>(null);
  const [notification, setNotification] = useState<{ msg: string; type: string } | null>(null);
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: (() => void) | null; type: "danger" | "primary" }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: null,
    type: 'danger'
  });

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const [dateRange, setDateRange] = useState(getFinancialYearDates());

  // Capture Referral Code from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      localStorage.setItem('pending_referral_code', ref);
      // Clean up URL without refreshing
      const newUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  const notify = useCallback((msg: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const isAdmin = useMemo(() => {
    return currentUser && (OWNER_EMAILS.includes(currentUser.email || '') || data.user?.role === 'admin');
  }, [currentUser, data.user]);

  const handlePlatformExit = async () => {
    try {
      await logout();
      setDbError(null);
    } catch (e) {
      console.error("Logout failed", e);
    }
  };

  useEffect(() => {
    if (!currentUser) {
      setIsLoading(false);
      setDbError(null);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      setDbError(null);
      try {
        const [termSnap, docSnap] = await Promise.all([
          getDoc(doc(db, "terminatedUsers", currentUser.uid)),
          getDoc(doc(db, "users", currentUser.uid))
        ]);

        if (termSnap.exists()) {
          setDbError("ACCOUNT_TERMINATED");
          setIsLoading(false);
          return;
        }

        if (docSnap.exists()) {
          const cloudData = docSnap.data() as any;
          const mergedData: AppState = {
            ...INITIAL_STATE,
            ...cloudData,
            user: { ...INITIAL_STATE.user, ...cloudData.user },
            settings: { ...INITIAL_STATE.settings, ...cloudData.settings },
            ledgers: cloudData.ledgers || INITIAL_STATE.ledgers,
            stockItems: cloudData.stockItems || INITIAL_STATE.stockItems,
            vouchers: cloudData.vouchers || [],
            recycleBin: cloudData.recycleBin || [],
            strategies: cloudData.strategies || INITIAL_STATE.strategies,
            tradeLogics: cloudData.tradeLogics || INITIAL_STATE.tradeLogics,
            executionModes: cloudData.executionModes || INITIAL_STATE.executionModes,
            savedChargeNames: cloudData.savedChargeNames || INITIAL_STATE.savedChargeNames,
          };
          if (!mergedData.user.email) mergedData.user.email = currentUser.email || undefined;
          if (!mergedData.user.joinedAt) mergedData.user.joinedAt = new Date().toISOString();
          
          // Strict plan & trial validation
          const todayISO = new Date().toISOString().split('T')[0];
          
          if (mergedData.user.trialActive && mergedData.user.trialExpiry && mergedData.user.trialExpiry < todayISO) {
            mergedData.user.trialActive = false;
            mergedData.user.planType = 'FREE';
            
            // Queue the post-trial conversion prompt
            setTimeout(() => {
              setConfirmDialog({
                isOpen: true,
                title: "Your Pro trial has ended.",
                message: "You’ve seen your trading patterns for 3 days 🙂\n\nNow the real question is —\nwill you keep guessing or start improving?",
                confirmText: "Upgrade to Pro",
                cancelText: "Continue Free",
                type: "primary",
                onConfirm: () => setIsUpgradeModalOpen(true)
              });
            }, 1500);
          } else if (!mergedData.user.planExpiry || mergedData.user.planExpiry < todayISO) {
            if (!mergedData.user.trialActive) {
              mergedData.user.planType = 'FREE';
            }
          }

          if (mergedData.user.trialActive && mergedData.user.trialExpiry && mergedData.user.trialExpiry >= todayISO) {
            const diffMs = new Date(mergedData.user.trialExpiry).getTime() - new Date(todayISO).getTime();
            const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24)) || 1;
            setTimeout(() => {
              if (daysLeft === 1) {
                notify("Last day of your Pro trial ⚠️", "warning");
              } else {
                notify(`Pro Trial Active (${daysLeft} day${daysLeft !== 1 ? 's' : ''} left)`, "success");
              }
            }, 2000);
          }
          
          setData(mergedData);
        } else {
          const nowStr = new Date().toISOString();
          let referredBy: string | undefined = undefined;

          // Check for pending referral
          const pendingRefCode = localStorage.getItem('pending_referral_code');
          if (pendingRefCode) {
            try {
              const q = query(collection(db, "users"), where("user.referralCode", "==", pendingRefCode), limit(1));
              const querySnapshot = await getDocs(q);
              if (!querySnapshot.empty) {
                referredBy = querySnapshot.docs[0].id;
                console.log("Referrer linked:", referredBy);
              }
              localStorage.removeItem('pending_referral_code');
            } catch (e) {
              console.error("Error linking referral:", e);
            }
          }

          const initial: AppState = {
            ...INITIAL_STATE,
            user: {
              ...INITIAL_STATE.user,
              userId: currentUser.displayName || currentUser.email?.split('@')[0] || "Trader",
              email: currentUser.email || undefined,
              referralCode: generateReferralCode(),
              referredBy,
              role: OWNER_EMAILS.includes(currentUser.email || '') ? 'admin' : 'user',
              joinedAt: nowStr
            }
          };
          await setDoc(doc(db, "users", currentUser.uid), initial);
          setData(initial);
        }
      } catch (err: any) {
        setDbError("Database Connection Failed: " + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || isLoading || dbError || data === INITIAL_STATE) return;

    // Trial Eligibility Event Check
    const isEligibleView = view === 'DASHBOARD' || view.startsWith('REPORT');
    if (data.user.planType === 'FREE' && !data.user.trialUsed && !data.user.trialPromptShown && isEligibleView) {
      const trades = data.vouchers.filter(v => v.type === VoucherType.TRADE);
      const distinctDays = new Set(trades.map(v => v.date)).size;
      
      const isEligible = trades.length >= 8 || distinctDays >= 2;
      
      if (isEligible) {
        setData(prev => ({ ...prev, user: { ...prev.user, trialPromptShown: true } }));
        setConfirmDialog({
          isOpen: true,
          title: "Unlock 3-Day Pro Trial",
          message: "You're already consistent 👍\n\nWant to unlock Pro for 3 days and see where you're going wrong?",
          confirmText: "Unlock 3-Day Pro Trial",
          cancelText: "Maybe Later",
          type: "primary",
          onConfirm: () => {
            const expiry = new Date();
            expiry.setDate(expiry.getDate() + 3);
            setData(p => ({
              ...p,
              user: {
                ...p.user,
                planType: 'PRO',
                trialActive: true,
                trialUsed: true,
                trialExpiry: expiry.toISOString().split('T')[0]
              }
            }));
            notify("Pro Trial Active (3 days left)", "success");
          }
        });
      }
    }

    const timeoutId = setTimeout(async () => {
      setIsSyncing(true);
      try { await setDoc(doc(db, "users", currentUser.uid), data); }
      catch (e: any) { console.error("Sync error", e); }
      finally { setIsSyncing(false); }
    }, 1500);
    return () => clearTimeout(timeoutId);
  }, [data, view, currentUser, isLoading, dbError]);

  const filteredData = useMemo((): AppState => {
    const selected = data.settings?.selectedPeriod || 'ALL';
    const vouchers = data.vouchers || [];
    if (selected === 'ALL' || vouchers.length === 0) return data;
    let filteredVouchers: Voucher[] = [];
    if (selected === 'CUSTOM') {
      if (data.settings.globalCustomRange) {
        const { start, end } = data.settings.globalCustomRange;
        filteredVouchers = vouchers.filter(v => v.date >= start && v.date <= end);
      } else return data;
    } else if (selected.includes('-')) {
      filteredVouchers = vouchers.filter(v => getFinancialYearLabel(v.date) === selected);
    } else {
      filteredVouchers = vouchers.filter(v => v.date.startsWith(selected));
    }
    if (filteredVouchers.length === 0 && vouchers.length > 0 && selected !== 'CUSTOM') return data;
    return { ...data, vouchers: filteredVouchers };
  }, [data]);

  const navigate = useCallback((newView: string) => {
    if (newView === view) return;
    setViewStack(prev => [...prev, newView]);
    setIsSidebarOpen(false);
  }, [view]);

  const goBack = useCallback(() => { if (viewStack.length > 1) setViewStack(prev => prev.slice(0, -1)); }, [viewStack]);

  const updateData = useCallback((newDataFn: (prev: AppState) => AppState) => {
    setData(prev => {
      const next = newDataFn(prev);
      if (!next.user) next.user = prev.user || INITIAL_STATE.user;
      return next;
    });
  }, []);

  const upgradeToPro = useCallback((plan: 'monthly' | 'yearly') => {
    updateData((prev) => {
      const pExpiry = new Date();
      pExpiry.setDate(pExpiry.getDate() + (plan === 'monthly' ? 30 : 365));
      return {
        ...prev,
        user: {
          ...prev.user,
          planType: 'PRO',
          planExpiry: pExpiry.toISOString().split('T')[0]
        }
      };
    });
    setIsUpgradeModalOpen(false);
    notify("Pro Activated 🚀", "success");
  }, [updateData, notify]);

  const addLedger = (l: Omit<Ledger, 'id'>) => {
    const id = generateID();
    updateData(p => {
      const newLedgers = [...p.ledgers, { ...l, id }];
      let newSettings = { ...p.settings };
      if (l.type === 'Broker') {
        newSettings.expenseTemplates = { ...newSettings.expenseTemplates, [id]: STANDARD_BROKER_CHARGES };
      }
      return { ...p, ledgers: newLedgers, settings: newSettings };
    });
    notify("Ledger Created");
    return id;
  };

  const updateLedger = (id: string, l: Omit<Ledger, 'id'>) => {
    updateData(p => ({ ...p, ledgers: p.ledgers.map(item => item.id === id ? { ...l, id } : item) }));
    notify("Ledger Updated");
  };

  const deleteLedger = (id: string) => {
    if (data.vouchers.some(v => v.ledgerId === id || v.brokerId === id)) return notify("Cannot Delete: Used in entries", "error");
    updateData(p => ({ ...p, ledgers: p.ledgers.filter(x => x.id !== id) }));
    notify("Ledger Deleted");
  };

  const addStockItem = (s: Omit<StockItem, 'id'>) => {
    const id = generateID();
    updateData(p => ({ ...p, stockItems: [...p.stockItems, { ...s, id }] }));
    notify("Stock Created");
    return id;
  };

  const updateStockItem = (id: string, s: Omit<StockItem, 'id'>) => {
    updateData(p => ({ ...p, stockItems: p.stockItems.map(item => item.id === id ? { ...s, id } : item) }));
    notify("Stock Updated");
  };

  const deleteStockItem = (id: string) => {
    if (data.vouchers.some(v => v.type === VoucherType.TRADE && v.lines?.some(l => l.scriptId === id))) return notify("Cannot Delete: Used in trades", "error");
    updateData(p => ({ ...p, stockItems: p.stockItems.filter(x => x.id !== id) }));
    notify("Stock Deleted");
  };

  const deleteVoucher = (id: string) => {
    setConfirmDialog({
      isOpen: true, title: "Delete Entry?", message: "This will move the transaction to the Recycle Bin.",
      onConfirm: () => {
        updateData(prev => {
          const vouchers = prev.vouchers || [];
          const voucher = vouchers.find(v => v.id === id);
          if (!voucher) return prev;
          return { ...prev, vouchers: vouchers.filter(v => v.id !== id), recycleBin: [...(prev.recycleBin || []), { ...voucher, deletedAt: new Date().toISOString() }] };
        });
        notify("Deleted", "success");
        setConfirmDialog(p => ({ ...p, isOpen: false }));
      },
      type: 'danger'
    });
  };

  const saveVoucher = (v: Voucher) => {
    updateData(p => {
      let updatedUser = { ...p.user };
      updatedUser.lastActivityDate = new Date().toISOString();

      let newSavedCharges = [...(p.savedChargeNames || [])];
      if (v.type === VoucherType.EXPENSE && v.charges) {
        v.charges.forEach(c => { if (c.name) { const cleanName = c.name.trim().toUpperCase(); if (!newSavedCharges.some(n => n.toUpperCase() === cleanName)) newSavedCharges.push(cleanName); } });
      }
      const vouchers = p.vouchers || [];
      const idx = vouchers.findIndex(x => x.id === v.id);
      const newVouchers = idx > -1 ? vouchers.map(x => x.id === v.id ? v : x) : [...vouchers, { ...v, id: v.id || generateID() }];
      return { ...p, vouchers: newVouchers, user: updatedUser, savedChargeNames: newSavedCharges };
    });
    notify("Saved successfully");
    const isEdit = !!editingVoucher;
    setEditingVoucher(null);
    if (isEdit) goBack();
  };

  const addStrategy = (name: string) => { const id = generateID(); updateData(p => ({ ...p, strategies: [...(p.strategies || []), { id, name }] })); notify("Strategy Created"); };
  const updateStrategy = (id: string, name: string) => { updateData(p => ({ ...p, strategies: (p.strategies || []).map(s => s.id === id ? { ...s, name } : s) })); notify("Strategy Updated"); };
  const deleteStrategy = (id: string) => { if (data.vouchers.some(v => v.strategyId === id)) return notify("Cannot delete used strategy", "error"); updateData(p => ({ ...p, strategies: (p.strategies || []).filter(s => s.id !== id) })); notify("Strategy Removed"); };
  const addTradeLogic = (name: string) => { const id = generateID(); updateData(p => ({ ...p, tradeLogics: [...(p.tradeLogics || []), { id, name }] })); notify("Setup Logic Added"); };
  const updateTradeLogic = (id: string, newName: string) => {
    updateData(p => {
      const oldName = (p.tradeLogics || []).find(l => l.id === id)?.name;
      return { ...p, tradeLogics: (p.tradeLogics || []).map(l => l.id === id ? { ...l, name: newName } : l), vouchers: (p.vouchers || []).map(v => v.tradeLogic === oldName ? { ...v, tradeLogic: newName } : v) };
    });
    notify("Setup Logic Updated Globally");
  };
  const deleteTradeLogic = (id: string) => {
    const logic = (data.tradeLogics || []).find(l => l.id === id);
    if (data.vouchers.some(v => v.tradeLogic === logic?.name)) return notify("Cannot delete used logic", "error");
    updateData(p => ({ ...p, tradeLogics: (p.tradeLogics || []).filter(l => l.id !== id) }));
    notify("Setup Logic Removed");
  };
  const addExecutionMode = (name: string) => { const id = generateID(); updateData(p => ({ ...p, executionModes: [...(p.executionModes || []), { id, name }] })); notify("Execution Mode Added"); };
  const updateExecutionMode = (id: string, name: string) => { updateData(p => ({ ...p, executionModes: (p.executionModes || []).map(m => m.id === id ? { ...m, name } : m) })); notify("Mode Updated"); };
  const deleteExecutionMode = (id: string) => { if (data.vouchers.some(v => v.executionMode === id)) return notify("Cannot delete used mode", "error"); updateData(p => ({ ...p, executionModes: (p.executionModes || []).filter(m => m.id !== id) })); notify("Mode Removed"); };

  const updateChargeNameMaster = useCallback((oldName: string, newName: string) => {
    const cleanNewName = newName.trim().toUpperCase();
    updateData(p => ({
      ...p, savedChargeNames: (p.savedChargeNames || []).map(n => n.trim().toUpperCase() === oldName.trim().toUpperCase() ? cleanNewName : n),
      vouchers: (p.vouchers || []).map(v => ({ ...v, charges: (v.charges as ExpenseCharge[] | undefined)?.map(c => c.name.trim().toUpperCase() === oldName.trim().toUpperCase() ? { ...c, name: cleanNewName } : c) })),
      settings: { ...p.settings, expenseTemplates: Object.fromEntries(Object.entries(p.settings.expenseTemplates || {}).map(([bid, charges]) => [bid, (charges as ExpenseCharge[]).map(c => c.name.trim().toUpperCase() === oldName.trim().toUpperCase() ? { ...c, name: cleanNewName } : c)])) }
    }));
    notify("Charge Category Renamed");
  }, [updateData, notify]);

  const deleteChargeNameMaster = useCallback((name: string) => {
    if (data.vouchers.some(v => v.charges?.some(c => c.name.trim().toUpperCase() === name.trim().toUpperCase()))) return notify("Cannot delete: Category is used in transactions", "error");
    setConfirmDialog({
      isOpen: true, title: "Delete Category?", message: `This will remove "${name}" from the master list.`,
      onConfirm: () => {
        updateData(p => ({ ...p, savedChargeNames: (p.savedChargeNames || []).filter(n => n.trim().toUpperCase() !== name.trim().toUpperCase()) }));
        notify("Category Removed");
        setConfirmDialog(p => ({ ...p, isOpen: false }));
      },
      type: 'danger'
    });
  }, [data.vouchers, updateData, notify]);

  const restoreVoucher = (id: string) => {
    updateData(prev => {
      const recycleBin = prev.recycleBin || [];
      const voucher = recycleBin.find(v => v.id === id);
      if (!voucher) return prev;
      const { deletedAt, ...rest } = voucher;
      return { ...prev, recycleBin: recycleBin.filter(v => v.id !== id), vouchers: [...(prev.vouchers || []), rest] };
    });
    notify("Entry Restored");
  };

  const permanentDelete = (id: string) => { updateData(p => ({ ...p, recycleBin: (p.recycleBin || []).filter(x => x.id !== id) })); notify("Permanently Removed", "error"); };

  const metrics = useMemo(() => {
    let openingCapital = 0;
    let brokerMetrics: Record<string, any> = {};
    
    data.ledgers.forEach(l => {
      if (l.type === 'Capital Account') {
        openingCapital += safeFloat(l.openingBalance);
      }
      if (['Broker', 'Bank Account', 'Bank', 'Cash'].includes(l.type)) {
        openingCapital += safeFloat(l.openingBalance); // Brokers' and Banks' initial balance IS your starting capital
        brokerMetrics[l.id] = { id: l.id, balance: safeFloat(l.openingBalance), realizedPL: 0, grossTradingPL: 0, totalExpenses: 0, expenseBreakdown: {}, name: l.name, type: l.type };
      }
    });

    let tradingGain = 0;
    let tradingLoss = 0;
    let totalBrokerCharges = 0;
    let totalOtherExpenses = 0;
    let totalFundAdded = 0;
    let totalWithdrawals = 0;
    let externalLiabilities = 0;
    let globalInvested = 0;

    let fundsBeforeRange = 0;
    let grossTradingPLBeforeRange = 0;
    let brokerExpensesBeforeRange = 0;
    let otherExpensesBeforeRange = 0;

    const inRange = (d: string) => d >= dateRange.start && d <= dateRange.end;
    const isBefore = (d: string) => d < dateRange.start;

    const vouchers = filteredData.vouchers || [];
    vouchers.forEach(v => {
      if (v.date > dateRange.end) return;
      if (v.type === VoucherType.FUND) {
        const amt = safeFloat(v.amount);
        const isTransferSourceAnAsset = v.transferToLedgerId && !!brokerMetrics[v.transferToLedgerId];
        
        if (v.subType === 'Deposit') {
          if (v.ledgerId && brokerMetrics[v.ledgerId]) brokerMetrics[v.ledgerId].balance += amt;
          if (!isTransferSourceAnAsset) {
            if (inRange(v.date)) totalFundAdded += amt;
            else if (isBefore(v.date)) fundsBeforeRange += amt;
          } else {
            brokerMetrics[v.transferToLedgerId].balance -= amt;
          }
        } else if (v.subType === 'Withdraw' || v.subType === 'Withdrawal') {
          if (v.ledgerId && brokerMetrics[v.ledgerId]) brokerMetrics[v.ledgerId].balance -= amt;
          if (!isTransferSourceAnAsset) {
            if (inRange(v.date)) totalWithdrawals += amt;
            else if (isBefore(v.date)) fundsBeforeRange -= amt;
          } else {
            brokerMetrics[v.transferToLedgerId].balance += amt;
          }
        }
      }
      
      if (v.type === VoucherType.EXPENSE) {
        const amt = safeFloat(v.amount);
        const bId = v.ledgerId || v.brokerId || '';
        const ledger = data.ledgers.find(l => l.id === bId);
        const isBroker = ledger?.type === 'Broker';
        
        if (bId && brokerMetrics[bId]) {
          brokerMetrics[bId].balance -= amt;
          if (isBroker) {
            if (inRange(v.date)) {
              brokerMetrics[bId].realizedPL -= amt; 
              brokerMetrics[bId].totalExpenses += amt; 
              totalBrokerCharges += amt;
              v.charges?.forEach(c => { brokerMetrics[bId].expenseBreakdown[c.name] = (brokerMetrics[bId].expenseBreakdown[c.name] || 0) + safeFloat(c.amount); });
            } else if (isBefore(v.date)) {
              brokerExpensesBeforeRange += amt;
            }
          } else {
            if (inRange(v.date)) totalOtherExpenses += amt;
            else if (isBefore(v.date)) otherExpensesBeforeRange += amt;
          }
        } else if (!isBroker) {
          if (inRange(v.date)) {
            totalOtherExpenses += amt;
            if (!brokerMetrics[bId]) externalLiabilities += amt;
          } else if (isBefore(v.date)) {
            otherExpensesBeforeRange += amt;
            if (!brokerMetrics[bId]) externalLiabilities += amt; // Assuming previous untracked expenses also form liability
          }
        }
      }
    });

    const tradeGroups: Record<string, any> = {};
    vouchers.filter(v => v.type === VoucherType.TRADE).forEach(v => {
      if (v.date > dateRange.end) return;
      if (!tradeGroups[v.refNo]) tradeGroups[v.refNo] = { netFlow: 0, status: 'Hold', completionDate: null, brokerId: v.brokerId, vouchers: [] };
      const tg = tradeGroups[v.refNo]; tg.vouchers.push(v);
      if (v.status === 'Complete') { tg.status = 'Complete'; if (!tg.completionDate || v.date > tg.completionDate) tg.completionDate = v.date; }
      v.lines?.forEach(l => { const val = safeFloat(l.qty) * safeFloat(l.rate); tg.netFlow += (l.type === 'Sell' ? val : -val); });
    });

    Object.values(tradeGroups).forEach(tg => {
      tg.vouchers.forEach((v: Voucher) => {
        if (v.date <= dateRange.end && tg.brokerId && brokerMetrics[tg.brokerId]) {
          let vFlow = 0; v.lines?.forEach(l => { const val = safeFloat(l.qty) * safeFloat(l.rate); vFlow += (l.type === 'Sell' ? val : -val); });
          brokerMetrics[tg.brokerId].balance += vFlow;
        }
      });
      if (tg.status === 'Complete' && inRange(tg.completionDate)) {
        if (tg.brokerId && brokerMetrics[tg.brokerId]) { 
          brokerMetrics[tg.brokerId].realizedPL += tg.netFlow; 
          brokerMetrics[tg.brokerId].grossTradingPL += tg.netFlow; 
        }
        if (tg.netFlow > 0) tradingGain += tg.netFlow;
        else tradingLoss += Math.abs(tg.netFlow);
        
      } else if (tg.status === 'Complete' && isBefore(tg.completionDate)) {
        grossTradingPLBeforeRange += tg.netFlow;
      }
      if (tg.status === 'Hold' && (!tg.completionDate || tg.completionDate > dateRange.end)) globalInvested += Math.abs(tg.netFlow);
    });

    const totalBrokerBalance = Object.values(brokerMetrics).reduce((a, b) => a + b.balance, 0);
    const netTradingPL = tradingGain - tradingLoss;
    const finalNetProfit = netTradingPL - totalBrokerCharges - totalOtherExpenses;

    const openingCapitalForPeriod = openingCapital + fundsBeforeRange + (grossTradingPLBeforeRange - brokerExpensesBeforeRange - otherExpensesBeforeRange);
    const netCapitalInvested = openingCapitalForPeriod + totalFundAdded - totalWithdrawals;
    
    // Safety check for ROI divide by 0
    const roi = netCapitalInvested > 0 ? (finalNetProfit / netCapitalInvested) * 100 : 0;

    return {
      capital: openingCapitalForPeriod,
      brokerMetrics,
      totalBrokerBalance,
      grossTradingPL: netTradingPL,
      totalExpenses: totalBrokerCharges + totalOtherExpenses,
      brokerExpenses: totalBrokerCharges,
      otherExpenses: totalOtherExpenses,
      realizedPL: finalNetProfit,
      roi,
      investedValue: globalInvested,
      netWorth: totalBrokerBalance + globalInvested,
      totalAssets: totalBrokerBalance + globalInvested,
      externalLiabilities,
      totalFundAdded,
      totalWithdrawals,
      netCapitalInvested
    };
  }, [data, filteredData, dateRange]);

  const handleDrillDown = useCallback((ledgerId: string) => { setEditingVoucher({ ledgerId } as any); navigate('REPORT_LEDGER'); }, [navigate]);
  const handleEdit = (v: Voucher) => { setEditingVoucher(v); navigate('VOUCHER_' + v.type.toUpperCase()); };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 gap-6">
        <Icon name="loader" size={48} className="animate-spin text-blue-600" />
        <h2 className="text-xl font-black text-slate-950 uppercase tracking-widest">Waking up the Ledger...</h2>
      </div>
    );
  }

  if (!currentUser) return <LandingPage onLaunch={() => { }} />;

  // Professional Identity Wall
  if (!currentUser.emailVerified) {
    return <VerificationView user={currentUser} notify={notify} />;
  }

  if (dbError === "ACCOUNT_TERMINATED") {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-950 p-8 overflow-y-auto">
        <div className="max-w-xl text-center space-y-8 py-10 bg-white p-12 rounded-[48px] shadow-3xl border-4 border-red-600 animate-in fade-in zoom-in duration-500">
          <div className="w-24 h-24 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl ring-8 ring-red-50"><Icon name="user-x" size={48} /></div>
          <div className="space-y-2"><h2 className="text-3xl font-black text-slate-950 uppercase tracking-tight leading-none">Access Locked</h2><p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Identity Ban Active</p></div>
          <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-100"><p className="text-slate-700 font-bold text-sm leading-relaxed uppercase text-center">Your access to this platform has been restricted by the administrator. Your data remains secure in our registry, but this account is currently blacklisted from active sessions.</p></div>
          <Button onClick={handlePlatformExit} className="w-full h-16 bg-slate-950 shadow-xl uppercase tracking-widest font-black text-white hover:bg-black transition-all">EXIT PLATFORM</Button>
        </div>
      </div>
    );
  }

  if (dbError) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white p-8 overflow-y-auto">
        <div className="max-w-xl text-center space-y-8 py-10">
          <div className="w-24 h-24 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl ring-4 ring-red-50"><Icon name="lock" size={48} /></div>
          <h2 className="text-3xl font-black text-slate-950 uppercase tracking-tight">Access Denied</h2><p className="text-slate-500 font-bold">{dbError}</p>
          <Button onClick={() => window.location.reload()} className="w-full h-14 bg-slate-950 shadow-xl uppercase tracking-widest">RETRY CONNECTION</Button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    const commonProps = { data: filteredData, notify, onBack: goBack, onTriggerUpgrade: () => setIsUpgradeModalOpen(true) };
    switch (view) {
      case 'DASHBOARD': return <Dashboard {...commonProps} metrics={metrics} dateRange={dateRange} setDateRange={setDateRange} onDrillDown={handleDrillDown} />;
      case 'MASTERS': return <MastersView {...commonProps} addLedger={addLedger} updateLedger={updateLedger} addStockItem={addStockItem} updateStockItem={updateStockItem} deleteLedger={deleteLedger} deleteStockItem={deleteStockItem} addStrategy={addStrategy} updateStrategy={updateStrategy} deleteStrategy={deleteStrategy} addTradeLogic={addTradeLogic} updateTradeLogic={updateTradeLogic} deleteTradeLogic={deleteTradeLogic} addExecutionMode={addExecutionMode} updateExecutionMode={updateExecutionMode} deleteExecutionMode={deleteExecutionMode} updateData={updateData} onStrategyReport={() => navigate('REPORT_STRATEGY')} onStockAnalysis={(sid) => { setEditingVoucher({ scriptId: sid } as any); navigate('REPORT_STOCK'); }} onLedgerStatement={(lid) => { setEditingVoucher({ ledgerId: lid } as any); navigate('REPORT_LEDGER'); }} updateChargeName={updateChargeNameMaster} deleteChargeName={deleteChargeNameMaster} onQuickTrade={(sid, type) => { setEditingVoucher({ scriptId: sid, lines: [{ id: generateID(), type, scriptId: sid, qty: 0, rate: 0 }] } as any); navigate('VOUCHER_TRADE'); }} onQuickFund={(lid, type) => { setEditingVoucher({ ledgerId: lid, subType: type } as any); navigate('VOUCHER_FUND'); }} onQuickExpense={(lid) => { setEditingVoucher({ ledgerId: lid } as any); navigate('VOUCHER_EXPENSE'); }} />;
      case 'VOUCHER_TRADE': return <TradeVoucher {...commonProps} metrics={metrics} onSave={saveVoucher} editingVoucher={editingVoucher} onOpenLedgerCreate={() => setIsLedgerModalOpen(true)} onOpenStockCreate={() => { setEditingStockFromVoucher(null); setIsStockModalOpen(true); }} onEditStock={(sid) => { setEditingStockFromVoucher(data.stockItems.find(s => s.id === sid) || null); setIsStockModalOpen(true); }} onDeleteStock={deleteStockItem} addStrategy={addStrategy} updateStrategy={updateStrategy} deleteStrategy={initialState => { }} addTradeLogic={addTradeLogic} updateTradeLogic={updateTradeLogic} deleteTradeLogic={deleteTradeLogic} addExecutionMode={addExecutionMode} updateExecutionMode={updateExecutionMode} deleteExecutionMode={deleteExecutionMode} requestConfirm={(title, msg, onC, type) => setConfirmDialog({ isOpen: true, title, message: msg, onConfirm: () => { onC(); setConfirmDialog(p => ({ ...p, isOpen: false })) }, type: type || 'danger' })} />;
      case 'VOUCHER_EXPENSE': return <ExpenseVoucher {...commonProps} onSave={saveVoucher} editingVoucher={editingVoucher} onOpenLedgerCreate={() => setIsLedgerModalOpen(true)} />;
      case 'VOUCHER_FUND': return <FundVoucher {...commonProps} onSave={saveVoucher} editingVoucher={editingVoucher} onOpenLedgerCreate={() => setIsLedgerModalOpen(true)} />;
      case 'REPORT_STRATEGY': return <StrategyReport {...commonProps} onEdit={handleEdit} isFree={data.user.planType === 'FREE'} onUpgrade={() => setIsUpgradeModalOpen(true)} />;
      case 'REPORT_MONTHLY': return <MonthlyRegister {...commonProps} setView={navigate} setDateRange={setDateRange} />;
      case 'REPORT_DAYBOOK': return <DayBook {...commonProps} onDelete={deleteVoucher} onEdit={handleEdit} />;
      case 'REPORT_STOCK': return <StockAnalysis {...commonProps} onEdit={handleEdit} onDelete={deleteVoucher} initialStockId={(editingVoucher as any)?.scriptId} />;
      case 'REPORT_LEDGER': return <LedgerView {...commonProps} onEdit={handleEdit} onDelete={deleteVoucher} metrics={metrics} initialLedger={editingVoucher?.ledgerId} />;
      case 'REPORT_BS': return <BalanceSheet {...commonProps} metrics={metrics} dateRange={dateRange} setDateRange={setDateRange} onDrillDown={handleDrillDown} isFree={data.user.planType === 'FREE'} onUpgrade={() => setIsUpgradeModalOpen(true)} />;
      case 'REPORT_PL': return <ProfitLoss {...commonProps} metrics={metrics} dateRange={dateRange} setDateRange={setDateRange} onDrillDown={handleDrillDown} isFree={data.user.planType === 'FREE'} onUpgrade={() => setIsUpgradeModalOpen(true)} />;
      case 'TOOLS': return <ToolsView {...commonProps} updateData={updateData} restoreVoucher={restoreVoucher} permanentDelete={permanentDelete} requestConfirm={(title, msg, onC) => setConfirmDialog({ isOpen: true, title, message: msg, onConfirm: () => { onC(); setConfirmDialog(p => ({ ...p, isOpen: false })) }, type: 'danger' })} />;
      case 'PROFILE': return <ProfileView data={data} onBack={goBack} updateData={updateData} notify={notify} />;
      case 'REFERRALS': return <ReferralView data={data} onBack={goBack} notify={notify} />;
      case 'ADMIN_DASHBOARD': return <AdminView onBack={goBack} notify={notify} />;
      case 'WITHDRAW_FUNDS': return <WithdrawView data={filteredData} onBack={goBack} notify={notify} />;
      default: return <Dashboard {...commonProps} metrics={metrics} dateRange={dateRange} setDateRange={setDateRange} onDrillDown={handleDrillDown} />;
    }
  };

  return (
    <div className={`min-h-screen transition-all duration-300 lg:pl-64`}>
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />}
      <Sidebar view={view} setView={navigate} setEditingVoucher={setEditingVoucher} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} data={data} updateData={updateData} isAdmin={isAdmin} />
      {isSyncing && <div className="fixed bottom-4 right-4 bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-full shadow-2xl z-50 flex items-center gap-2 animate-bounce"><Icon name="cloud-upload" size={14} className="text-blue-400" /> SYNCING CLOUD...</div>}
      <ScrollToTop />
      <header className="lg:hidden h-16 bg-slate-950 flex items-center justify-between px-6 sticky top-0 z-50 border-b border-slate-800"><h1 className="text-white font-black text-xl flex items-center gap-2"><Icon name="bar-chart-3" className="text-blue-50" size={20} />Trader Khata</h1><button onClick={() => setIsSidebarOpen(true)} className="text-white p-2 hover:bg-slate-800 rounded-lg transition-all"><Icon name="menu" size={24} /></button></header>
      <main className="p-4 md:p-8 max-w-7xl mx-auto overflow-x-hidden">{notification && <div className={`fixed top-4 right-4 left-4 md:left-auto px-6 py-3 rounded-xl shadow-2xl text-white font-black z-[60] fade-in flex items-center gap-4 ${notification.type === 'error' ? 'bg-red-600' : notification.type === 'warning' ? 'bg-amber-600' : 'bg-emerald-600'}`}><Icon name={notification.type === 'error' ? 'alert-circle' : 'check-circle'} size={20} />{notification.msg}</div>}{renderContent()}</main>
      <div id="quick-forms"><Modal isOpen={isLedgerModalOpen} onClose={() => setIsLedgerModalOpen(false)} title="Quick Ledger"><MastersView.QuickLedgerForm data={data} onSubmit={(l) => { addLedger(l); setIsLedgerModalOpen(false); }} /></Modal><Modal isOpen={isStockModalOpen} onClose={() => { setIsStockModalOpen(false); setEditingStockFromVoucher(null); }} title={editingStockFromVoucher ? "Edit Asset" : "Quick Stock"}><MastersView.QuickStockForm data={data} initialData={editingStockFromVoucher} onCancel={() => { setIsStockModalOpen(false); setEditingStockFromVoucher(null); }} onSubmit={(s) => { if (editingStockFromVoucher) updateStockItem(editingStockFromVoucher.id, s); else addStockItem(s); setIsStockModalOpen(false); setEditingStockFromVoucher(null); }} /></Modal></div><ConfirmModal isOpen={confirmDialog.isOpen} title={confirmDialog.title} message={confirmDialog.message} confirmText={confirmDialog.confirmText} cancelText={confirmDialog.cancelText} onConfirm={confirmDialog.onConfirm || (() => { })} onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))} type={confirmDialog.type} />
      <UpgradeModal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)} onUpgrade={upgradeToPro} />
    </div>
  );
};

const App: React.FC = () => {
  if (window.location.pathname.startsWith('/trading-journal')) {
    return <TradingJournal />;
  }

  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
