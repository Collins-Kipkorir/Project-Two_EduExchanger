import React, { useState, useEffect } from 'react';
import { 
  Coins, TrendingUp, TrendingDown, ArrowUpRight, 
  ArrowDownRight, Calendar, Plus, Minus, CreditCard, Zap
} from 'lucide-react';
import axios from 'axios';
import { API_BASE } from '../../services/api';

const PACKAGES = [
  { name: 'Starter', eb: 100, price: '100 KES', papers: 5, color: '#10b981' },
  { name: 'Scholar', eb: 300, price: '300 KES', papers: 15, color: '#3b82f6' },
  { name: 'Genius', eb: 800, price: '800 KES', papers: 40, color: '#8b5cf6' },
];

export function Wallet() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const getAmountForEB = (eb) => {
    const pkg = PACKAGES.find(p => p.eb === eb);
    return pkg ? parseInt(pkg.price) : 0;
  };

  const handlePurchase = (amount) => {
    setIsProcessing(true);

    const intasend = new window.IntaSend({
      public_key: "ISPubKey_test_6e7f8107-85f9-40df-8efa-022def5a2292",
      live: false
    });

    intasend
      .run({
        amount: amount,
        currency: "KES",
        customer_email: "student@eduexchanger.com"
      })
      .on("COMPLETE", async (results) => {
        console.log("Payment completed successfully:", results);

        try {
          await axios.post("http://localhost/edubackend/backend/api/wallet/callback.php", {
            invoice_id: results.invoice_id,
            state: "SUCCESS",
            amount: amount
          });
          alert("Wallet updated successfully!");
          window.location.reload();
        } catch (err) {
          console.error("Failed to update database balance row:", err);
        }
        setIsProcessing(false);
      })
      .on("FAILED", (results) => {
        console.log("Payment failure block:", results);
        alert("Payment failed or cancelled");
        setIsProcessing(false);
      })
      .on("IN-PROGRESS", () => {
        console.log("Sandbox checkout modal active...");
      });
  };

  const styles = {
    container: { color: 'white', fontFamily: 'Inter, sans-serif', padding: '20px' },
    headerText: { fontSize: '2.5rem', fontWeight: '800', color: '#ffffff', margin: '0' },
    subText: { color: '#94a3b8', marginTop: '10px', marginBottom: '32px' },
    card: {
      backgroundColor: '#1e293b',
      padding: '24px',
      borderRadius: '20px',
      border: '1px solid #334155',
    },
    statIcon: (gradient) => ({
      width: '48px', height: '48px', borderRadius: '12px',
      background: `linear-gradient(to right, ${gradient})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      marginBottom: '16px'
    }),
    earnSpendBox: (color) => ({
      backgroundColor: '#0f172a',
      border: `1px solid ${color}40`,
      borderRadius: '20px',
      padding: '20px',
      flex: 1
    }),
    transactionItem: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px',
      backgroundColor: '#0f172a',
      borderRadius: '16px',
      border: '1px solid #334155',
      marginBottom: '12px'
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    console.log('Token:', token);
    
    fetch(API_BASE + '/api/wallet/balance.php', { 
      headers: { 
        'Authorization': `Bearer ${token}`,
        'ngrok-skip-browser-warning': 'true'
      } 
    })
    .then(res => {
      console.log('Balance response status:', res.status);
      return res.json();
    })
    .then(data => {
      console.log('Balance data:', data);
      if (data?.data?.balance !== undefined) {
        setBalance(data.data.balance);
      } else if (data?.balance !== undefined) {
        setBalance(data.balance);
      }
    })
    .catch(err => {
      console.error('Balance error:', err);
      setError(err.message);
    });

    fetch(API_BASE + '/api/wallet/transactions.php', { 
      headers: { 
        'Authorization': `Bearer ${token}`,
        'ngrok-skip-browser-warning': 'true'
      } 
    })
    .then(res => {
      console.log('Transactions response status:', res.status);
      return res.json();
    })
    .then(data => {
      console.log('Transactions data:', data);
      if (data?.data?.transactions) {
        setTransactions(data.data.transactions);
      } else if (data?.transactions) {
        setTransactions(data.transactions);
      }
      setLoading(false);
    })
    .catch(err => {
      console.error('Transactions error:', err);
      setError(err.message);
      setLoading(false);
    });
  }, []);

  if (loading) return <div style={{color:'white',textAlign:'center',padding:'50px'}}>Loading...</div>;
  if (error) return <div style={{color:'#ef4444',textAlign:'center',padding:'50px'}}>Error: {error}</div>;

  const isCredit = (t) => ['deposit','purchase','earning','credit'].includes(t.type);
  const earned = transactions
    .filter(t => isCredit(t))
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const spent = transactions.filter(t => !isCredit(t)).reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return (
    <div style={styles.container}>
      <h1 style={styles.headerText}>My Wallet</h1>
      <p style={styles.subText}>Track your EduBucks balance and transaction history.</p>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        <div style={styles.card}>
          <div style={styles.statIcon('#f59e0b, #ea580c')}>
            <Coins color="white" size={24} />
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Current Balance</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>{balance} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>EB</span></div>
        </div>

        <div style={styles.card}>
          <div style={styles.statIcon('#10b981, #059669')}>
            <TrendingUp color="white" size={24} />
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Total Earned</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>+{earned} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>EB</span></div>
        </div>

        <div style={styles.card}>
          <div style={styles.statIcon('#ef4444, #dc2626')}>
            <TrendingDown color="white" size={24} />
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Total Spent</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>-{spent} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>EB</span></div>
        </div>
      </div>

      {/* Info Section */}
      <div style={{ display: 'flex', gap: '24px', marginBottom: '40px', flexWrap: 'wrap' }}>
        <div style={styles.earnSpendBox('#10b981')}>
          <h3 style={{ color: '#10b981', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={20} /> How to Earn
          </h3>
          <div style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6' }}>
      • Upload Notes or Papers (+20 EB when downloaded)<br/>
      • Referral Bonus (+2 EB)
          </div>
        </div>

        <div style={styles.earnSpendBox('#8b5cf6')}>
          <h3 style={{ color: '#a78bfa', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Minus size={20} /> How to Spend
          </h3>
          <div style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6' }}>
      • Download Resources (-20 EB per file)<br/>
            • Custom Profile Badges (Coming Soon)
          </div>
        </div>
      </div>

      {/* Buy Credits */}
      <div style={{ ...styles.card, marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <CreditCard size={24} color="#f59e0b" /> Buy EduBucks
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {PACKAGES.map(pkg => (
            <div key={pkg.eb} style={{
              backgroundColor: '#0f172a',
              border: `1px solid ${pkg.color}40`,
              borderRadius: '20px',
              padding: '24px',
              textAlign: 'center'
            }}>
              <Zap size={32} color={pkg.color} style={{ marginBottom: '12px' }} />
              <div style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '4px' }}>{pkg.name}</div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: pkg.color, marginBottom: '4px' }}>{pkg.eb} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>EB</span></div>
              <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '4px' }}>{pkg.price}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '20px' }}>(Gets {pkg.papers} papers)</div>
              <button
                onClick={() => handlePurchase(getAmountForEB(pkg.eb))}
                disabled={isProcessing}
                style={{
                  width: '100%', padding: '12px', borderRadius: '12px', border: 'none',
                  backgroundColor: pkg.color, color: 'white', fontWeight: '700', cursor: 'pointer',
                  opacity: isProcessing ? 0.6 : 1
                }}
              >
                {isProcessing ? 'Processing...' : 'Purchase Package'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction History */}
      <div style={styles.card}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Transaction History</h2>
        {transactions.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>
            No transactions yet. Upload resources to get started!
          </div>
        ) : (
          transactions.map(t => (
            <div key={t.id} style={styles.transactionItem}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ 
                  width: '40px', height: '40px', borderRadius: '50%', 
                  backgroundColor: isCredit(t) ? '#10b98120' : '#ef444420',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {isCredit(t) ? <ArrowUpRight color="#10b981" /> : <ArrowDownRight color="#ef4444" />}
                </div>
                <div>
                  <div style={{ fontWeight: '600' }}>{t.description}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <Calendar size={12} /> {t.date}
                  </div>
                </div>
              </div>
              <div style={{ 
                fontSize: '1.2rem', fontWeight: 'bold', 
                color: isCredit(t) ? '#10b981' : '#ef4444' 
              }}>
                {t.amount > 0 ? `+${t.amount}` : t.amount} EB
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}