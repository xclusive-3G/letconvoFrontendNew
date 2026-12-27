// import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
// import { BALANCE, TRANSACTIONS, PLANS_UPGRADE, PAYMENT_METHODS } from "./data";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API_BASE } from "../config/apiBase";

const Pr = "#8B6E3C";

// Must match CREDITS_PER_MINUTE in backend/middleware/me.js and
// CREDITS_PER_SECOND (0.5) in backend/service/retellCallProcessor.js.
// auto_topup_threshold is stored and compared server-side in raw credits,
// but shown here in minutes since that's what's meaningful to a caller —
// convert at this boundary rather than anywhere else.
const CREDITS_PER_MINUTE = 30;

// 1 credit = $0.01 (100 credits per dollar) — anchored to the Starter plan:
// $60/mo = 4,500 credits = 150 minutes (30 credits/min). Must match CREDITS_PER_DOLLAR in
// backend/service/billing.js. Real minutes-per-dollar is therefore
// CREDITS_PER_MINUTE / CREDITS_PER_DOLLAR, not CREDITS_PER_MINUTE itself.
const CREDITS_PER_DOLLAR = 100;
const DOLLARS_PER_MINUTE = CREDITS_PER_MINUTE / CREDITS_PER_DOLLAR;

function Section({ title, icon, children, action }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: "#fff", border: "1px solid #e8e2d8", borderRadius: 8, overflow: "hidden", marginBottom: 14 }}>
      <div style={{ padding: "13px 20px", borderBottom: "1px solid #f0ebe4", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fdf9f5" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16, color: Pr }}>{icon}</span>
          <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", color: "#1A1614" }}>{title}</span>
        </div>
        {action}
      </div>
      <div style={{ padding: "18px 20px" }}>{children}</div>
    </motion.div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <div onClick={() => onChange(!value)}
      style={{ width: 40, height: 22, borderRadius: 11, cursor: "pointer", position: "relative", background: value ? Pr : "#e8e2d8", transition: "background 0.2s", flexShrink: 0 }}>
      <motion.div animate={{ x: value ? 20 : 2 }} transition={{ duration: 0.2 }}
        style={{ position: "absolute", top: 2, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
    </div>
  );
}

function TopUpModal({ onClose, onCheckout }) {
  const [amount, setAmount] = useState(100);
  const [custom, setCustom] = useState("");
  const [step, setStep] = useState(1);
  const [error, setError] = useState(null);
  const presets = [50, 100, 200, 500];
  const finalAmt = custom ? parseFloat(custom) : amount;
  const amountOk = Number.isInteger(finalAmt) && finalAmt >= 10 && finalAmt <= 2000;
  const mins = Math.round(finalAmt / DOLLARS_PER_MINUTE);

  const doConfirm = async () => {
    setError(null);
    setStep(2);
    try {
      await onCheckout(finalAmt);
      // onCheckout redirects the whole page to checkout on success, so no
      // further local state change is needed here if it resolves.
    } catch (err) {
      setStep(1);
      setError(err?.response?.data?.error || "Couldn't start checkout. Please try again.");
    }
  };

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 300 }} />
      <motion.div initial={{ opacity: 0, scale: .94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .94 }}
        transition={{ duration: .28, ease: [.16, 1, .3, 1] }}
        style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "#fff", borderRadius: 10, width: 380, boxShadow: "0 20px 60px rgba(0,0,0,.18)", zIndex: 400, overflow: "hidden" }}>
        <>
            <div style={{ padding: "15px 20px", borderBottom: "1px solid #f0ebe4", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 14, color: "#1A1614" }}>Top Up Balance</div>
              <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}><span className="material-symbols-outlined" style={{ fontSize: 19, color: "#8B7060" }}>close</span></button>
            </div>
            <div style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: 10, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#8B7060", marginBottom: 8 }}>Select Amount</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 14 }}>
                {presets.map(p => (
                  <button key={p} onClick={() => { setAmount(p); setCustom(""); }}
                    style={{ padding: "10px 0", border: `1.5px solid ${amount === p && !custom ? Pr : "#e8e2d8"}`, background: amount === p && !custom ? `${Pr}10` : "#fff", borderRadius: 6, cursor: "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 13, color: amount === p && !custom ? Pr : "#4E4439", transition: "all 0.15s" }}>
                    ${p}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 10, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#8B7060", marginBottom: 6 }}>Custom Amount</div>
              <div style={{ display: "flex", marginBottom: 16, border: `1.5px solid ${custom ? Pr : "#e8e2d8"}`, borderRadius: 6, overflow: "hidden", background: "#fff" }}>
                <span style={{ padding: "9px 12px", color: "#8B7060", fontSize: 14, fontWeight: 700, borderRight: "1px solid #e8e2d8", background: "#fdf9f5" }}>$</span>
                <input type="number" placeholder="Enter amount" value={custom} onChange={e => setCustom(e.target.value)}
                  style={{ flex: 1, border: "none", outline: "none", padding: "9px 12px", fontSize: 13, color: "#1A1614", fontFamily: "DM Sans,sans-serif" }} />
              </div>
              <div style={{ background: "#fdf9f5", borderRadius: 7, border: "1px solid #f0ebe4", padding: "10px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "#4E4439" }}>Estimated minutes added</span>
                <span style={{ fontSize: 13, fontFamily: "Syne,sans-serif", fontWeight: 700, color: Pr }}>~{mins} min</span>
              </div>
              <div style={{ fontSize: 11, color: "#8B7060", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14, color: Pr }}>lock</span>
                You'll enter payment details on our secure checkout page
              </div>
              {!amountOk && (
                <div style={{ marginBottom: 14, fontSize: 11.5, color: "#8B7060" }}>Enter a whole-dollar amount from $10 to $2,000.</div>
              )}
              {error && (
                <div style={{ marginBottom: 14, padding: "9px 12px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, fontSize: 11.5, color: "#b91c1c" }}>{error}</div>
              )}
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: .97 }} onClick={doConfirm} disabled={step === 2 || !amountOk}
                style={{ width: "100%", padding: "11px", background: step === 2 ? "#c4a97a" : Pr, color: "#fff", border: "none", borderRadius: 6, cursor: step === 2 ? "wait" : "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {step === 2 ? (<><motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: .8, ease: "linear" }} className="material-symbols-outlined" style={{ fontSize: 15 }}>autorenew</motion.span>Redirecting to checkout…</>) : `Continue to Checkout — $${finalAmt.toFixed(2)}`}
              </motion.button>
            </div>
          </>
      </motion.div>
    </>
  );
}

const fetchBillingSummary = async () => {
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const [summary, tx, plansRes, methods] = await Promise.all([
    axios.get(`${API_BASE}/me/billing/summary`, { headers }),
    axios.get(`${API_BASE}/me/billing/transactions`, { headers }),
    axios.get(`${API_BASE}/plans`),
    axios.get(`${API_BASE}/me/payment-methods`, { headers })
  ]);

  return {
    balance: summary.data.balance,
    transactions: tx.data.transactions || [],
    plans: (plansRes.data.plans || []).map((p) => ({
      ...p,
      current: p.slug === summary.data.balance.planSlug
    })),
    paymentMethods: methods.data.methods || []
  };
};

// Starts hosted checkout (Creem) for either a subscription (mode: "subscription",
// planSlug) or a one-time top-up (mode: "topup", amount), then redirects the
// whole page there — we never collect card details ourselves. Throws on
// failure so callers can show the error inline instead of navigating away.
// A client who already subscribes gets a plan change on the same subscription
// instead: the first response asks for confirmation (the saved card is
// charged), and the confirmed call returns { planChanged, message }. Returns
// null if they decline.
const startCheckout = async (mode, extra = {}) => {
  const token = localStorage.getItem("token");

  const res = await axios.post(
    `${API_BASE}/billing/checkout`,
    { mode, ...extra },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (res.data.requiresConfirmation) {
    if (!window.confirm(res.data.message)) return null;
    return startCheckout(mode, { ...extra, confirm: true });
  }
  if (res.data.url) window.location.href = res.data.url;
  return res.data;
};

const saveAutoTopUp = async ({ enabled, threshold, amount }) => {
  const token = localStorage.getItem("token");

  await axios.put(
    `${API_BASE}/me/billing/auto-topup`,
    { enabled, threshold, amount },
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export default function BalancePage({ setActivePage }) {

  const {
    data: billingData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ["billing"],
    queryFn: fetchBillingSummary,

    staleTime: 10000,
    gcTime: 10 * 60 * 1000,

    refetchInterval: 15000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: true
  });


  const balanceData = billingData?.balance;
  const transactions = billingData?.transactions || [];
  const plans = billingData?.plans || [];
  // const Pr = "#8B6E3C";

  // const [balanceData, setBalanceData] = useState(null);
  // const [transactions, setTransactions] = useState([]);
  // const [plans, setPlans] = useState([]);
  // const [paymentMethods, setPaymentMethods] = useState([]);

  const [showTopUp, setShowTopUp] = useState(false);

  const [autoTopUp, setAutoTopUp] = useState(false);
  const [threshold, setThreshold] = useState(3);
  const [topUpAmt, setTopUpAmt] = useState(50);
  const [autoTopUpSynced, setAutoTopUpSynced] = useState(false);
  const [savingAutoTopUp, setSavingAutoTopUp] = useState(false);
  const [autoTopUpSaved, setAutoTopUpSaved] = useState(false);
  const [autoTopUpError, setAutoTopUpError] = useState(null);

  const [filterType, setFilterType] = useState("all");
  const [balance, setBalance] = useState(0);
  const [minutes, setMinutes] = useState(0);

  const [checkoutNotice, setCheckoutNotice] = useState(null);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [portalError, setPortalError] = useState(null);

  const handleManageBilling = async () => {
    setPortalError(null);
    setOpeningPortal(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${API_BASE}/billing/portal`, {}, { headers: { Authorization: `Bearer ${token}` } });
      window.location.href = res.data.url;
    } catch (err) {
      setOpeningPortal(false);
      setPortalError(err?.response?.data?.error || "Couldn't open billing management. Please try again.");
    }
  };
  const [subscribingPlan, setSubscribingPlan] = useState(null);
  const [planError, setPlanError] = useState(null);
  const [planChangeNotice, setPlanChangeNotice] = useState(null);

  // Paystack redirects back to ?checkout=verify&reference=...#dashboard
  // after checkout (kept in the query string, not the hash, so App.jsx's
  // exact hash-match router still resolves #dashboard correctly) —
  // unlike Stripe, Paystack has one callback_url for every outcome, so we
  // don't know success vs. cancel until we ask via /billing/verify. Pick
  // that up once, then strip the query params so a page refresh doesn't
  // re-run it.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get("checkout");
    if (!result) return;

    const reference = params.get("reference") || params.get("trxref");
    const checkoutId = params.get("checkout_id");

    const cleanUp = () => {
      ["checkout", "reference", "trxref", "checkout_id", "order_id", "customer_id",
        "subscription_id", "product_id", "request_id", "signature"].forEach((k) => params.delete(k));
      const newSearch = params.toString();
      window.history.replaceState(
        null,
        "",
        window.location.pathname + (newSearch ? `?${newSearch}` : "") + window.location.hash
      );
    };

    if (result === "verify" && (checkoutId || reference)) {
      const token = localStorage.getItem("token");
      axios.get(`${API_BASE}/billing/verify`, {
        params: checkoutId ? { checkout_id: checkoutId } : { reference },
        headers: { Authorization: `Bearer ${token}` }
      }).then((res) => {
        const ok = res.data?.status === "success";
        setCheckoutNotice(ok ? "success" : "cancel");
        // Credits arrive by webhook a few seconds after the redirect.
        if (ok) [2000, 6000, 15000].forEach((ms) => setTimeout(() => refetch(), ms));
      }).catch(() => {
        setCheckoutNotice("cancel");
      }).finally(cleanUp);
      return;
    }

    setCheckoutNotice(result === "success" ? "success" : "cancel");
    if (result === "success") refetch();
    cleanUp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubscribe = async (planSlug) => {
    setPlanError(null);
    setPlanChangeNotice(null);
    setSubscribingPlan(planSlug);
    try {
      const result = await startCheckout("subscription", { planSlug });
      if (result?.url) return; // leaving for checkout
      setSubscribingPlan(null);
      if (result?.planChanged) {
        setPlanChangeNotice(result.message);
        // The new plan and minutes arrive by webhook a few seconds later.
        [2000, 6000, 15000].forEach((ms) => setTimeout(() => refetch(), ms));
      }
    } catch (err) {
      setSubscribingPlan(null);
      setPlanError(err?.response?.data?.error || "Couldn't start checkout for that plan.");
    }
  };

  // Only pull the server's auto top-up settings into local state once —
  // this page polls billing data every 15s, and re-syncing on every poll
  // would clobber whatever the user is mid-typing in the threshold/amount
  // inputs below.
  useEffect(() => {
    if (autoTopUpSynced || !balanceData) return;

    setAutoTopUp(!!balanceData.autoTopUp);
    // Server stores/compares this in raw credits — convert to minutes for
    // display, matching the "Trigger Threshold (mins)" input.
    setThreshold(Math.round((balanceData.autoTopUpThreshold ?? 100) / CREDITS_PER_MINUTE));
    setTopUpAmt(balanceData.autoTopUpAmount ?? 50);
    setAutoTopUpSynced(true);
  }, [balanceData, autoTopUpSynced]);

  const persistAutoTopUp = async ({ enabled, thresholdVal, amountVal }) => {
    setAutoTopUpError(null);
    setSavingAutoTopUp(true);
    setAutoTopUpSaved(false);
    try {
      // Convert the minutes shown in the input back to credits before
      // sending — the backend compares auto_topup_threshold directly
      // against credits_remaining.
      const thresholdCredits = Math.round(Number(thresholdVal || 0) * CREDITS_PER_MINUTE);
      await saveAutoTopUp({ enabled, threshold: thresholdCredits, amount: amountVal });
      setAutoTopUpSaved(true);
      setTimeout(() => setAutoTopUpSaved(false), 2500);
    } catch (err) {
      setAutoTopUpError(err?.response?.data?.error || "Couldn't save auto top-up settings.");
    } finally {
      setSavingAutoTopUp(false);
    }
  };

  const handleAutoTopUpToggle = (next) => {
    setAutoTopUp(next);
    persistAutoTopUp({ enabled: next, thresholdVal: threshold, amountVal: topUpAmt });
  };

  const handleSaveAutoTopUpSettings = () => {
    persistAutoTopUp({ enabled: autoTopUp, thresholdVal: threshold, amountVal: topUpAmt });
  };

  // Threshold (mins) and top-up amount ($) are kept in sync via the
  // credits/minute rate whenever one is edited by hand — e.g. entering a
  // 3-minute threshold fills in the $ amount that actually buys 3 minutes,
  // so the two fields can't silently drift out of proportion.
  const handleThresholdInput = (val) => {
    setThreshold(val);
    const mins = Number(val);
    if (Number.isFinite(mins)) setTopUpAmt(Math.round(mins * DOLLARS_PER_MINUTE * 100) / 100);
  };

  const handleTopUpAmtInput = (val) => {
    setTopUpAmt(val);
    const dollars = Number(val);
    if (Number.isFinite(dollars)) setThreshold(Math.round((dollars / DOLLARS_PER_MINUTE) * 10) / 10);
  };

  // useEffect(() => {
  //   fetchBilling();
  // }, []);

  // useEffect(() => {
  //   if (!balanceData) return;

  //   setBalance(balanceData.dollarBalance);
  //   setMinutes(balanceData.minutesRemaining);
  // }, [balanceData]);


  useEffect(() => {
    if (!balanceData) return;

    setBalance(balanceData.dollarBalance);
    setMinutes(balanceData.minutesRemaining);
  }, [balanceData]);

  if (isLoading) {
    return <div style={{ padding: 40 }}>Loading billing data...</div>;
  }

  if (error) {
    return <div style={{ padding: 40 }}>Failed to load billing data.</div>;
  }



  // if (!balanceData) {
  //   return (
  //     <div style={{ padding: 40 }}>
  //       Loading billing data...
  //     </div>
  //   );
  // }

  const usedPct =
    balanceData?.minutesTotal > 0
      ? (balanceData.minutesUsed / balanceData.minutesTotal) * 100
      : 0;

  const txFiltered =
    transactions.filter(
      t => filterType === "all" || t.type === filterType
    );
  const txIcon = { usage: "call", topup: "add_circle", payment: "credit_card", invoice: "receipt", refund: "undo" };
  const txColor = { usage: "#ef4444", topup: "#10b981", payment: "#3b82f6", invoice: "#8B6E3C", refund: "#8b5cf6" };



  return (
    <div style={{ padding: "24px", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 18, color: "#1A1614", textTransform: "uppercase", letterSpacing: "-0.01em" }}>Balance &amp; Billing</h1>
          <p style={{ fontSize: 12, color: "#8B7060", marginTop: 2 }}>Manage your minutes, payments, and subscription</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: .97 }} onClick={() => setShowTopUp(true)}
          style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", background: Pr, color: "#fff", border: "none", borderRadius: 5, cursor: "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", boxShadow: `0 2px 12px ${Pr}30` }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_circle</span>Top Up Balance
        </motion.button>
      </div>

      {checkoutNotice && (
        <div style={{
          display: "flex", alignItems: "center", gap: 10, marginBottom: 14, padding: "11px 16px", borderRadius: 7,
          background: checkoutNotice === "success" ? "#ecfdf5" : "#f7f2ec",
          border: `1px solid ${checkoutNotice === "success" ? "#a7f3d0" : "#e8e2d8"}`
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 17, color: checkoutNotice === "success" ? "#10b981" : "#8B7060" }}>
            {checkoutNotice === "success" ? "check_circle" : "info"}
          </span>
          <span style={{ fontSize: 12.5, color: "#1A1614", flex: 1 }}>
            {checkoutNotice === "success" ? "Payment successful. Your plan and minutes will update within a minute." : "Checkout was canceled — no charge was made."}
          </span>
          <button onClick={() => setCheckoutNotice(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <span className="material-symbols-outlined" style={{ fontSize: 15, color: "#8B7060" }}>close</span>
          </button>
        </div>
      )}

      {balanceData?.needsSubscription && (
        <div style={{
          display: "flex", alignItems: "center", gap: 14, marginBottom: 14, padding: "16px 20px", borderRadius: 8,
          background: "linear-gradient(135deg,#1a1410 0%,#2d2010 100%)", border: `1px solid ${Pr}40`
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 24, color: "#c4a97a" }}>lock_clock</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 13, color: "#fff", marginBottom: 2 }}>Your free trial has ended</div>
            <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.55)" }}>
              Subscribe to the {balanceData.planName} plan (${balanceData.planPrice}/mo) to keep your AI receptionist active.
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: .97 }}
            onClick={() => handleSubscribe(balanceData.planSlug)}
            disabled={subscribingPlan === balanceData.planSlug}
            style={{ padding: "9px 18px", background: Pr, color: "#fff", border: "none", borderRadius: 5, cursor: "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>
            {subscribingPlan === balanceData.planSlug ? "Redirecting…" : "Subscribe Now"}
          </motion.button>
        </div>
      )}

      {planChangeNotice && (
        <div role="status" style={{ marginBottom: 14, padding: "10px 16px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 7, fontSize: 12, color: "#047857" }}>{planChangeNotice}</div>
      )}

      {planError && (
        <div style={{ marginBottom: 14, padding: "10px 16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 7, fontSize: 12, color: "#b91c1c" }}>{planError}</div>
      )}

      {/* Top 3 cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 14 }}>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}
          style={{ background: "linear-gradient(135deg,#1a1410 0%,#2d2010 100%)", borderRadius: 8, padding: "20px 22px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -20, right: -20, width: 90, height: 90, borderRadius: "50%", background: "rgba(139,110,60,0.15)" }} />
          <div style={{ fontSize: 10, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(196,169,122,0.8)", marginBottom: 6 }}>Dollar Balance</div>
          <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 36, color: "#c4a97a", letterSpacing: "-0.02em", lineHeight: 1 }}>${balance.toFixed(2)}</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>Available credit</div>
          {balance <= 0 && <div style={{ marginTop: 10, padding: "5px 10px", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 5, display: "inline-flex", alignItems: "center", gap: 5 }}><span className="material-symbols-outlined" style={{ fontSize: 12, color: "#ef4444" }}>warning</span><span style={{ fontSize: 10, color: "#ef4444", fontFamily: "Syne,sans-serif", fontWeight: 600 }}>Low balance</span></div>}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .07 }}
          style={{ background: "#fff", borderRadius: 8, border: "1px solid #e8e2d8", padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 10, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "#8B7060", marginBottom: 5 }}>Minutes This Month</div>
              <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 32, color: "#1A1614", letterSpacing: "-0.02em", lineHeight: 1 }}>{minutes}</div>
              <div style={{ fontSize: 11, color: "#8B7060", marginTop: 4 }}>remaining of {balanceData?.minutesTotal || 0}</div>
            </div>
            <div style={{ width: 52, height: 52, position: "relative", flexShrink: 0 }}>
              <svg viewBox="0 0 36 36" style={{ width: 52, height: 52, transform: "rotate(-90deg)" }}>
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f0ebe4" strokeWidth="3" />
                <motion.circle cx="18" cy="18" r="15.9" fill="none" stroke={usedPct > 80 ? "#ef4444" : Pr} strokeWidth="3"
                  strokeDasharray={`${usedPct} ${100 - usedPct}`} strokeLinecap="round"
                  initial={{ strokeDasharray: "0 100" }} animate={{ strokeDasharray: `${usedPct} ${100 - usedPct}` }}
                  transition={{ delay: .4, duration: 1, ease: [.16, 1, .3, 1] }} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 10, color: Pr }}>{Math.round(usedPct)}%</div>
            </div>
          </div>
          <div style={{ height: 6, background: "#f0ebe4", borderRadius: 100, overflow: "hidden" }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${usedPct}%` }} transition={{ delay: .5, duration: 1, ease: [.16, 1, .3, 1] }}
              style={{ height: "100%", background: usedPct > 80 ? "#ef4444" : Pr, borderRadius: 100 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
            <span style={{ fontSize: 10, color: "#8B7060" }}>{balanceData?.minutesUsed || 0} used</span>
            <span style={{ fontSize: 10, color: "#8B7060" }}>Resets {balanceData?.nextBillingDate || "N/A"}</span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .14 }}
          style={{ background: "#fff", borderRadius: 8, border: `1.5px solid ${Pr}40`, padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 10, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "#8B7060", marginBottom: 4 }}>Current Plan</div>
              <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 22, color: Pr, marginBottom: 2 }}>{balanceData?.planName || "Starter"}</div>
              <div style={{ fontSize: 24, fontFamily: "Syne,sans-serif", fontWeight: 800, color: "#1A1614" }}>$${balanceData?.planPrice || 0}<span style={{ fontSize: 12, fontWeight: 500, color: "#8B7060" }}>/mo</span></div>
            </div>
            <div style={{ width: 40, height: 40, borderRadius: 9, background: `${Pr}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: Pr, fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
            </div>
          </div>
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #f0ebe4" }}>
            <div style={{ fontSize: 11, color: "#8B7060", marginBottom: 8 }}>Next billing: <strong style={{ color: "#1A1614" }}>{balanceData?.nextBillingDate || "N/A"}</strong></div>
            <button
              onClick={() => {
                if (balanceData?.canManageBilling) {
                  handleManageBilling();
                } else if (typeof setActivePage === "function") {
                  setActivePage("settings");
                }
              }}

              style={{ padding: "5px 12px", background: `${Pr}10`, color: Pr, border: `1px solid ${Pr}30`, borderRadius: 5, cursor: "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Manage Plan
            </button>
          </div>
        </motion.div>
      </div>

      {/* Auto top-up + Payment methods */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        {!balanceData?.autoTopUpAvailable ? (
        <Section title="Auto Top-Up" icon="autorenew">
          <p style={{ fontSize: 12, color: "#8B7060", lineHeight: 1.55 }}>
            Automatic top-ups are coming soon. Until then, use <strong>Top Up Balance</strong> above to add minutes whenever you need them. Your plan's minutes refresh every month.
          </p>
        </Section>
        ) : (
        <Section title="Auto Top-Up" icon="autorenew" action={<Toggle value={autoTopUp} onChange={handleAutoTopUpToggle} />}>
          <p style={{ fontSize: 12, color: "#8B7060", marginBottom: 14, lineHeight: 1.55 }}>Automatically top up when minutes fall below threshold. Never let your AI go offline.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, opacity: autoTopUp ? 1 : .4, pointerEvents: autoTopUp ? "all" : "none", transition: "opacity 0.2s" }}>
            {[["Trigger Threshold (mins)", "min", threshold, handleThresholdInput], ["Top-Up Amount ($)", "$", topUpAmt, handleTopUpAmtInput]].map(([lbl, pre, val, set]) => (
              <div key={lbl}>
                <label style={{ display: "block", fontSize: 9, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#8B7060", marginBottom: 5 }}>{lbl}</label>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid #e8e2d8", borderRadius: 5, overflow: "hidden" }}>
                  <span style={{ padding: "7px 10px", background: "#fdf9f5", fontSize: 12, color: "#8B7060", borderRight: "1px solid #e8e2d8" }}>{pre}</span>
                  <input type="number" value={val} onChange={e => set(e.target.value)} style={{ flex: 1, border: "none", outline: "none", padding: "7px 10px", fontSize: 13, color: "#1A1614", fontFamily: "DM Sans,sans-serif" }} />
                </div>
              </div>
            ))}
          </div>
          {autoTopUp && (
            <>
              <div style={{ marginTop: 12, padding: "9px 12px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 6, fontSize: 11, color: "#065f46" }}>✓ Will auto top-up <strong>${topUpAmt}</strong> (~{Math.round((Number(topUpAmt || 0) / DOLLARS_PER_MINUTE) * 10) / 10} min) when below <strong>{threshold} minutes</strong></div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
                <button onClick={handleSaveAutoTopUpSettings} disabled={savingAutoTopUp}
                  style={{ padding: "6px 14px", background: Pr, color: "#fff", border: "none", borderRadius: 5, cursor: savingAutoTopUp ? "wait" : "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {savingAutoTopUp ? "Saving…" : "Save"}
                </button>
                {autoTopUpSaved && <span style={{ fontSize: 11, color: "#10b981" }}>Saved ✓</span>}
              </div>
            </>
          )}
          {autoTopUpError && <div style={{ marginTop: 10, padding: "8px 12px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, fontSize: 11, color: "#b91c1c" }}>{autoTopUpError}</div>}
        </Section>
        )}

        <Section title="Payment & Invoices" icon="credit_card">
          <p style={{ fontSize: 12, color: "#8B7060", marginBottom: 14, lineHeight: 1.55 }}>
            Payments are processed securely by Creem, our payment partner. Your card details are never stored on Letconvo.
          </p>
          {balanceData?.canManageBilling ? (
            <button onClick={handleManageBilling} disabled={openingPortal}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", background: Pr, color: "#fff", border: "none", borderRadius: 5, cursor: openingPortal ? "wait" : "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>open_in_new</span>
              {openingPortal ? "Opening…" : "Manage billing"}
            </button>
          ) : (
            <div style={{ fontSize: 11.5, color: "#4E4439" }}>Once you subscribe, you can change your card, download invoices, or cancel here.</div>
          )}
          {portalError && <div style={{ marginTop: 10, padding: "8px 12px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, fontSize: 11, color: "#b91c1c" }}>{portalError}</div>}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #f0ebe4", fontSize: 10, color: "#8B7060" }}>
            Major credit and debit cards accepted. Sales tax is calculated at checkout.
          </div>
        </Section>
      </div>

      {/* Plan comparison */}
      <Section title="Plan Comparison" icon="workspace_premium">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {plans.map((p) => {
            const currentPlan = plans.find(x => x.current);
            const isDowngrade = currentPlan && p.price < currentPlan.price;
            const busy = subscribingPlan === p.slug;
            const available = p.slug === "starter" || p.slug === "growth";
            const contact = p.slug === "premium";
            // The plan picked at signup shows as current before it's paid for,
            // and stays current after a subscription ends. Both need a way to
            // pay. Hidden right after a payment, until the webhook confirms it.
            const unpaidCurrent = p.current && available
              && ["trial", "canceled"].includes(balanceData?.subscriptionStatus)
              && checkoutNotice !== "success";
            return (
            <div key={p.name} style={{ borderRadius: 8, padding: "16px 18px", position: "relative", border: p.current ? `1.5px solid ${Pr}` : "1px solid #e8e2d8", background: p.current ? `${Pr}06` : "#fff", opacity: available || contact || p.current ? 1 : 0.6 }}
              title={available || contact || p.current ? undefined : "This plan is still under build and isn't available yet"}>
              {p.current && <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", background: Pr, color: "#fff", fontSize: 9, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", padding: "2px 10px", borderRadius: 100, whiteSpace: "nowrap" }}>Current Plan</div>}
              {!available && !p.current && <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", background: "#fff", color: Pr, border: `1px solid ${Pr}40`, fontSize: 9, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", padding: "2px 10px", borderRadius: 100, whiteSpace: "nowrap" }}>{contact ? "Contact Us" : "Coming Soon"}</div>}
              <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 14, color: p.current ? Pr : "#1A1614", marginBottom: 4 }}>{p.name}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginBottom: 8 }}>
                <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 26, color: "#1A1614" }}>${p.price}</span>
                <span style={{ fontSize: 11, color: "#8B7060" }}>/mo</span>
              </div>
              <div style={{ fontSize: 11, color: "#8B7060", marginBottom: 10 }}>{p.minutes.toLocaleString()} min · ${p.perMin}/extra min</div>
              {p.features.map(f => (
                <div key={f} style={{ display: "flex", gap: 6, alignItems: "flex-start", marginBottom: 5 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 13, color: p.current ? Pr : "#10b981", flexShrink: 0, marginTop: .5 }}>check_circle</span>
                  <span style={{ fontSize: 11, color: "#4E4439" }}>{f}</span>
                </div>
              ))}
              {(!p.current || unpaidCurrent) && (
                <button onClick={() => { if (contact) { try { sessionStorage.setItem("contact_interest", "Enterprise / Agency"); } catch (e) {} window.location.href = "/contact"; return; } if (available) handleSubscribe(p.slug); }} disabled={busy || (!available && !contact)}
                  style={{ marginTop: 12, width: "100%", padding: "7px", border: `1.5px solid ${available || contact ? Pr : "#d4c8b8"}`, background: unpaidCurrent ? Pr : "transparent", color: unpaidCurrent ? "#fff" : available || contact ? Pr : "#8B7060", borderRadius: 5, cursor: !available && !contact ? "not-allowed" : busy ? "wait" : "pointer", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {contact ? "Contact Sales" : !available ? "Coming Soon" : busy ? "Redirecting…" : unpaidCurrent ? "Subscribe Now" : isDowngrade ? "Downgrade" : "Upgrade →"}
                </button>
              )}
            </div>
            );
          })}
        </div>
        <p style={{ margin: "14px 0 0", fontSize: 11.5, color: "#6b5a4c", textAlign: "center", lineHeight: 1.6 }}>Plans renew automatically each month. Unused plan minutes don't roll over; top-up balance does. Cancel anytime.</p>
      </Section>

      {/* Transactions */}
      <Section title="Transaction History" icon="receipt_long"
        action={<button style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", background: "#f7f2ec", color: "#4E4439", border: "1px solid #e8e2d8", borderRadius: 4, cursor: "pointer", fontFamily: "Syne,sans-serif", fontWeight: 600, fontSize: 10 }}><span className="material-symbols-outlined" style={{ fontSize: 13 }}>download</span>Export</button>}>
        <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
          {["all", "usage", "topup", "payment", "invoice", "refund"].map(f => (
            <button key={f} onClick={() => setFilterType(f)}
              style={{ padding: "4px 12px", borderRadius: 100, border: `1px solid ${filterType === f ? Pr : "#e8e2d8"}`, background: filterType === f ? Pr : "#fff", color: filterType === f ? "#fff" : "#4E4439", fontFamily: "Syne,sans-serif", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", cursor: "pointer" }}>
              {f === "all" ? `All (${transactions.length})` : f}
            </button>
          ))}
        </div>
        <div style={{ border: "1px solid #f0ebe4", borderRadius: 7, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fdf9f5", borderBottom: "2px solid #f0ebe4" }}>
                {["Date", "Type", "Description", "Amount", "Balance", "Status"].map(h => (
                  <th key={h} style={{ padding: "8px 14px", textAlign: h === "Amount" || h === "Balance" ? "right" : "left", fontSize: 9, fontFamily: "Syne,sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#8B7060" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {txFiltered.map((t, i) => (
                <motion.tr key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .03 }}
                  style={{ borderBottom: "1px solid #f7f3ef" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#fdf9f5"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "10px 14px", fontSize: 12, color: "#4E4439" }}>{new Date(t.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 24, height: 24, borderRadius: 5, background: `${txColor[t.type]}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 13, color: txColor[t.type] }}>{txIcon[t.type]}</span>
                      </div>
                      <span style={{ fontSize: 11, fontFamily: "Syne,sans-serif", fontWeight: 600, color: "#1A1614", textTransform: "capitalize" }}>{t.type}</span>
                    </div>
                  </td>
                  <td style={{ padding: "10px 14px", fontSize: 12, color: "#4E4439" }}>{t.description}</td>
                  <td style={{ padding: "10px 14px", textAlign: "right", fontSize: 12, fontFamily: "Syne,sans-serif", fontWeight: 700, color: t.amount >= 0 ? "#10b981" : "#ef4444" }}>
                    {t.amount >= 0 ? `+$${t.amount.toFixed(2)}` : `-$${Math.abs(t.amount).toFixed(2)}`}
                  </td>
                  <td style={{ padding: "10px 14px", textAlign: "right", fontSize: 12, color: "#4E4439" }}>{`$${Number(t.balance_after || 0).toFixed(2)}`}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ padding: "2px 8px", borderRadius: 100, fontSize: 9, fontFamily: "Syne,sans-serif", fontWeight: 700, background: "#ecfdf5", color: "#10b981", textTransform: "uppercase", letterSpacing: "0.06em" }}>{t.status}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <AnimatePresence>
        {showTopUp && <TopUpModal onClose={() => setShowTopUp(false)} onCheckout={(amt) => startCheckout("topup", { amount: amt })} />}
      </AnimatePresence>
    </div>
  );
}
