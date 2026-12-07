import React, { useEffect, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const ROUND_CONFIGS = [
  { gridSize: 3, seqLen: 3 },
  { gridSize: 3, seqLen: 4 },
  { gridSize: 4, seqLen: 4 },
  { gridSize: 4, seqLen: 5 },
  { gridSize: 4, seqLen: 6 },
];

function generateSequence(gridSize, length) {
  const total = gridSize * gridSize;
  const seq = [];
  for (let i = 0; i < length; i++) {
    let pick = Math.floor(Math.random() * total);
    if (seq.length > 0 && pick === seq[seq.length - 1]) {
      pick = (pick + 1) % total;
    }
    seq.push(pick);
  }
  return seq;
}

export function MemoryMatrixGame({ fusionBonuses, onComplete, onExit, championshipStage = false, onChampionshipDone }) {
  const targetRounds = championshipStage ? 2 : ROUND_CONFIGS.length;
  const [phase, setPhase] = useState(championshipStage ? 'playing' : 'intro');
  const [roundIdx, setRoundIdx] = useState(0);
  const [seq, setSeq] = useState([]);
  const [activeTile, setActiveTile] = useState(null);
  const [playerIdx, setPlayerIdx] = useState(0);
  const [subState, setSubState] = useState('showing'); // 'showing' | 'input' | 'feedback'
  const [mistakes, setMistakes] = useState(0);
  const [correctClicks, setCorrectClicks] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const [score, setScore] = useState(0);
  const [wrongFlash, setWrongFlash] = useState(null);
  const [previewsLeft, setPreviewsLeft] = useState(fusionBonuses.memoryPreviewCharges);

  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const config = ROUND_CONFIGS[Math.min(roundIdx, ROUND_CONFIGS.length - 1)];

  const playSequence = (sequenceToPlay) => {
    clearTimers();
    setSubState('showing');
    setPlayerIdx(0);
    setActiveTile(null);

    sequenceToPlay.forEach((tileIdx, i) => {
      const t1 = setTimeout(() => {
        setActiveTile(tileIdx);
        soundEngine.playMemoryNote(tileIdx % 4);
      }, i * 580 + 260);
      const t2 = setTimeout(() => {
        setActiveTile(null);
      }, i * 580 + 520);
      timersRef.current.push(t1, t2);
    });

    const tEnd = setTimeout(() => {
      setSubState('input');
    }, sequenceToPlay.length * 580 + 300);
    timersRef.current.push(tEnd);
  };

  const startRound = (idx) => {
    const cfg = ROUND_CONFIGS[Math.min(idx, ROUND_CONFIGS.length - 1)];
    const newSeq = generateSequence(cfg.gridSize, cfg.seqLen);
    setSeq(newSeq);
    playSequence(newSeq);
  };

  const handleStart = () => {
    soundEngine.playClick();
    setRoundIdx(0);
    setMistakes(0);
    setCorrectClicks(0);
    setTotalClicks(0);
    setScore(0);
    setPreviewsLeft(fusionBonuses.memoryPreviewCharges);
    setPhase('playing');
    startRound(0);
  };

  useEffect(() => {
    if (championshipStage) {
      startRound(0);
    }
  }, [championshipStage]);

  const finishGame = (won, finalScore) => {
    clearTimers();
    const acc = totalClicks > 0 ? Math.round((correctClicks / totalClicks) * 100) : 100;
    if (championshipStage && onChampionshipDone) {
      onChampionshipDone(Math.min(100, Math.round((finalScore / 500) * 100)));
      return;
    }
    setPhase('result');
  };

  const handleTileClick = (idx) => {
    if (phase !== 'playing' || subState !== 'input') return;
    setTotalClicks((c) => c + 1);

    if (idx === seq[playerIdx]) {
      soundEngine.playMemoryNote(idx % 4);
      setActiveTile(idx);
      setTimeout(() => setActiveTile(null), 160);
      const nextCorrect = correctClicks + 1;
      setCorrectClicks(nextCorrect);
      const nextScore = score + 35 + roundIdx * 10;
      setScore(nextScore);

      const nextPos = playerIdx + 1;
      setPlayerIdx(nextPos);

      if (nextPos >= seq.length) {
        soundEngine.playCorrect();
        setSubState('feedback');
        const t = setTimeout(() => {
          if (roundIdx + 1 >= targetRounds) {
            finishGame(true, nextScore + 100);
            setScore(nextScore + 100);
          } else {
            const nr = roundIdx + 1;
            setRoundIdx(nr);
            startRound(nr);
          }
        }, 700);
        timersRef.current.push(t);
      }
    } else {
      soundEngine.playIncorrect();
      setWrongFlash(idx);
      setTimeout(() => setWrongFlash(null), 300);
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      if (nextMistakes >= 3) {
        finishGame(false, score);
      } else {
        // Replay same sequence after brief pause
        setSubState('feedback');
        const t = setTimeout(() => playSequence(seq), 650);
        timersRef.current.push(t);
      }
    }
  };

  const handleUsePreview = () => {
    if (previewsLeft <= 0 || subState !== 'input') return;
    soundEngine.playEcho();
    setPreviewsLeft((p) => p - 1);
    playSequence(seq);
  };

  const accuracy = totalClicks > 0 ? Math.round((correctClicks / totalClicks) * 100) : 100;
  const won = mistakes < 3;
  const skillPoints = 10 + Math.round(score / 45);
  const xpEarned = 50 + Math.round(score / 8);
  const coinsEarned = 35 + (won ? 40 : 15);

  return (
    <GameShell
      title="Memory Matrix"
      subtitle="Brain Arena · Visual Memory Puzzle"
      accentColor="#5C569E"
      softColor="#F1F0FA"
      phase={phase}
      instructions="Watch the illuminated tiles in sequence, then click the grid in the exact same order. Rounds progress from a 3×3 board to a 4×4 board. Three mistakes end the run."
      controlsText="Click or tap tiles in order. Memory Skill Fusion unlocks Sequence Preview replays."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Round {roundIdx + 1}/{targetRounds}</span>
          <span>Mistakes {mistakes}/3</span>
          <span>Score {score}</span>
        </div>
      }
      headerActions={
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={previewsLeft <= 0 || subState !== 'input'}
          onClick={handleUsePreview}
        >
          Replay Sequence ({previewsLeft})
        </button>
      }
      resultSummary={{
        won,
        headline: won ? 'All Sequences Mastered!' : '3 Mistakes Reached',
        detail: `Accuracy: ${accuracy}% · Completed ${won ? targetRounds : roundIdx} of ${targetRounds} rounds.`,
        score,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Memory',
      }}
      onStart={handleStart}
      onPause={() => {
        clearTimers();
        setPhase('paused');
      }}
      onResume={() => {
        setPhase('playing');
        playSequence(seq);
      }}
      onRestart={handleStart}
      onExit={() => {
        clearTimers();
        onExit();
      }}
      onCollectAndExit={() =>
        onComplete({
          gameId: 'memory-matrix',
          skillId: 'memory',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score,
          won,
          achievementIds: won ? ['first-victory', 'memory-ace'] : ['first-victory'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: subState === 'showing' ? '#5C569E' : '#3D6251' }}>
          {subState === 'showing'
            ? `Observe sequence (${seq.length} steps)...`
            : subState === 'input'
            ? `Your turn: step ${playerIdx + 1} of ${seq.length}`
            : 'Round complete!'}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${config.gridSize}, ${config.gridSize === 3 ? 90 : 74}px)`,
            gap: 12,
            padding: 18,
            borderRadius: 22,
            backgroundColor: '#F5F4EF',
            border: '1.5px solid rgba(36, 52, 47, 0.12)',
          }}
        >
          {Array.from({ length: config.gridSize * config.gridSize }, (_, idx) => {
            const isLit = activeTile === idx;
            const isWrong = wrongFlash === idx;
            return (
              <button
                key={idx}
                type="button"
                disabled={subState !== 'input'}
                onClick={() => handleTileClick(idx)}
                aria-label={`Matrix tile ${idx + 1}`}
                style={{
                  width: config.gridSize === 3 ? 90 : 74,
                  height: config.gridSize === 3 ? 90 : 74,
                  borderRadius: 16,
                  backgroundColor: isWrong ? '#D99A83' : isLit ? '#5C569E' : '#FFFFFF',
                  border: `2px solid ${isLit ? '#24342F' : '#B9B5E8'}`,
                  transform: isLit ? 'scale(1.04)' : 'scale(1)',
                  boxShadow: isLit ? '0 8px 18px rgba(92, 86, 158, 0.35)' : '0 3px 0 rgba(36, 52, 47, 0.08)',
                  transition: 'all 0.12s ease',
                }}
              />
            );
          })}
        </div>

        <div style={{ fontSize: '0.84rem', color: '#5A6B65' }}>
          Live Accuracy: <strong>{accuracy}%</strong> · Grid: {config.gridSize}×{config.gridSize}
        </div>
      </div>
    </GameShell>
  );
}
