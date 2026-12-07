import React, { useMemo, useState } from 'react';
import { MONEY_MASTER_EVENTS } from '../../data/questions';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

const TOTAL_BUDGET = 5000;

const CATEGORIES = [
  { id: 'food', label: 'Food & Meals', minRecommended: 1400, color: '#B9D8B4' },
  { id: 'transport', label: 'Transportation', minRecommended: 500, color: '#A8CBE8' },
  { id: 'education', label: 'Education & Supplies', minRecommended: 800, color: '#B9B5E8' },
  { id: 'entertainment', label: 'Entertainment', minRecommended: 0, color: '#D99A83' },
  { id: 'savings', label: 'Emergency Savings', minRecommended: 900, color: '#E8B77C' },
];

export function MoneyMasterGame({ fusionBonuses, completedChallenges, onFinishZone, onClose }) {
  const event = useMemo(
    () => MONEY_MASTER_EVENTS.find((e) => !completedChallenges.includes(e.id)) || MONEY_MASTER_EVENTS[0],
    [completedChallenges]
  );

  const [alloc, setAlloc] = useState({
    food: 1500,
    transport: 600,
    education: 900,
    entertainment: 1000,
    savings: 1000,
  });

  const [outcome, setOutcome] = useState(null);

  const allocatedSum = Object.values(alloc).reduce((a, b) => a + b, 0);
  const unallocated = TOTAL_BUDGET - allocatedSum;

  const adjust = (id, delta) => {
    if (outcome) return;
    const currentVal = alloc[id];
    const nextVal = currentVal + delta;
    if (nextVal < 0) return;
    if (delta > 0 && unallocated < delta) return;
    soundEngine.playClick();
    setAlloc((prev) => ({ ...prev, [id]: nextVal }));
  };

  const handleSimulate = () => {
    const discount = Math.round(event.baseCost * fusionBonuses.expenseDiscountRate);
    const netExpense = event.baseCost - discount;
    const remainingSavings = alloc.savings - netExpense;

    const essentialsMet =
      alloc.food >= 1200 && alloc.transport >= 500 && alloc.education >= 700;
    const savingsCovered = remainingSavings >= 0;
    const balanced = essentialsMet && savingsCovered && alloc.entertainment <= 1400;

    if (balanced) {
      soundEngine.playCorrect();
    } else if (savingsCovered) {
      soundEngine.playXp();
    } else {
      soundEngine.playIncorrect();
    }

    const score = (essentialsMet ? 1 : 0) + (savingsCovered ? 2 : 0) + (balanced ? 1 : 0);
    setOutcome({
      netExpense,
      discount,
      remainingSavings,
      essentialsMet,
      savingsCovered,
      balanced,
      score,
    });
  };

  const skillEarned = outcome ? 8 + outcome.score * 4 : 8;
  const xpEarned = outcome ? 45 + outcome.score * 20 : 45;
  const coinsEarned = outcome ? 35 + outcome.score * 18 : 35;

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Money Master Budget Lab">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#FCF4E8', color: '#8D5B20', marginBottom: 6 }}>
              <Icon name="finance" size={14} />
              <span>Money Master · Monthly Budget Simulator</span>
            </div>
            <h2>Allocate Your ₹5,000 Student Budget</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: unallocated === 0 ? '#ECF6EA' : '#FCF4E8',
                color: unallocated === 0 ? '#3C6A44' : '#8D5B20',
                fontWeight: 800,
                fontSize: '0.88rem',
              }}
            >
              Remaining: ₹{unallocated}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Exit Money Master">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Visual Stacked Allocation Bar */}
          <div
            style={{
              height: 16,
              borderRadius: '999px',
              backgroundColor: '#ECEAE1',
              overflow: 'hidden',
              display: 'flex',
            }}
            aria-label="Budget allocation distribution"
          >
            {CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                style={{
                  width: `${(alloc[cat.id] / TOTAL_BUDGET) * 100}%`,
                  backgroundColor: cat.color,
                  transition: 'width 0.2s ease',
                }}
                title={`${cat.label}: ₹${alloc[cat.id]}`}
              />
            ))}
          </div>

          {/* Interactive Budget Sliders / Steppers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            {CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                style={{
                  padding: '14px 16px',
                  borderRadius: 16,
                  backgroundColor: '#F5F4EF',
                  border: '1px solid rgba(36, 52, 47, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: cat.color, border: '1px solid #24342F' }} />
                    <span style={{ fontWeight: 800, fontSize: '0.94rem' }}>{cat.label}</span>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#24342F' }}>₹{alloc[cat.id]}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: '#5A6B65' }}>
                    {cat.minRecommended > 0 ? `Target ≥ ₹${cat.minRecommended}` : 'Discretionary'}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={Boolean(outcome) || alloc[cat.id] < 100}
                      onClick={() => adjust(cat.id, -100)}
                    >
                      -₹100
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={Boolean(outcome) || unallocated < 100}
                      onClick={() => adjust(cat.id, 100)}
                    >
                      +₹100
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {fusionBonuses.expenseDiscountRate > 0 && !outcome && (
            <div
              style={{
                padding: '10px 16px',
                borderRadius: 12,
                backgroundColor: '#FCF4E8',
                border: '1px solid #E8B77C',
                fontSize: '0.86rem',
                fontWeight: 700,
                color: '#8D5B20',
              }}
            >
              Financial Literacy Fusion Active: Unexpected expenses are reduced by {Math.round(fusionBonuses.expenseDiscountRate * 100)}%!
            </div>
          )}

          {outcome && (
            <div
              style={{
                padding: '18px 20px',
                borderRadius: 16,
                backgroundColor: outcome.balanced ? '#ECF6EA' : '#FCF4E8',
                border: `1.5px solid ${outcome.balanced ? '#527D69' : '#E8B77C'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '1.02rem', color: '#24342F' }}>
                Unexpected Event: {event.title}
              </div>
              <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>{event.description}</p>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#24342F' }}>
                Expense: ₹{event.baseCost}
                {outcome.discount > 0 ? ` − ₹${outcome.discount} (Skill Fusion Shield) = ₹${outcome.netExpense}` : ''} ·{' '}
                {outcome.savingsCovered
                  ? `Covered cleanly! Remaining Emergency Buffer: ₹${outcome.remainingSavings}`
                  : `Deficit of ₹${Math.abs(outcome.remainingSavings)}! Insufficient emergency savings.`}
              </div>
              <p style={{ fontSize: '0.86rem', color: '#3D6251', fontWeight: 600 }}>{event.lesson}</p>
            </div>
          )}
        </div>

        <div className="panel-footer">
          <span style={{ fontSize: '0.84rem', color: '#5A6B65' }}>
            {unallocated > 0 ? `Allocate remaining ₹${unallocated} before simulating.` : 'Full ₹5,000 budget assigned.'}
          </span>
          {!outcome ? (
            <button type="button" className="btn btn-primary" disabled={unallocated !== 0} onClick={handleSimulate}>
              Simulate Month & Test Resilience
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onFinishZone({
                  zoneId: 'money-master',
                  skillId: 'finance',
                  skillPoints: skillEarned,
                  xp: xpEarned,
                  coins: coinsEarned,
                  clearedChallengeIds: [event.id],
                  achievementIds: outcome.savingsCovered ? ['first-steps', 'budget-guardian'] : ['first-steps'],
                })
              }
            >
              <span>Collect +{skillEarned} Financial Pts & Return</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
