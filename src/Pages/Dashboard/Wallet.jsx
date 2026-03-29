import React from 'react';
import { 
  Coins, TrendingUp, TrendingDown, ArrowUpRight, 
  ArrowDownRight, Calendar, Plus, Minus 
} from 'lucide-react';

export function Wallet() {
  // Mock data for balance and transactions
  const balance = 120;
  const transactions = [
    { id: 1, description: 'Uploaded: Network Security Notes', amount: 5, date: '2026-03-25', type: 'earned' },
    { id: 2, description: 'Tutoring Session: Python Basics', amount: -10, date: '2026-03-22', type: 'spent' },
    { id: 3, description: 'Uploaded: Calculus Past Paper', amount: 5, date: '2026-03-20', type: 'earned' },
    { id: 4, description: 'Tutoring Reward: Database Systems', amount: 10, date: '2026-03-18', type: 'earned' },
  ];

  const styles = {
    container: { color: 'white', fontFamily: 'Inter, sans-serif' },
    headerText: { fontSize: '2.5rem', fontWeight: '800', color: '#ffffff', margin: '0' },
    subText: { color: '#94a3b8', marginTop: '10px', marginBottom: '32px' },
    card: {
      backgroundColor: '#1e293b',
      padding: '24px',
      borderRadius: '24px',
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
          <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>+45 <span style={{ fontSize: '1rem', color: '#94a3b8' }}>EB</span></div>
        </div>

        <div style={styles.card}>
          <div style={styles.statIcon('#ef4444, #dc2626')}>
            <TrendingDown color="white" size={24} />
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Total Spent</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>-10 <span style={{ fontSize: '1rem', color: '#94a3b8' }}>EB</span></div>
        </div>
      </div>

      {/* Info Section */}
      <div style={{ display: 'flex', gap: '24px', marginBottom: '40px', flexWrap: 'wrap' }}>
        <div style={styles.earnSpendBox('#10b981')}>
          <h3 style={{ color: '#10b981', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={20} /> How to Earn
          </h3>
          <div style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6' }}>
            • Upload Notes or Papers (+5 EB)<br/>
            • Accept Tutoring Requests (+10 EB)<br/>
            • Referral Bonus (+2 EB)
          </div>
        </div>

        <div style={styles.earnSpendBox('#8b5cf6')}>
          <h3 style={{ color: '#a78bfa', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Minus size={20} /> How to Spend
          </h3>
          <div style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6' }}>
            • Request Tutoring (-10 EB)<br/>
            • Premium Resource Access (-5 EB)<br/>
            • Custom Profile Badges (Coming Soon)
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div style={styles.card}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Transaction History</h2>
        {transactions.map(t => (
          <div key={t.id} style={styles.transactionItem}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '50%', 
                backgroundColor: t.type === 'earned' ? '#10b98120' : '#ef444420',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {t.type === 'earned' ? <ArrowUpRight color="#10b981" /> : <ArrowDownRight color="#ef4444" />}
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
              color: t.type === 'earned' ? '#10b981' : '#ef4444' 
            }}>
              {t.amount > 0 ? `+${t.amount}` : t.amount} EB
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}