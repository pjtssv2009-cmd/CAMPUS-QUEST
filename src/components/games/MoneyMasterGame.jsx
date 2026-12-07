import React, { useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const MONTHLY_BUDGET = 5000;
const UNEXPECTED_EXPENSE = {
  title: 'Mid-Month Surprise: Laptop Charger & Lab Kit Fee',
  cost: 1100,
};

const MARKETPLACE_ITEMS = [
  { id: 'meal-plan', name: 'Campus Mess Meal Pass', category: 'Food', price: 1500, essential: true },
  { id: 'home-lunch', name: 'Budget Tiffin & Groceries', category: 'Food', price: 1100, essential: true },
  { id: 'bus-pass', name: 'Monthly Student Metro/Bus Pass', category: 'Transport', price: 600, essential: true },
  { id: 'bike-fuel', name: 'Scooter Fuel & Parking', category: 'Transport', price: 950, essential: true },
  { id: 'textbooks', name: 'Core Course Books & Lab Manual', category: 'Books', price: 850, essential: true },
  { id: 'secondhand-books', name: 'Used Books + Library Prints', category: 'Books', price: 450, essential: true },
  { id: 'stationery', name: 'Notebooks & Essential Supplies', category: 'Essential Supplies', price: 400, essential: true },
  { id: 'concert-pass', name: 'Fest Concert VIP Pass', category: 'Entertainment', price: 900, essential: false },
  { id: 'cafe-binge', name: 'Streaming + Weekend Cafe Pack', category: 'Entertainment', price: 650, essential: false },
  { id: 'club-merch', name: 'Limited Tech Hoodie', category: 'Entertainment', price: 750, essential: false },
];

export function MoneyMasterGame({ onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [basketIds, setBasketIds] = useState([]);
  const [stage, setStage] = useState('shopping'); // 'shopping' | 'shock'
  const [notice, setNotice] = useState('');
  const [finalOutcome, setFinalOutcome] = useState(null);

  const basketItems = MARKETPLACE_ITEMS.filter((it) => basketIds.includes(it.id));
  const basketTotal = basketItems.reduce((sum, it) => sum + it.price, 0);
  const shockCost = stage === 'shock' ? UNEXPECTED_EXPENSE.cost : 0;
  const remainingMoney = MONTHLY_BUDGET - basketTotal - shockCost;

  const hasFood = basketItems.some((i) => i.category === 'Food');
  const hasTransport = basketItems.some((i) => i.category === 'Transport');
  const hasStudy = basketItems.some((i) => i.category === 'Books' || i.category === 'Essential Supplies');
  const essentialsReady = hasFood && hasTransport && hasStudy;

  const handleStart = () => {
    soundEngine.playClick();
    setBasketIds([]);
    setStage('shopping');
    setNotice('');
    setFinalOutcome(null);
    setPhase('playing');
  };

  const toggleItem = (item) => {
    const inBasket = basketIds.includes(item.id);
    if (inBasket) {
      soundEngine.playClick();
      setBasketIds((prev) => prev.filter((id) => id !== item.id));
      setNotice('');
      return;
    }

    if (basketTotal + item.price > MONTHLY_BUDGET - (stage === 'shock' ? UNEXPECTED_EXPENSE.cost : 0)) {
      soundEngine.playIncorrect();
      setNotice('Insufficient budget! Remove an item from your basket first.');
      return;
    }

    soundEngine.playCoin();
    setBasketIds((prev) => [...prev, item.id]);
    setNotice('');
  };

  const handleTriggerShock = () => {
    soundEngine.playEcho();
    setStage('shock');
    setNotice(`Unexpected ₹${UNEXPECTED_EXPENSE.cost} expense arrived! Revise your basket if needed so balance ≥ ₹0.`);
  };

  const handleFinalizeMonth = () => {
    const savings = MONTHLY_BUDGET - basketTotal - UNEXPECTED_EXPENSE.cost;
    const positiveSavings = savings >= 0;
    const won = essentialsReady && positiveSavings;

    const score =
      (hasFood ? 80 : 0) +
      (hasTransport ? 80 : 0) +
      (hasStudy ? 80 : 0) +
      (positiveSavings ? 120 + Math.min(140, Math.round(savings / 10)) : 0);

    if (won) soundEngine.playCorrect();
    else soundEngine.playIncorrect();

    setFinalOutcome({ won, savings, score });
    setPhase('result');
  };

  const skillPoints = finalOutcome ? 10 + Math.round(finalOutcome.score / 40) : 10;
  const xpEarned = finalOutcome ? 45 + Math.round(finalOutcome.score / 8) : 45;
  const coinsEarned = finalOutcome ? 35 + (finalOutcome.won ? 45 : 10) : 35;

  return (
    <GameShell
      title="Money Master"
      subtitle="Finance Hub · Interactive Financial Strategy"
      accentColor="#8D5B20"
      softColor="#FCF4E8"
      phase={phase}
      instructions="Shop from the campus marketplace using your ₹5,000 monthly budget. Cover all essential categories (Food, Transport, and Books/Supplies) while keeping an Emergency Savings buffer for unexpected mid-month expenses."
      controlsText="Click items to add or remove them from your shopping basket. You cannot exceed ₹5,000."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Basket: ₹{basketTotal}</span>
          <span style={{ color: remainingMoney < 0 ? '#8C4730' : '#3C6A44' }}>
            Remaining: ₹{remainingMoney}
          </span>
        </div>
      }
      resultSummary={
        finalOutcome && {
          won: finalOutcome.won,
          headline: finalOutcome.won ? 'Financially Resilient Month!' : 'Budget Deficit or Unmet Essentials!',
          detail: `Final savings after ₹${UNEXPECTED_EXPENSE.cost} emergency: ₹${finalOutcome.savings} · Essentials covered: ${
            essentialsReady ? 'Yes (Food, Transport, Study)' : 'Missing an essential category'
          }.`,
          score: finalOutcome.score,
          xp: xpEarned,
          coins: coinsEarned,
          skillPoints,
          skillName: 'Strategy',
        }
      }
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          gameId: 'money-master',
          skillId: 'strategy',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalOutcome?.score || 0,
          won: Boolean(finalOutcome?.won),
          achievementIds: ['first-victory'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Essential Checklist + Surprise Event Banner */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: '12px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
          <div style={{ display: 'flex', gap: 14, fontSize: '0.84rem', fontWeight: 700 }}>
            <span style={{ color: hasFood ? '#3C6A44' : '#8C4730' }}>{hasFood ? '✓ Food' : '○ Need Food'}</span>
            <span style={{ color: hasTransport ? '#3C6A44' : '#8C4730' }}>{hasTransport ? '✓ Transport' : '○ Need Transport'}</span>
            <span style={{ color: hasStudy ? '#3C6A44' : '#8C4730' }}>{hasStudy ? '✓ Books/Supplies' : '○ Need Books/Supplies'}</span>
          </div>

          {stage === 'shopping' ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={handleTriggerShock}>
              Proceed to Mid-Month →
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={remainingMoney < 0}
              onClick={handleFinalizeMonth}
            >
              {remainingMoney < 0 ? `Trim Basket by ₹${Math.abs(remainingMoney)}` : 'Finalize Month'}
            </button>
          )}
        </div>

        {stage === 'shock' && (
          <div style={{ padding: '12px 16px', borderRadius: 14, backgroundColor: '#FBF0EC', border: '1.5px solid #D99A83', fontWeight: 700, fontSize: '0.9rem', color: '#8C4730' }}>
            {UNEXPECTED_EXPENSE.title}: −₹{UNEXPECTED_EXPENSE.cost}. Revise your basket below if your balance is negative!
          </div>
        )}

        {notice && (
          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#8C4730' }}>{notice}</div>
        )}

        {/* Marketplace & Basket Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {MARKETPLACE_ITEMS.map((item) => {
              const picked = basketIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: 14,
                    backgroundColor: picked ? '#ECF6EA' : '#FFFFFF',
                    border: `1.5px solid ${picked ? '#527D69' : 'rgba(36,52,47,0.14)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: item.essential ? '#3D6251' : '#8D5B20', textTransform: 'uppercase' }}>
                    {item.category}
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#24342F' }}>{item.name}</div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#527D69' }}>
                    ₹{item.price} · {picked ? 'Remove' : 'Add'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Shopping Basket */}
          <div style={{ padding: 16, borderRadius: 18, backgroundColor: '#F5F4EF', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h4 style={{ fontSize: '0.95rem' }}>Your Shopping Basket ({basketItems.length})</h4>
            {basketItems.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: '#5A6B65' }}>Click marketplace items to add them to your basket.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 230, overflowY: 'auto' }}>
                {basketItems.map((it) => (
                  <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', backgroundColor: '#FFFFFF', padding: '8px 10px', borderRadius: 10 }}>
                    <span style={{ fontWeight: 700 }}>{it.name}</span>
                    <button type="button" onClick={() => toggleItem(it)} style={{ color: '#8C4730', fontWeight: 800 }}>
                      ₹{it.price} ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid rgba(36,52,47,0.12)', fontSize: '0.88rem', fontWeight: 800 }}>
              Emergency Reserve Left: ₹{remainingMoney}
            </div>
          </div>
        </div>
      </div>
    </GameShell>
  );
}
