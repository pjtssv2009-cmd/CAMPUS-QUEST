import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import {
  ParticlePool,
  drawBotanicalTree,
  drawSoftCloud,
  fillRoundedRect,
  gameSfx,
  getMissionBest,
  saveMissionBest,
  syncCanvasSize,
} from '../../engine/canvas2d';

export const POWER_SCENARIOS = [
  {
    id: 1,
    name: 'Scenario 1 · North Quad Feeder',
    subtitle: 'Power all 3 halls within 75 MW without overloading the 30 MW Bio Lab trunk line.',
    batteriesAvailable: 1,
    batteryBoost: 20,
    stations: [
      { id: 'solar', label: 'Solar Array', x: 0.17, y: 0.52, capacity: 75, kind: 'solar' },
    ],
    buildings: [
      { id: 'lib', label: 'Library', demand: 25, x: 0.56, y: 0.24, defaultBattery: false },
      { id: 'studio', label: 'Design Studio', demand: 35, x: 0.78, y: 0.52, defaultBattery: false },
      { id: 'bio', label: 'Bio Lab', demand: 35, x: 0.56, y: 0.78, defaultBattery: false },
    ],
    cables: [
      { id: 'c1', stationId: 'solar', buildingId: 'lib', maxMW: 35, active: true },
      { id: 'c2', stationId: 'solar', buildingId: 'studio', maxMW: 40, active: false },
      { id: 'c3', stationId: 'solar', buildingId: 'bio', maxMW: 30, active: false },
    ],
  },
  {
    id: 2,
    name: 'Scenario 2 · Twin-Station Microgrid',
    subtitle: 'Route Solar (65 MW) & Hydro (50 MW) smartly and place 1 Backup Battery (-25 MW) cleanly.',
    batteriesAvailable: 1,
    batteryBoost: 25,
    stations: [
      { id: 'solar', label: 'Solar Park', x: 0.16, y: 0.3, capacity: 65, kind: 'solar' },
      { id: 'hydro', label: 'Canal Hydro', x: 0.16, y: 0.72, capacity: 50, kind: 'hydro' },
    ],
    buildings: [
      { id: 'data', label: 'Data Hub', demand: 30, x: 0.56, y: 0.22 },
      { id: 'robo', label: 'Robotics Hall', demand: 35, x: 0.82, y: 0.34 },
      { id: 'sports', label: 'Sports Dome', demand: 30, x: 0.56, y: 0.78 },
      { id: 'eng', label: 'Engineering', demand: 40, x: 0.82, y: 0.68 },
    ],
    cables: [
      { id: 'c1', stationId: 'solar', buildingId: 'data', maxMW: 35, active: true },
      { id: 'c2', stationId: 'solar', buildingId: 'robo', maxMW: 40, active: false },
      { id: 'c3', stationId: 'hydro', buildingId: 'robo', maxMW: 30, active: false },
      { id: 'c4', stationId: 'solar', buildingId: 'sports', maxMW: 35, active: false },
      { id: 'c5', stationId: 'hydro', buildingId: 'sports', maxMW: 35, active: true },
      { id: 'c6', stationId: 'hydro', buildingId: 'eng', maxMW: 40, active: false },
    ],
  },
  {
    id: 3,
    name: 'Scenario 3 · Festival Master Grid',
    subtitle: 'Balance Solar (75 MW), Hydro (70 MW), and 2 Backup Batteries across all 5 festival zones.',
    batteriesAvailable: 2,
    batteryBoost: 25,
    stations: [
      { id: 'solar', label: 'Solar Park', x: 0.15, y: 0.28, capacity: 75, kind: 'solar' },
      { id: 'hydro', label: 'Hydro Dam', x: 0.15, y: 0.72, capacity: 70, kind: 'hydro' },
    ],
    buildings: [
      { id: 'innov', label: 'Innovation Lab', demand: 40, x: 0.5, y: 0.2 },
      { id: 'aud', label: 'Auditorium Stage', demand: 50, x: 0.81, y: 0.24 },
      { id: 'dorm', label: 'Dorm Quad', demand: 30, x: 0.52, y: 0.5 },
      { id: 'lib', label: 'Central Library', demand: 35, x: 0.5, y: 0.8 },
      { id: 'comp', label: 'AI Cluster', demand: 35, x: 0.81, y: 0.74 },
    ],
    cables: [
      { id: 'c1', stationId: 'solar', buildingId: 'innov', maxMW: 40, active: true },
      { id: 'c2', stationId: 'hydro', buildingId: 'innov', maxMW: 35, active: false },
      { id: 'c3', stationId: 'solar', buildingId: 'aud', maxMW: 35, active: false },
      { id: 'c4', stationId: 'solar', buildingId: 'dorm', maxMW: 35, active: false },
      { id: 'c5', stationId: 'solar', buildingId: 'lib', maxMW: 35, active: false },
      { id: 'c6', stationId: 'hydro', buildingId: 'lib', maxMW: 40, active: true },
      { id: 'c7', stationId: 'hydro', buildingId: 'comp', maxMW: 40, active: false },
    ],
  },
];

export function evaluatePowerGrid(scenario, activeCables, batteryBuildings) {
  const stationLoad = Object.fromEntries(scenario.stations.map((s) => [s.id, 0]));
  const cableStatus = {};
  const buildingStatus = {};

  scenario.buildings.forEach((b) => {
    const hasBat = batteryBuildings.includes(b.id);
    const netDemand = Math.max(0, b.demand - (hasBat ? scenario.batteryBoost : 0));
    const activeFeeds = scenario.cables.filter((c) => c.buildingId === b.id && activeCables[c.id]);

    let powered = false;
    let overloaded = false;

    if (activeFeeds.length > 0) {
      const share = netDemand / activeFeeds.length;
      activeFeeds.forEach((c) => {
        stationLoad[c.stationId] += share;
        const lineOver = share > c.maxMW;
        cableStatus[c.id] = { flow: Math.round(share), overloaded: lineOver, active: true };
        if (lineOver) overloaded = true;
      });
      powered = true;
    }

    buildingStatus[b.id] = {
      powered,
      overloaded,
      netDemand,
      hasBat,
    };
  });

  scenario.cables.forEach((c) => {
    if (!cableStatus[c.id]) {
      cableStatus[c.id] = { flow: 0, overloaded: false, active: false };
    }
  });

  const stationOverloaded = {};
  scenario.stations.forEach((s) => {
    stationOverloaded[s.id] = stationLoad[s.id] > s.capacity;
    if (stationOverloaded[s.id]) {
      scenario.cables.forEach((c) => {
        if (c.stationId === s.id && activeCables[c.id]) {
          cableStatus[c.id].overloaded = true;
          buildingStatus[c.buildingId].overloaded = true;
        }
      });
    }
  });

  const poweredCount = scenario.buildings.filter((b) => buildingStatus[b.id].powered).length;
  const anyOverload =
    Object.values(stationOverloaded).some(Boolean) ||
    Object.values(cableStatus).some((st) => st.overloaded);

  const solved = poweredCount === scenario.buildings.length && !anyOverload;

  return {
    stationLoad,
    stationOverloaded,
    cableStatus,
    buildingStatus,
    poweredCount,
    anyOverload,
    solved,
  };
}

export function PowerCrisis3D({ onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [activeCables, setActiveCables] = useState(() =>
    Object.fromEntries(POWER_SCENARIOS[0].cables.map((c) => [c.id, c.active]))
  );
  const [batteryBuildings, setBatteryBuildings] = useState([]);
  const [history, setHistory] = useState([]);
  const [hintText, setHintText] = useState('');
  const [moves, setMoves] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [personalBest, setPersonalBest] = useState(() => getMissionBest('power-crisis'));

  const canvasRef = useRef(null);
  const particlesRef = useRef(new ParticlePool());
  const hitRegionsRef = useRef({ cables: [], buildings: [] });
  const hoverItemRef = useRef(null);
  const transitionRef = useRef(null);

  const scenario = POWER_SCENARIOS[scenarioIdx];

  const evalState = useMemo(
    () => evaluatePowerGrid(scenario, activeCables, batteryBuildings),
    [scenario, activeCables, batteryBuildings]
  );

  const loadScenario = useCallback((idx) => {
    const sc = POWER_SCENARIOS[idx];
    setScenarioIdx(idx);
    setActiveCables(Object.fromEntries(sc.cables.map((c) => [c.id, c.active])));
    setBatteryBuildings([]);
    setHistory([]);
    setHintText('');
    setMoves(0);
  }, []);

  const handleStart = () => {
    gameSfx.click();
    setTotalScore(0);
    loadScenario(0);
    setPhase('playing');
  };

  const handleRestart = () => {
    gameSfx.click();
    if (transitionRef.current) {
      clearTimeout(transitionRef.current);
      transitionRef.current = null;
    }
    loadScenario(scenarioIdx);
    setPhase('playing');
  };

  const handleUndo = () => {
    if (history.length === 0 || evalState.solved) return;
    gameSfx.click();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setActiveCables(prev.activeCables);
    setBatteryBuildings(prev.batteryBuildings);
    setMoves((m) => Math.max(0, m - 1));
  };

  const pushHistory = () => {
    setHistory((h) => [
      ...h,
      { activeCables: { ...activeCables }, batteryBuildings: [...batteryBuildings] },
    ]);
    setMoves((m) => m + 1);
  };

  const handleHint = () => {
    gameSfx.click();
    if (evalState.anyOverload) {
      const overCable = scenario.cables.find((c) => evalState.cableStatus[c.id]?.overloaded);
      if (overCable) {
        const b = scenario.buildings.find((x) => x.id === overCable.buildingId);
        setHintText(`Try placing a Backup Battery on ${b?.label} or switch it to the other power station.`);
        return;
      }
    }
    const unpowered = scenario.buildings.find((b) => !evalState.buildingStatus[b.id]?.powered);
    if (unpowered) {
      setHintText(`Click an unlit cable switch leading to ${unpowered.label} to energize it.`);
      return;
    }
    setHintText('Check station capacities (left) and trunk line MW limits.');
  };

  // Auto-advance or finish when grid is completely balanced with zero overload
  useEffect(() => {
    if (phase !== 'playing' || !evalState.solved) return;
    gameSfx.laserLock();

    const scScore = Math.max(180, 320 - moves * 8);
    transitionRef.current = setTimeout(() => {
      const nextTotal = totalScore + scScore;
      setTotalScore(nextTotal);
      if (scenarioIdx + 1 < POWER_SCENARIOS.length) {
        loadScenario(scenarioIdx + 1);
      } else {
        const saved = saveMissionBest('power-crisis', nextTotal);
        setPersonalBest(saved.best);
        gameSfx.victory();
        setPhase('result');
      }
    }, 1050);

    return () => {
      if (transitionRef.current) {
        clearTimeout(transitionRef.current);
        transitionRef.current = null;
      }
    };
  }, [phase, evalState.solved, scenarioIdx, moves, totalScore, loadScenario]);

  // 2D Illustrated Campus Microgrid Render Loop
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

      const { ctx, width, height } = syncCanvasSize(canvas);
      particlesRef.current.update(dt);

      // Illustrated Daylight Campus Aerial Diorama Backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#EBF3E8');
      bg.addColorStop(1, '#DFE9DB');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Soft meandering campus canal & quad pathways
      ctx.strokeStyle = '#A8CBE8';
      ctx.lineWidth = Math.max(26, height * 0.07);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(width * 0.27, 0);
      ctx.quadraticCurveTo(width * 0.34, height * 0.48, width * 0.28, height);
      ctx.stroke();

      ctx.strokeStyle = '#ECEAE1';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(width * 0.32, height * 0.5);
      ctx.lineTo(width * 0.88, height * 0.5);
      ctx.stroke();

      drawSoftCloud(ctx, width * 0.72, 42, 0.7, 0.45);
      drawBotanicalTree(ctx, width * 0.38, height * 0.16, 0.72, '#6E9E76', Math.sin(time * 1.4) * 2);
      drawBotanicalTree(ctx, width * 0.39, height * 0.88, 0.75, '#527D69', Math.cos(time * 1.3) * 2);

      const stationPos = {};
      scenario.stations.forEach((s) => {
        stationPos[s.id] = { x: width * s.x, y: height * s.y };
      });
      const bldPos = {};
      scenario.buildings.forEach((b) => {
        bldPos[b.id] = { x: width * b.x, y: height * b.y };
      });

      const cableRegions = [];
      const buildingRegions = [];

      // Draw Power Cables + Animated Flowing Current Orbs + Switch Badges
      scenario.cables.forEach((c, idx) => {
        const p1 = stationPos[c.stationId];
        const p2 = bldPos[c.buildingId];
        const st = evalState.cableStatus[c.id];
        const midX = (p1.x + p2.x) * 0.5;
        const offset = (idx % 2 === 0 ? -1 : 1) * 18;
        const ctrlY = (p1.y + p2.y) * 0.5 + offset;

        const isHovered = hoverItemRef.current?.type === 'cable' && hoverItemRef.current?.id === c.id;
        const color = !st.active ? '#C6C8C0' : st.overloaded ? '#D96B4E' : '#E8B77C';

        ctx.save();
        ctx.lineCap = 'round';
        if (st.active) {
          ctx.strokeStyle = st.overloaded ? 'rgba(217, 107, 78, 0.25)' : 'rgba(232, 183, 124, 0.35)';
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.quadraticCurveTo(midX, ctrlY, p2.x, p2.y);
          ctx.stroke();
        }

        ctx.strokeStyle = st.active ? '#24342F' : '#8A9690';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(midX, ctrlY, p2.x, p2.y);
        ctx.stroke();

        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(midX, ctrlY, p2.x, p2.y);
        ctx.stroke();

        // Flowing energy spheres along active cables
        if (st.active) {
          const speed = st.overloaded ? 1.6 : 0.72;
          for (let k = 0; k < 3; k++) {
            const u = ((time * speed + k / 3) % 1);
            const inv = 1 - u;
            const ox = inv * inv * p1.x + 2 * inv * u * midX + u * u * p2.x;
            const oy = inv * inv * p1.y + 2 * inv * u * ctrlY + u * u * p2.y;
            ctx.fillStyle = st.overloaded ? '#FFF0EB' : '#FFFFFF';
            ctx.strokeStyle = st.overloaded ? '#8C4730' : '#8D5B20';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(ox, oy, 4.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();

        // Interactive Relay Switch Medallion at quadratic curve midpoint (t=0.5)
        const swX = 0.25 * p1.x + 0.5 * midX + 0.25 * p2.x;
        const swY = 0.25 * p1.y + 0.5 * ctrlY + 0.25 * p2.y;
        cableRegions.push({ id: c.id, x: swX, y: swY, r: 22 });

        fillRoundedRect(
          ctx,
          swX - 30,
          swY - 14,
          60,
          28,
          10,
          st.overloaded ? '#FBF0EC' : st.active ? '#ECF6EA' : '#FFFFFF',
          isHovered ? '#527D69' : st.overloaded ? '#8C4730' : '#24342F',
          isHovered ? 2.4 : 1.5
        );
        ctx.fillStyle = st.overloaded ? '#8C4730' : '#24342F';
        ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(st.active ? `${st.flow}/${c.maxMW}` : `OFF (${c.maxMW})`, swX, swY + 4);
      });

      // Draw Power Stations (Solar Panels & Hydro Turbine)
      scenario.stations.forEach((s) => {
        const pos = stationPos[s.id];
        const load = Math.round(evalState.stationLoad[s.id] || 0);
        const over = evalState.stationOverloaded[s.id];
        const w = 132;
        const h = 92;

        fillRoundedRect(ctx, pos.x - w / 2 + 2, pos.y - h / 2 + 5, w, h, 16, 'rgba(36, 52, 47, 0.14)');
        fillRoundedRect(
          ctx,
          pos.x - w / 2,
          pos.y - h / 2,
          w,
          h,
          16,
          over ? '#FBF0EC' : '#FFFFFF',
          over ? '#8C4730' : '#527D69',
          2.2
        );

        // Icon visual inside station card
        if (s.kind === 'solar') {
          fillRoundedRect(ctx, pos.x - 42, pos.y - 32, 84, 24, 6, '#2E648F', '#24342F', 1.4);
          ctx.strokeStyle = '#A8CBE8';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(pos.x - 14, pos.y - 32);
          ctx.lineTo(pos.x - 14, pos.y - 8);
          ctx.moveTo(pos.x + 14, pos.y - 32);
          ctx.lineTo(pos.x + 14, pos.y - 8);
          ctx.stroke();
        } else {
          ctx.save();
          ctx.translate(pos.x, pos.y - 20);
          ctx.rotate(time * 2.2);
          ctx.strokeStyle = '#2E648F';
          ctx.lineWidth = 3.2;
          for (let b = 0; b < 4; b++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(14, 0);
            ctx.stroke();
          }
          ctx.fillStyle = '#A8CBE8';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = '#24342F';
        ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.label, pos.x, pos.y + 12);

        // Load Meter Bar
        const ratio = Math.min(1.15, load / s.capacity);
        fillRoundedRect(ctx, pos.x - 48, pos.y + 20, 96, 12, 6, '#ECEAE1');
        if (ratio > 0) {
          fillRoundedRect(
            ctx,
            pos.x - 48,
            pos.y + 20,
            Math.min(96, 96 * ratio),
            12,
            6,
            over ? '#D99A83' : '#527D69'
          );
        }
        ctx.fillStyle = over ? '#8C4730' : '#4D5E58';
        ctx.font = '700 10.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText(`${load} / ${s.capacity} MW`, pos.x, pos.y + 42);
      });

      // Draw Campus Buildings (Visibly Illuminate When Powered; Click to Toggle Backup Battery)
      scenario.buildings.forEach((b) => {
        const pos = bldPos[b.id];
        const st = evalState.buildingStatus[b.id];
        const isLit = st.powered && !st.overloaded;
        const isHovered = hoverItemRef.current?.type === 'building' && hoverItemRef.current?.id === b.id;
        const bw = 136;
        const bh = 96;

        buildingRegions.push({ id: b.id, x: pos.x - bw / 2, y: pos.y - bh / 2, w: bw, h: bh });

        if (isLit) {
          ctx.fillStyle = `rgba(232, 183, 124, ${0.26 + Math.sin(time * 4) * 0.06})`;
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y, bw * 0.65, bh * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        fillRoundedRect(ctx, pos.x - bw / 2 + 2, pos.y - bh / 2 + 5, bw, bh, 14, 'rgba(36, 52, 47, 0.14)');
        fillRoundedRect(
          ctx,
          pos.x - bw / 2,
          pos.y - bh / 2,
          bw,
          bh,
          14,
          st.overloaded ? '#FBF0EC' : isLit ? '#FFFFFF' : '#E8E7E0',
          isHovered ? '#527D69' : st.overloaded ? '#8C4730' : isLit ? '#527D69' : '#62736C',
          isHovered ? 2.6 : 1.9
        );

        // Building Roof & Glowing Windows
        ctx.fillStyle = st.overloaded ? '#D99A83' : isLit ? '#527D69' : '#7E8D87';
        ctx.beginPath();
        ctx.moveTo(pos.x - 52, pos.y - 16);
        ctx.lineTo(pos.x, pos.y - 38);
        ctx.lineTo(pos.x + 52, pos.y - 16);
        ctx.closePath();
        ctx.fill();

        for (let wx = -28; wx <= 28; wx += 28) {
          fillRoundedRect(
            ctx,
            pos.x + wx - 8,
            pos.y - 11,
            16,
            16,
            3,
            isLit ? '#FFE28A' : '#B5BDB9',
            '#24342F',
            1.2
          );
        }

        ctx.fillStyle = '#24342F';
        ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, pos.x, pos.y + 21);

        ctx.fillStyle = st.hasBat ? '#2E648F' : '#4D5E58';
        ctx.font = '700 10.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText(
          st.hasBat ? `${st.netDemand} MW (Battery -${scenario.batteryBoost})` : `Need ${b.demand} MW`,
          pos.x,
          pos.y + 37
        );

        if (st.hasBat) {
          fillRoundedRect(ctx, pos.x + bw / 2 - 28, pos.y - bh / 2 - 9, 26, 18, 6, '#A8CBE8', '#24342F', 1.4);
          ctx.fillStyle = '#24342F';
          ctx.font = '800 9px Plus Jakarta Sans, sans-serif';
          ctx.fillText('BAT', pos.x + bw / 2 - 15, pos.y - bh / 2 + 3);
        }
      });

      hitRegionsRef.current = { cables: cableRegions, buildings: buildingRegions };
      particlesRef.current.draw(ctx);

      if (hintText) {
        fillRoundedRect(ctx, width / 2 - 220, height - 42, 440, 28, 9, '#FCF4E8', '#E8B77C', 1.4);
        ctx.fillStyle = '#8D5B20';
        ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hintText, width / 2, height - 24);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, scenario, evalState, hintText]);

  const hitTest = (clientX, clientY) => {
    if (!canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    for (const c of hitRegionsRef.current.cables) {
      if (Math.abs(px - c.x) <= 34 && Math.abs(py - c.y) <= 18) {
        return { type: 'cable', id: c.id };
      }
    }
    for (const b of hitRegionsRef.current.buildings) {
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        return { type: 'building', id: b.id };
      }
    }
    return null;
  };

  const handlePointerMove = (e) => {
    hoverItemRef.current = hitTest(e.clientX, e.clientY);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = hoverItemRef.current ? 'pointer' : 'default';
    }
  };

  const handleCanvasClick = (e) => {
    if (phase !== 'playing' || evalState.solved) return;
    const hit = hitTest(e.clientX, e.clientY);
    if (!hit) return;

    setHintText('');
    if (hit.type === 'cable') {
      const clickedCable = scenario.cables.find((c) => c.id === hit.id);
      if (!clickedCable) return;
      pushHistory();
      gameSfx.snap();
      setActiveCables((prev) => {
        const nextVal = !prev[clickedCable.id];
        const next = { ...prev };
        // Single active feed per building keeps load balance intuitive
        if (nextVal) {
          scenario.cables.forEach((other) => {
            if (other.buildingId === clickedCable.buildingId) next[other.id] = false;
          });
        }
        next[clickedCable.id] = nextVal;
        return next;
      });
    } else if (hit.type === 'building') {
      const hasBat = batteryBuildings.includes(hit.id);
      if (!hasBat && batteryBuildings.length >= scenario.batteriesAvailable) {
        gameSfx.error();
        setHintText(`All ${scenario.batteriesAvailable} Backup Battery unit(s) deployed. Click a BAT building to remove first.`);
        return;
      }
      pushHistory();
      gameSfx.pickup();
      setBatteryBuildings((prev) =>
        hasBat ? prev.filter((id) => id !== hit.id) : [...prev, hit.id]
      );
    }
  };

  const finalScore = Math.max(260, totalScore);
  const skillPoints = 15 + Math.min(8, Math.round(finalScore / 180));
  const xpEarned = 80 + Math.round(finalScore / 14);
  const coinsEarned = 60 + Math.round(finalScore / 20);

  return (
    <GameShell
      title="Power Crisis"
      levelLabel={scenario.name}
      objective={scenario.subtitle}
      tutorialType="power-grid"
      accentColor="#8D5B20"
      phase={phase}
      personalBest={personalBest}
      instructions="Restore electricity to all campus halls without exceeding power station capacities or cable MW trunk limits."
      controlsText="Click cable switches to toggle feeds · Click any building to deploy/remove a Backup Battery"
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700, alignItems: 'center' }}>
          <span>Lit: {evalState.poweredCount}/{scenario.buildings.length}</span>
          <span>Batteries Left: {scenario.batteriesAvailable - batteryBuildings.length}</span>
          {evalState.anyOverload && <span style={{ color: '#8C4730' }}>OVERLOAD</span>}
        </div>
      }
      undoAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleUndo} disabled={history.length === 0 || evalState.solved}>
          Undo
        </button>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleHint} disabled={evalState.solved}>
          Grid Hint
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'Campus Electricity Fully Restored!',
        detail: 'All 3 microgrid scenarios balanced with zero trunk overloads and strategic backup batteries.',
        score: finalScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Strategy',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleRestart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          missionId: 'power-crisis',
          skillId: 'strategy',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won: true,
          achievementIds: ['first-mission', 'grid-balancer'],
        })
      }
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onClick={handleCanvasClick}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </GameShell>
  );
}
