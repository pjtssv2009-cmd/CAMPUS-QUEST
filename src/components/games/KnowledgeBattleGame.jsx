import React, { useEffect, useState } from 'react';
import { KNOWLEDGE_QUIZ_BANK } from '../../data/quizQuestions';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

function pickRandom10() {
  const pool = [...KNOWLEDGE_QUIZ_BANK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 10);
}

export function KnowledgeBattleGame({ username, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [deck, setDeck] = useState(() => pickRandom10());
  const [qIdx, setQIdx] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [answered, setAnswered] = useState(null);
  const [rivalMsg, setRivalMsg] = useState('AURA-Sim thinking...');

  const current = deck[qIdx];

  const handleStart = () => {
    soundEngine.playClick();
    setDeck(pickRandom10());
    setQIdx(0);
    setPlayerScore(0);
    setRivalScore(0);
    setTimeLeft(15);
    setAnswered(null);
    setRivalMsg('AURA-Sim analyzing...');
    setPhase('playing');
  };

  // Simulated local computer opponent timer
  useEffect(() => {
    if (phase !== 'playing' || answered) return;
    const delayMs = 4200 + ((qIdx * 1100) % 3600);
    const t = setTimeout(() => {
      const rivalRight = qIdx % 3 !== 1;
      if (rivalRight) {
        setRivalScore((s) => s + 100);
        setRivalMsg('AURA-Sim answered (+100)');
      } else {
        setRivalMsg('AURA-Sim missed (+0)');
      }
    }, delayMs);
    return () => clearTimeout(t);
  }, [phase, qIdx, answered]);

  useEffect(() => {
    if (phase !== 'playing' || answered) return;
    if (timeLeft <= 0) {
      soundEngine.playIncorrect();
      setAnswered({ selectedIdx: -1, ok: false });
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, answered]);

  const handleSelectOption = (idx) => {
    if (answered || phase !== 'playing') return;
    const ok = idx === current.correctIndex;
    if (ok) {
      soundEngine.playCorrect();
      setPlayerScore((s) => s + 100 + timeLeft * 3);
    } else {
      soundEngine.playIncorrect();
    }
    setAnswered({ selectedIdx: idx, ok });
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (qIdx + 1 >= deck.length) {
      setPhase('result');
    } else {
      setQIdx((i) => i + 1);
      setTimeLeft(15);
      setAnswered(null);
      setRivalMsg('AURA-Sim analyzing...');
    }
  };

  const won = playerScore >= rivalScore;
  const skillPoints = 10 + Math.round(playerScore / 110);
  const xpEarned = 50 + Math.round(playerScore / 18);
  const coinsEarned = 35 + (won ? 50 : 15);

  return (
    <GameShell
      title="Knowledge Battle"
      subtitle="Knowledge Center · 1v1 Timed Quiz Duel"
      accentColor="#3C6A44"
      softColor="#ECF6EA"
      phase={phase}
      instructions="Compete against AURA-Sim (simulated local computer opponent) across 10 randomized questions in Tech, Science, Aptitude, General Knowledge, and Entrepreneurship. Faster correct answers earn higher scores."
      controlsText="Click or tap one of the 4 answer choices before the 15s timer expires."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Q {qIdx + 1}/10</span>
          <span style={{ color: timeLeft <= 5 ? '#8C4730' : '#3C6A44' }}>{timeLeft}s</span>
        </div>
      }
      resultSummary={{
        won,
        headline: won ? 'You Outscored AURA-Sim!' : 'AURA-Sim Took This Match!',
        detail: `Final Score — ${username}: ${playerScore} pts vs AURA-Sim (Simulated Computer): ${rivalScore} pts.`,
        score: playerScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Logic',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          gameId: 'knowledge-battle',
          skillId: 'logic',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: playerScore,
          won,
          isQuizBattle: true,
          achievementIds: won ? ['first-victory', 'quiz-victor'] : ['first-victory'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3C6A44' }}>{username} (You)</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{playerScore}</div>
          </div>
          <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5A6B65' }}>{current.topic}</div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#5A6B65' }}>AURA-Sim (Simulated Computer) · {rivalMsg}</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{rivalScore}</div>
          </div>
        </div>

        <p style={{ fontSize: '1.08rem', fontWeight: 700, color: '#24342F' }}>{current.prompt}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {current.options.map((opt, idx) => {
            const isCorrect = answered && idx === current.correctIndex;
            const isWrong = answered && answered.selectedIdx === idx && !answered.ok;
            return (
              <button
                key={idx}
                type="button"
                disabled={Boolean(answered)}
                onClick={() => handleSelectOption(idx)}
                style={{
                  textAlign: 'left',
                  padding: '15px 18px',
                  borderRadius: 16,
                  backgroundColor: isCorrect ? '#ECF6EA' : isWrong ? '#FBF0EC' : '#FFFFFF',
                  border: `1.5px solid ${isCorrect ? '#527D69' : isWrong ? '#D99A83' : 'rgba(36,52,47,0.16)'}`,
                  fontWeight: 600,
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {answered && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 14, backgroundColor: answered.ok ? '#ECF6EA' : '#FBF0EC', border: `1.5px solid ${answered.ok ? '#527D69' : '#D99A83'}` }}>
            <div style={{ fontSize: '0.92rem', fontWeight: 600 }}>
              <strong>{answered.ok ? 'Correct!' : 'Incorrect:'}</strong> {current.explanation}
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleNextQuestion}>
              {qIdx + 1 >= deck.length ? 'Finish Battle' : 'Next Question'}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
