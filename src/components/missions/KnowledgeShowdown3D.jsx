import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../../engine/threeUtils';
import { createStudentCharacter3D, makeMaterial } from '../../engine/builders3d';
import { getWoodPBR } from '../../engine/textures';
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

export function KnowledgeShowdown3D({ avatarId, username, graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [deck, setDeck] = useState(() => pickRandom10());
  const [qIdx, setQIdx] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [answered, setAnswered] = useState(null);
  const [rivalMsg, setRivalMsg] = useState('AURA-Sim ready');
  const [cheerPulse, setCheerPulse] = useState(0);

  const containerRef = useRef(null);
  const current = deck[qIdx];

  const handleStart = () => {
    soundEngine.playClick();
    setDeck(pickRandom10());
    setQIdx(0);
    setPlayerScore(0);
    setRivalScore(0);
    setTimeLeft(15);
    setAnswered(null);
    setRivalMsg('AURA-Sim thinking...');
    setPhase('playing');
  };

  // Simulated Computer Opponent
  useEffect(() => {
    if (phase !== 'playing' || answered) return;
    const delayMs = 4300 + ((qIdx * 1200) % 3400);
    const t = setTimeout(() => {
      if (qIdx % 3 !== 1) {
        setRivalScore((s) => s + 100);
        setRivalMsg('AURA-Sim scored (+100)');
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
      setAnswered({ idx: -1, ok: false });
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, answered]);

  // 3D Auditorium Stage with Two Podiums
  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: 42,
      fogNear: 24,
      fogFar: 60,
      cameraPos: [0, 5.2, 11.5],
      shadowExtent: 12,
    });
    camera.lookAt(0, 1.8, 0);

    // Auditorium Timber Stage Floor & Acoustic Backdrop
    const stage = new THREE.Mesh(new THREE.BoxGeometry(15, 0.8, 8), makeMaterial(0xffffff, getWoodPBR(4, 2)));
    stage.position.y = -0.4;
    stage.receiveShadow = true;
    scene.add(stage);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(15, 6.5, 0.5), makeMaterial(0xffffff));
    wall.position.set(0, 3.25, -3.8);
    scene.add(wall);

    const banner = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.3, 0.2), makeMaterial(0x527d69));
    banner.position.set(0, 4.4, -3.45);
    scene.add(banner);

    // Two Competition Podiums
    [-3.2, 3.2].forEach((px, idx) => {
      const podium = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.4, 1.1),
        makeMaterial(idx === 0 ? 0xb9d8b4 : 0xa8cbe8)
      );
      podium.position.set(px, 0.7, 0.4);
      podium.castShadow = true;
      scene.add(podium);
    });

    // Player & Simulated Bot Characters behind Podiums
    const player3d = createStudentCharacter3D(avatarId);
    player3d.group.position.set(-3.2, 0, -0.55);
    const rival3d = createStudentCharacter3D('kabir');
    rival3d.group.position.set(3.2, 0, -0.55);
    scene.add(player3d.group, rival3d.group);

    let rafId;
    const animate = (now) => {
      const bounce = cheerPulse > 0 ? Math.abs(Math.sin(now * 0.01)) * 0.28 : 0;
      player3d.group.position.y = bounce;
      rival3d.group.position.y = Math.sin(now * 0.003) * 0.04;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dispose();
    };
  }, [phase, avatarId, cheerPulse, graphicsQuality]);

  const handleAnswer = (idx) => {
    if (answered || phase !== 'playing') return;
    const ok = idx === current.correctIndex;
    if (ok) {
      soundEngine.playCorrect();
      setPlayerScore((s) => s + 100 + timeLeft * 3);
      setCheerPulse((c) => c + 1);
      setTimeout(() => setCheerPulse(0), 1000);
    } else {
      soundEngine.playIncorrect();
    }
    setAnswered({ idx, ok });
  };

  const handleNext = () => {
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
  const skillPoints = 12 + Math.round(playerScore / 110);
  const xpEarned = 60 + Math.round(playerScore / 16);
  const coinsEarned = 40 + (won ? 50 : 15);

  return (
    <GameShell
      title="Knowledge Showdown"
      subtitle="Mission 07 · Grand Auditorium (Sole Quiz Mission)"
      accentColor="#3C6A44"
      softColor="#ECF6EA"
      phase={phase}
      instructions="Step up to the 3D Auditorium competition podium against AURA-Sim (Simulated Computer Opponent). Answer 10 timed questions faster and more accurately to claim the academic crown."
      controlsText="Select one of 4 answers before the 15-second timer expires."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Q {qIdx + 1}/10</span>
          <span style={{ color: timeLeft <= 5 ? '#8C4730' : '#3C6A44' }}>{timeLeft}s</span>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div ref={containerRef} style={{ width: '100%', height: 195, borderRadius: 16, overflow: 'hidden', border: '1.5px solid rgba(36,52,47,0.14)' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 12, backgroundColor: '#F5F4EF', fontSize: '0.88rem', fontWeight: 800 }}>
          <span style={{ color: '#3C6A44' }}>{username}: {playerScore}</span>
          <span style={{ color: '#5A6B65' }}>{current.topic}</span>
          <span style={{ color: '#2E648F' }}>AURA-Sim (Simulated Bot): {rivalScore} · {rivalMsg}</span>
        </div>

        <p style={{ fontSize: '1.02rem', fontWeight: 700, color: '#24342F' }}>{current.prompt}</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {current.options.map((opt, idx) => {
            const isCorrect = answered && idx === current.correctIndex;
            const isWrong = answered && answered.idx === idx && !answered.ok;
            return (
              <button
                key={idx}
                type="button"
                disabled={Boolean(answered)}
                onClick={() => handleAnswer(idx)}
                style={{
                  textAlign: 'left',
                  padding: '12px 15px',
                  borderRadius: 14,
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, backgroundColor: answered.ok ? '#ECF6EA' : '#FBF0EC' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              <strong>{answered.ok ? 'Correct!' : 'Missed:'}</strong> {current.explanation}
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleNext}>
              {qIdx + 1 >= deck.length ? 'Finish Showdown' : 'Next'}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
