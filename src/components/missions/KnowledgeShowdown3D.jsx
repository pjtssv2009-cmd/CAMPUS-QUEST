import React, { useEffect, useRef, useState } from 'react';
import { KNOWLEDGE_QUIZ_BANK } from '../../data/quizQuestions';
import { GameShell } from '../GameShell';
import {
  ParticlePool,
  drawIllustratedStudent,
  fillRoundedRect,
  gameSfx,
  getMissionBest,
  saveMissionBest,
} from '../../engine/canvas2d';
import { soundEngine } from '../../audio/soundEngine';

function pickRandom10() {
  const pool = [...KNOWLEDGE_QUIZ_BANK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 10);
}

export function KnowledgeShowdown3D({ avatarId, username, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [deck, setDeck] = useState(() => pickRandom10());
  const [qIdx, setQIdx] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [answered, setAnswered] = useState(null);
  const [rivalMsg, setRivalMsg] = useState('AURA-Sim ready');
  const [playerMood, setPlayerMood] = useState('idle');
  const [rivalMood, setRivalMood] = useState('think');
  const [removedIndices, setRemovedIndices] = useState([]);
  const [lifelines, setLifelines] = useState({ fifty: true, extraTime: true, skip: true });
  const [personalBest, setPersonalBest] = useState(() => getMissionBest('knowledge-showdown'));

  const canvasRef = useRef(null);
  const particlesRef = useRef(new ParticlePool());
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
    setPlayerMood('idle');
    setRivalMood('think');
    setRemovedIndices([]);
    setLifelines({ fifty: true, extraTime: true, skip: true });
    particlesRef.current = new ParticlePool();
    setPhase('playing');
  };

  // Simulated rival response timer (pauses cleanly when paused or answered)
  useEffect(() => {
    if (phase !== 'playing' || answered) return;
    const delayMs = 4200 + ((qIdx * 1100) % 3200);
    const t = setTimeout(() => {
      if (qIdx % 3 !== 1) {
        setRivalScore((s) => s + 100);
        setRivalMsg('AURA-Sim answered (+100)');
        setRivalMood('cheer');
      } else {
        setRivalMsg('AURA-Sim missed (+0)');
        setRivalMood('sad');
      }
    }, delayMs);
    return () => clearTimeout(t);
  }, [phase, qIdx, answered]);

  // Question countdown timer (cleanly freezes when paused)
  useEffect(() => {
    if (phase !== 'playing' || answered) return;
    if (timeLeft <= 0) {
      soundEngine.playIncorrect();
      setPlayerMood('sad');
      setAnswered({ idx: -1, ok: false, skipped: false });
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, answered]);

  // 2D Auditorium Game-Show Stage Animation Loop
  useEffect(() => {
    if (phase !== 'playing' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    let rafId;
    let time = 0;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(320, Math.floor(rect.width));
      const height = Math.max(160, Math.floor(rect.height));
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particlesRef.current.update(dt);

      // Daylight Acoustic Auditorium Wall
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#EFECE1');
      bg.addColorStop(0.75, '#F5F4EF');
      bg.addColorStop(1, '#E1D9C5');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Stage Acoustic Arches
      ctx.strokeStyle = 'rgba(82, 125, 105, 0.22)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(width / 2, height * 0.85, Math.min(width * 0.34, height * 0.85), Math.PI, 0);
      ctx.stroke();

      // Draped Sage Velvet Side Curtains
      const drawCurtain = (xSide, dir) => {
        ctx.fillStyle = '#527D69';
        ctx.beginPath();
        ctx.moveTo(xSide, 0);
        ctx.lineTo(xSide + dir * 74, 0);
        ctx.quadraticCurveTo(xSide + dir * 48, height * 0.5, xSide + dir * 64, height * 0.86);
        ctx.lineTo(xSide, height * 0.86);
        ctx.closePath();
        ctx.fill();
      };
      drawCurtain(0, 1);
      drawCurtain(width, -1);

      // Overhead Daylight Stage Spotlights
      const spotL = ctx.createRadialGradient(width * 0.28, height * 0.2, 12, width * 0.28, height * 0.68, height * 0.72);
      spotL.addColorStop(0, 'rgba(255, 249, 224, 0.6)');
      spotL.addColorStop(1, 'rgba(255, 249, 224, 0)');
      ctx.fillStyle = spotL;
      ctx.fillRect(0, 0, width, height);

      const spotR = ctx.createRadialGradient(width * 0.72, height * 0.2, 12, width * 0.72, height * 0.68, height * 0.72);
      spotR.addColorStop(0, 'rgba(224, 241, 255, 0.55)');
      spotR.addColorStop(1, 'rgba(224, 241, 255, 0)');
      ctx.fillStyle = spotR;
      ctx.fillRect(0, 0, width, height);

      // Polished Timber Stage Deck
      const deckY = height * 0.78;
      fillRoundedRect(ctx, 28, deckY, width - 56, height - deckY, 10, '#E8B77C', '#24342F', 1.8);
      fillRoundedRect(ctx, 32, deckY + 4, width - 64, 10, 4, '#F5DEC0');

      // Center Stage Marquee Scoreboard
      const marqW = Math.min(240, width * 0.28);
      fillRoundedRect(ctx, width / 2 - marqW / 2, 14, marqW, 64, 14, '#FFFFFF', '#24342F', 1.8);
      ctx.fillStyle = '#527D69';
      ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('AUDITORIUM STAGE', width / 2, 33);
      ctx.fillStyle = '#24342F';
      ctx.font = '800 16px Plus Jakarta Sans, sans-serif';
      ctx.fillText(`${playerScore}  vs  ${rivalScore}`, width / 2, 56);

      // Left (Player) & Right (AURA-Sim) Animated Contestants & Podiums
      const leftX = width * 0.27;
      const rightX = width * 0.73;

      drawIllustratedStudent(ctx, {
        x: leftX,
        y: deckY + 4,
        scale: Math.min(1.05, height / 215),
        facing: 1,
        avatarId,
        state: playerMood,
        time,
        groundShadow: false,
      });

      drawIllustratedStudent(ctx, {
        x: rightX,
        y: deckY + 4,
        scale: Math.min(1.05, height / 215),
        facing: -1,
        avatarId: 'rohan',
        state: rivalMood,
        time: time + 1.2,
        scarfColor: '#2E648F',
        groundShadow: false,
      });

      const drawPodium = (px, label, sub, pts, fill, accent) => {
        const pw = Math.min(148, width * 0.2);
        const ph = 52;
        const py = deckY - ph + 6;
        fillRoundedRect(ctx, px - pw / 2, py, pw, ph, 10, fill, '#24342F', 1.8);
        fillRoundedRect(ctx, px - pw / 2 + 8, py + 7, pw - 16, 18, 6, '#FFFFFF', accent, 1.2);
        ctx.fillStyle = '#24342F';
        ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${label}: ${pts}`, px, py + 20);
        ctx.fillStyle = accent;
        ctx.font = '700 9.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText(sub, px, py + 41);
      };

      drawPodium(leftX, username || 'You', 'CHALLENGER', playerScore, '#B9D8B4', '#3C6A44');
      drawPodium(rightX, 'AURA-Sim', 'SIMULATED COMPUTER', rivalScore, '#A8CBE8', '#2E648F');

      particlesRef.current.draw(ctx);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, avatarId, username, playerScore, rivalScore, playerMood, rivalMood]);

  const handleAnswer = (idx) => {
    if (answered || phase !== 'playing' || removedIndices.includes(idx)) return;
    const ok = idx === current.correctIndex;
    if (ok) {
      soundEngine.playCorrect();
      const gained = 100 + timeLeft * 4;
      setPlayerScore((s) => s + gained);
      setPlayerMood('cheer');
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        particlesRef.current.burst(rect.width * 0.27, rect.height * 0.45, '#527D69', 18, 165);
      }
    } else {
      soundEngine.playIncorrect();
      setPlayerMood('sad');
    }
    setAnswered({ idx, ok, skipped: false });
  };

  const advanceQuestion = (skipBoost = 0) => {
    const finalP = playerScore + skipBoost;
    if (qIdx + 1 >= deck.length) {
      const saved = saveMissionBest('knowledge-showdown', finalP);
      setPersonalBest(saved.best);
      if (finalP >= rivalScore) gameSfx.victory();
      setPhase('result');
    } else {
      setQIdx((i) => i + 1);
      setTimeLeft(15);
      setAnswered(null);
      setRemovedIndices([]);
      setPlayerMood('idle');
      setRivalMood('think');
      setRivalMsg('AURA-Sim analyzing...');
    }
  };

  const handleFiftyFifty = () => {
    if (!lifelines.fifty || answered) return;
    gameSfx.click();
    const wrong = [0, 1, 2, 3].filter((i) => i !== current.correctIndex);
    // Remove 2 wrong options deterministically shuffled
    const picked = wrong.slice(0, 2);
    setRemovedIndices(picked);
    setLifelines((l) => ({ ...l, fifty: false }));
  };

  const handleExtraTime = () => {
    if (!lifelines.extraTime || answered) return;
    gameSfx.pickup();
    setTimeLeft((t) => t + 10);
    setLifelines((l) => ({ ...l, extraTime: false }));
  };

  const handleSkip = () => {
    if (!lifelines.skip || answered) return;
    gameSfx.whoosh();
    setLifelines((l) => ({ ...l, skip: false }));
    setPlayerScore((s) => s + 60);
    advanceQuestion(60);
  };

  const won = playerScore >= rivalScore;
  const skillPoints = 12 + Math.round(playerScore / 110);
  const xpEarned = 65 + Math.round(playerScore / 15);
  const coinsEarned = 40 + (won ? 55 : 15);

  return (
    <GameShell
      title="Knowledge Showdown"
      levelLabel={`Question ${qIdx + 1}/10`}
      objective="Outscore simulated computer rival AURA-Sim using quick recall and 3 lifelines"
      tutorialType="showdown"
      accentColor="#3C6A44"
      phase={phase}
      personalBest={personalBest}
      instructions="Compete live on the Auditorium 2D stage against simulated opponent AURA-Sim across 10 randomized academic questions. You get 3 one-time lifelines per round."
      controlsText="Click 1 of 4 choices before time expires · Use each lifeline once per match"
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>{username}: {playerScore}</span>
          <span>AURA-Sim (Sim): {rivalScore}</span>
          <span style={{ color: timeLeft <= 5 ? '#8C4730' : '#3C6A44' }}>{timeLeft}s</span>
        </div>
      }
      hintAction={
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleFiftyFifty} disabled={!lifelines.fifty || Boolean(answered)}>
            50/50
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExtraTime} disabled={!lifelines.extraTime || Boolean(answered)}>
            +10s Time
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleSkip} disabled={!lifelines.skip || Boolean(answered)}>
            Skip
          </button>
        </div>
      }
      resultSummary={{
        won,
        headline: won ? 'Auditorium Showdown Won!' : 'AURA-Sim Took the Round!',
        detail: `${username}: ${playerScore} pts vs AURA-Sim (Simulated Computer): ${rivalScore} pts.`,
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
          missionId: 'knowledge-showdown',
          skillId: 'logic',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: playerScore,
          won,
          isShowdown: true,
          achievementIds: won ? ['first-mission', 'showdown-champion'] : ['first-mission'],
        })
      }
    >
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: '0 0 43%', width: '100%', position: 'relative' }}>
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
        </div>

        <div
          style={{
            flex: 1,
            padding: '16px 28px',
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid rgba(36, 52, 47, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: '#62736C' }}>
            <span>TOPIC: {current.topic.toUpperCase()}</span>
            <span>{rivalMsg}</span>
          </div>

          <p style={{ fontSize: '1.08rem', fontWeight: 800, color: '#24342F' }}>{current.prompt}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {current.options.map((opt, idx) => {
              const isEliminated = removedIndices.includes(idx);
              const isCorrect = answered && idx === current.correctIndex;
              const isWrong = answered && answered.idx === idx && !answered.ok;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(answered) || isEliminated}
                  onClick={() => handleAnswer(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 15px',
                    borderRadius: 12,
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    opacity: isEliminated ? 0.32 : 1,
                    textDecoration: isEliminated ? 'line-through' : 'none',
                    border: `1.8px solid ${
                      isCorrect ? '#3C6A44' : isWrong ? '#D99A83' : 'rgba(36,52,47,0.16)'
                    }`,
                    backgroundColor: isCorrect
                      ? '#ECF6EA'
                      : isWrong
                      ? '#FBF0EC'
                      : '#F5F4EF',
                    color: '#24342F',
                    transition: 'transform 0.12s ease, background-color 0.15s ease',
                  }}
                >
                  {String.fromCharCode(65 + idx)}. {opt}
                </button>
              );
            })}
          </div>

          {answered && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, gap: 14 }}>
              <span style={{ fontSize: '0.86rem', color: '#4D5E58', fontWeight: 600 }}>{current.explanation}</span>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => { soundEngine.playClick(); advanceQuestion(0); }}>
                {qIdx + 1 >= deck.length ? 'Finish Match' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      </div>
    </GameShell>
  );
}
