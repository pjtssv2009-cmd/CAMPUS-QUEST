import React, { useEffect, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import { gameSfx, getMissionBest, saveMissionBest } from '../../engine/canvas2d';

const SYMBOLS = ['SUN', 'HEX', 'WAVE', 'GEAR'];

function ItemThumbnail({ itemId }) {
  switch (itemId) {
    case 'blade':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
          <rect x="4" y="12" width="18" height="4" rx="1.5" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <path d="M16 16 V21 H20 V16 M11 16 V20 H14 V16" fill="#E8B77C" stroke="#24342F" strokeWidth="1.2" />
        </svg>
      );
    case 'bow':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="11" cy="14" r="7" fill="#E8B77C" stroke="#24342F" strokeWidth="1.5" />
          <circle cx="11" cy="14" r="3" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2" />
          <rect x="17" y="12" width="6" height="4" rx="1" fill="#8D5B20" />
        </svg>
      );
    case 'master-key':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="8.5" cy="14" r="5.5" fill="#E8B77C" stroke="#24342F" strokeWidth="1.5" />
          <circle cx="8.5" cy="14" r="2" fill="#FFFFFF" />
          <path d="M14 14 H24 V19 H21 V15 H18 V18" stroke="#24342F" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'lens':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="14" r="8" fill="#B9B5E8" stroke="#24342F" strokeWidth="1.5" />
          <circle cx="11.5" cy="11.5" r="2.2" fill="#FFFFFF" opacity="0.85" />
        </svg>
      );
    case 'core':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
          <polygon points="14,3 23,9 23,19 14,25 5,19 5,9" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.5" />
          <circle cx="14" cy="14" r="4" fill="#527D69" />
        </svg>
      );
    default:
      return null;
  }
}

function SymbolGlyph({ symbol, size = 24 }) {
  const props = { width: size, height: size, viewBox: '0 0 28 28', fill: 'none', 'aria-hidden': true };
  if (symbol === 'SUN') {
    return (
      <svg {...props}>
        <circle cx="14" cy="14" r="5.2" fill="#E8B77C" stroke="#24342F" strokeWidth="1.6" />
        <path d="M14 3V6M14 22V25M3 14H6M22 14H25M6.2 6.2L8.4 8.4M19.6 19.6L21.8 21.8M21.8 6.2L19.6 8.4M8.4 19.6L6.2 21.8" stroke="#8D5B20" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (symbol === 'HEX') {
    return (
      <svg {...props}>
        <polygon points="14,4 22,9 22,19 14,24 6,19 6,9" fill="#A8CBE8" stroke="#2E648F" strokeWidth="1.8" />
        <circle cx="14" cy="14" r="2.4" fill="#2E648F" />
      </svg>
    );
  }
  if (symbol === 'WAVE') {
    return (
      <svg {...props}>
        <path d="M4 12 Q9 6 14 12 T24 12" stroke="#527D69" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M4 18 Q9 12 14 18 T24 18" stroke="#3C6A44" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="14" cy="14" r="5.5" fill="#B9B5E8" stroke="#5C569E" strokeWidth="1.8" />
      <path d="M14 5V8M14 20V23M5 14H8M20 14H23" stroke="#5C569E" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const ITEM_META = {
  blade: { name: 'Key Blade', combineWith: 'bow' },
  bow: { name: 'Key Bow', combineWith: 'blade' },
  'master-key': { name: 'Brass Key' },
  lens: { name: 'Prism Lens' },
  core: { name: 'Exit Core' },
};

export function LockedLab3D({ onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [powerOn, setPowerOn] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const [clueDecoded, setClueDecoded] = useState(false);
  const [safeOpen, setSafeOpen] = useState(false);
  const [showLockUI, setShowLockUI] = useState(false);
  const [dials, setDials] = useState(['GEAR', 'GEAR', 'GEAR']);
  const [inventory, setInventory] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [caption, setCaption] = useState('Inspect glowing lab fixtures to restore power and unlock the exit.');
  const [moves, setMoves] = useState(0);
  const [escaping, setEscaping] = useState(false);
  const [personalBest, setPersonalBest] = useState(() => getMissionBest('locked-lab'));

  const escapeTimerRef = useRef(null);

  const resetLab = () => {
    setPowerOn(false);
    setDrawerOpen(false);
    setCabinetOpen(false);
    setClueDecoded(false);
    setSafeOpen(false);
    setShowLockUI(false);
    setDials(['GEAR', 'GEAR', 'GEAR']);
    setInventory([]);
    setSelectedItem(null);
    setHoveredId(null);
    setCaption('Power is offline. Start by inspecting the Wall Breaker Box.');
    setMoves(0);
    setEscaping(false);
  };

  useEffect(() => {
    return () => {
      if (escapeTimerRef.current) clearTimeout(escapeTimerRef.current);
    };
  }, []);

  const handleStart = () => {
    gameSfx.click();
    resetLab();
    setPhase('playing');
  };

  const addItem = (id) => {
    setInventory((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setSelectedItem(id);
  };

  const handleSelectOrCombine = (itemId) => {
    if (escaping) return;
    if (selectedItem && selectedItem !== itemId && ITEM_META[selectedItem]?.combineWith === itemId) {
      gameSfx.laserLock();
      setInventory((prev) => [
        ...prev.filter((id) => id !== 'blade' && id !== 'bow'),
        'master-key',
      ]);
      setSelectedItem('master-key');
      setCaption('Combined Key Blade + Key Bow into the Master Brass Key!');
      setMoves((m) => m + 1);
      return;
    }
    gameSfx.click();
    setSelectedItem((cur) => (cur === itemId ? null : itemId));
  };

  const handleInspect = (target) => {
    if (phase !== 'playing' || escaping) return;
    setMoves((m) => m + 1);

    if (target === 'breaker') {
      if (!powerOn) {
        gameSfx.snap();
        setPowerOn(true);
        setCaption('Main lab breaker restored! Desk magnetic latch & microscope lamp are now powered.');
      } else {
        setCaption('Power is steady at 240V across bench circuits.');
      }
      return;
    }

    if (target === 'toolrack') {
      if (!inventory.includes('blade') && !inventory.includes('master-key') && !cabinetOpen) {
        gameSfx.pickup();
        addItem('blade');
        setCaption('Collected brass Key Blade from the tool pegboard.');
      } else {
        setCaption('Calipers and precision screwdrivers—nothing else missing here.');
      }
      return;
    }

    if (target === 'drawer') {
      if (!powerOn) {
        gameSfx.error();
        setCaption('Magnetic safety latch jammed — restore wall breaker power first!');
        return;
      }
      if (!drawerOpen) {
        gameSfx.snap();
        setDrawerOpen(true);
        if (!inventory.includes('bow') && !inventory.includes('master-key')) {
          addItem('bow');
          setCaption('Drawer slid open! Found the brass Key Bow. Combine it with Key Blade in inventory!');
        }
      } else {
        setCaption('Drafting drawer is open and cleared.');
      }
      return;
    }

    if (target === 'cabinet') {
      if (!cabinetOpen) {
        if (selectedItem === 'master-key') {
          gameSfx.laserLock();
          setCabinetOpen(true);
          setInventory((prev) => prev.filter((id) => id !== 'master-key'));
          addItem('lens');
          setCaption('Unlocked the Glass Instrument Cabinet and collected the Prism Filter Lens!');
        } else {
          gameSfx.error();
          setCaption('Locked brass keyhole! Combine Key Blade + Key Bow in your inventory first.');
        }
      } else {
        setCaption('Glass cabinet already unlocked.');
      }
      return;
    }

    if (target === 'microscope') {
      if (!powerOn) {
        gameSfx.error();
        setCaption('Microscope illuminator needs wall breaker power first.');
        return;
      }
      if (!clueDecoded) {
        if (selectedItem === 'lens') {
          gameSfx.laserLock();
          setClueDecoded(true);
          setInventory((prev) => prev.filter((id) => id !== 'lens'));
          setSelectedItem(null);
          setCaption('Prism Lens filtered UV light! Cipher revealed on Whiteboard: SUN → HEX → WAVE');
        } else {
          gameSfx.click();
          setCaption('Bright stage lamp reveals faint ink — insert the Prism Lens from the cabinet.');
        }
      } else {
        setCaption('Cipher sequence clearly visible: SUN → HEX → WAVE.');
      }
      return;
    }

    if (target === 'safe') {
      if (safeOpen) {
        setCaption('Vault safe already opened.');
        return;
      }
      gameSfx.click();
      setShowLockUI(true);
      setCaption('Align the 3 mechanical dials to the decoded sequence.');
      return;
    }

    if (target === 'exitdoor') {
      if (selectedItem === 'core' || (inventory.includes('core') && safeOpen)) {
        gameSfx.victory();
        setEscaping(true);
        setInventory((prev) => prev.filter((id) => id !== 'core'));
        setSelectedItem(null);
        setCaption('Armored door unsealed! Daylight corridor unlocked — escaping now!');
        const earnedScore = Math.max(240, 560 - moves * 14);
        const saved = saveMissionBest('locked-lab', earnedScore);
        setPersonalBest(saved.best);
        escapeTimerRef.current = setTimeout(() => {
          setPhase('result');
        }, 1450);
      } else {
        gameSfx.error();
        setCaption('Armored Exit Door sealed — unlock the 3-dial Wall Safe to obtain the Exit Core.');
      }
    }
  };

  const cycleDial = (idx) => {
    gameSfx.rotate();
    const next = [...dials];
    const nextSym = SYMBOLS[(SYMBOLS.indexOf(next[idx]) + 1) % SYMBOLS.length];
    next[idx] = nextSym;
    setDials(next);

    if (next[0] === 'SUN' && next[1] === 'HEX' && next[2] === 'WAVE') {
      gameSfx.laserLock();
      setSafeOpen(true);
      setShowLockUI(false);
      addItem('core');
      setCaption('Safe opened! Collected the Exit Override Core — use it on the Armored Exit Door!');
    }
  };

  const handleHint = () => {
    gameSfx.click();
    if (!powerOn) setCaption('Hint: Click the Breaker Panel on the left wall first.');
    else if (!inventory.includes('blade') && !inventory.includes('master-key') && !cabinetOpen)
      setCaption('Hint: Grab the Key Blade from the Pegboard Tool Rack above the desk.');
    else if (!drawerOpen)
      setCaption('Hint: Now that power is ON, open the Drafting Desk Drawer to grab the Key Bow.');
    else if (inventory.includes('blade') && inventory.includes('bow'))
      setCaption('Hint: In your bottom inventory bar, click Key Blade then click Key Bow to forge the Master Brass Key.');
    else if (!cabinetOpen)
      setCaption('Hint: Select the Master Brass Key and click the locked Instrument Cabinet.');
    else if (!clueDecoded)
      setCaption('Hint: Select the Prism Lens and click the Microscope to decode the wall cipher.');
    else if (!safeOpen)
      setCaption('Hint: Click the Safe and dial SUN → HEX → WAVE.');
    else
      setCaption('Hint: Click the Armored Exit Door on the right with the Exit Core!');
  };

  const finalScore = Math.max(240, 560 - moves * 14);
  const skillPoints = 15 + Math.min(8, Math.round(finalScore / 120));
  const xpEarned = 85 + Math.round(finalScore / 11);
  const coinsEarned = 65 + Math.round(finalScore / 16);

  const hoverStroke = (id) => (hoveredId === id ? '#527D69' : '#24342F');
  const hoverWidth = (id) => (hoveredId === id ? 3.2 : 2);

  return (
    <GameShell
      title="Mystery Lab"
      levelLabel="Engineering Escape Room"
      objective={caption}
      tutorialType="inspect-room"
      accentColor="#8C4730"
      phase={phase}
      personalBest={personalBest}
      instructions="Inspect laboratory equipment, restore bench power, combine broken key parts in your inventory, decode the optical cipher, and escape through the sealed door."
      controlsText="Click glowing lab fixtures to inspect · Click two compatible inventory items to combine them"
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Power: {powerOn ? 'ON' : 'OFF'}</span>
          <span>Moves: {moves}</span>
        </div>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleHint} disabled={escaping}>
          Lab Hint
        </button>
      }
      inventoryBar={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#62736C' }}>INVENTORY:</span>
          {[0, 1, 2, 3].map((slot) => {
            const itemId = inventory[slot];
            const isSel = itemId && selectedItem === itemId;
            return (
              <button
                key={slot}
                type="button"
                disabled={!itemId}
                onClick={() => itemId && handleSelectOrCombine(itemId)}
                title={itemId ? ITEM_META[itemId].name : 'Empty slot'}
                style={{
                  minWidth: 42,
                  height: 36,
                  padding: itemId ? '0 8px' : 0,
                  borderRadius: 9,
                  backgroundColor: isSel ? '#E8F0EC' : itemId ? '#FFFFFF' : '#F5F4EF',
                  border: `1.8px solid ${isSel ? '#527D69' : 'rgba(36,52,47,0.16)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                {itemId && (
                  <>
                    <ItemThumbnail itemId={itemId} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#24342F' }}>
                      {ITEM_META[itemId].name}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      }
      resultSummary={{
        won: true,
        headline: 'Escaped the Engineering Wing!',
        detail: `Decoded all lab security mechanisms and combined tools cleanly in ${moves} interactions.`,
        score: finalScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Strategy',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          missionId: 'locked-lab',
          skillId: 'strategy',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won: true,
          achievementIds: ['first-mission', 'escape-engineer'],
        })
      }
    >
      <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: '#EFECE1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Full Illustrated 2D Engineering Lab Interior SVG */}
        <svg viewBox="0 0 1100 560" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="labWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F7F5EE" />
              <stop offset="100%" stopColor="#E7E3D4" />
            </linearGradient>
            <linearGradient id="woodBench" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E8B77C" />
              <stop offset="100%" stopColor="#CFA066" />
            </linearGradient>
            <radialGradient id="lampGlow" cx="50%" cy="20%" r="70%">
              <stop offset="0%" stopColor="rgba(255,240,185,0.65)" />
              <stop offset="100%" stopColor="rgba(255,240,185,0)" />
            </radialGradient>
          </defs>

          {/* Architectural Wall & Timber Floor */}
          <rect x="0" y="0" width="1100" height="430" fill="url(#labWall)" />
          <rect x="0" y="430" width="1100" height="130" fill="#DCD6C5" />
          <line x1="0" y1="430" x2="1100" y2="430" stroke="#24342F" strokeWidth="2.5" />

          {/* Sunlit Clerestory Window */}
          <rect x="260" y="28" width="240" height="86" rx="10" fill="#DCEEF8" stroke="#24342F" strokeWidth="2" />
          <line x1="380" y1="28" x2="380" y2="114" stroke="#24342F" strokeWidth="2" />
          <polygon points="275,114 485,114 550,430 220,430" fill="rgba(255,250,232,0.34)" />

          {/* Desk lamp glow when power restored */}
          {powerOn && <ellipse cx="445" cy="285" rx="190" ry="130" fill="url(#lampGlow)" />}

          {/* 1. WALL BREAKER PANEL */}
          <g
            onClick={() => handleInspect('breaker')}
            onMouseEnter={() => setHoveredId('breaker')}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="52" y="160" width="84" height="122" rx="10" fill="#DCE1DD" stroke={hoverStroke('breaker')} strokeWidth={hoverWidth('breaker')} />
            <rect x="66" y="176" width="56" height="44" rx="6" fill="#24342F" />
            <circle cx="94" cy="198" r="8" fill={powerOn ? '#B9D8B4' : '#D99A83'} />
            <rect x="82" y={powerOn ? 232 : 248} width="24" height="14" rx="4" fill={powerOn ? '#527D69' : '#8C4730'} stroke="#24342F" strokeWidth="1.5" />
            <text x="94" y="300" textAnchor="middle" fontSize="13" fontWeight="800" fill="#24342F">Breaker</text>
          </g>

          {/* 2. PEGBOARD TOOL RACK */}
          <g
            onClick={() => handleInspect('toolrack')}
            onMouseEnter={() => setHoveredId('toolrack')}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="172" y="145" width="142" height="112" rx="10" fill="#F2EFE4" stroke={hoverStroke('toolrack')} strokeWidth={hoverWidth('toolrack')} />
            <path d="M196 172 V230 M228 172 V222" stroke="#62736C" strokeWidth="5" strokeLinecap="round" />
            {!inventory.includes('blade') && !inventory.includes('master-key') && !cabinetOpen && (
              <g transform="translate(262,188)">
                <rect x="0" y="0" width="32" height="8" rx="3" fill="#E8B77C" stroke="#24342F" strokeWidth="1.6" />
                <path d="M20 8 V17 H26 V8" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
              </g>
            )}
            <text x="243" y="274" textAnchor="middle" fontSize="13" fontWeight="800" fill="#24342F">Tool Rack</text>
          </g>

          {/* MAIN WORKBENCH + DRAWER */}
          <rect x="158" y="302" width="410" height="24" rx="6" fill="url(#woodBench)" stroke="#24342F" strokeWidth="2.2" />
          <rect x="176" y="326" width="22" height="104" fill="#B5854E" stroke="#24342F" strokeWidth="2" />
          <rect x="526" y="326" width="22" height="104" fill="#B5854E" stroke="#24342F" strokeWidth="2" />

          {/* 3. MAGNETIC DESK DRAWER */}
          <g
            onClick={() => handleInspect('drawer')}
            onMouseEnter={() => setHoveredId('drawer')}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={drawerOpen ? 236 : 220}
              y={drawerOpen ? 344 : 334}
              width="148"
              height="48"
              rx="8"
              fill={drawerOpen ? '#FCF4E8' : '#D9AD76'}
              stroke={hoverStroke('drawer')}
              strokeWidth={hoverWidth('drawer')}
            />
            <circle cx={drawerOpen ? 310 : 294} cy={drawerOpen ? 368 : 358} r="6" fill="#24342F" />
            <circle cx="352" cy="346" r="4" fill={powerOn ? '#3C6A44' : '#8C4730'} />
            <text x="294" y="408" textAnchor="middle" fontSize="13" fontWeight="800" fill="#24342F">
              {drawerOpen ? 'Drawer Open' : 'Locked Drawer'}
            </text>
          </g>

          {/* 4. MICROSCOPE & UV STAGE */}
          <g
            onClick={() => handleInspect('microscope')}
            onMouseEnter={() => setHoveredId('microscope')}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="414" y="274" width="68" height="28" rx="6" fill="#FFFFFF" stroke={hoverStroke('microscope')} strokeWidth={hoverWidth('microscope')} />
            <path d="M448 274 V224 L472 198" stroke="#24342F" strokeWidth="8" strokeLinecap="round" fill="none" />
            <circle cx="448" cy="252" r="9" fill={clueDecoded ? '#B9B5E8' : powerOn ? '#E8B77C' : '#9AA6A0'} stroke="#24342F" strokeWidth="1.6" />
            <text x="448" y="346" textAnchor="middle" fontSize="13" fontWeight="800" fill="#24342F">Microscope</text>
          </g>

          {/* 5. LAB WHITEBOARD CIPHER */}
          <rect x="530" y="48" width="248" height="128" rx="10" fill="#FFFFFF" stroke="#24342F" strokeWidth="2.2" />
          <text x="654" y="76" textAnchor="middle" fontSize="13" fontWeight="800" fill="#62736C">OPTICAL SAFE CIPHER</text>
          {clueDecoded ? (
            <g transform="translate(566, 98)">
              <SymbolGlyph symbol="SUN" size={38} />
              <text x="48" y="25" fontSize="20" fontWeight="800" fill="#24342F">→</text>
              <g transform="translate(68, 0)"><SymbolGlyph symbol="HEX" size={38} /></g>
              <text x="116" y="25" fontSize="20" fontWeight="800" fill="#24342F">→</text>
              <g transform="translate(136, 0)"><SymbolGlyph symbol="WAVE" size={38} /></g>
            </g>
          ) : (
            <text x="654" y="122" textAnchor="middle" fontSize="13" fontWeight="700" fill="#98A49F">
              [ Apply Prism Lens to Microscope ]
            </text>
          )}

          {/* 6. GLASS INSTRUMENT CABINET */}
          <g
            onClick={() => handleInspect('cabinet')}
            onMouseEnter={() => setHoveredId('cabinet')}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="606" y="206" width="136" height="224" rx="10" fill="#FFFFFF" stroke={hoverStroke('cabinet')} strokeWidth={hoverWidth('cabinet')} />
            <rect x="618" y="220" width="112" height="145" rx="6" fill={cabinetOpen ? '#ECF6EA' : '#DCEEF8'} stroke="#24342F" strokeWidth="1.6" />
            {!cabinetOpen && (
              <circle cx="714" cy="294" r="7" fill="#E8B77C" stroke="#24342F" strokeWidth="1.5" />
            )}
            <text x="674" y="452" textAnchor="middle" fontSize="13" fontWeight="800" fill="#24342F">
              {cabinetOpen ? 'Cabinet Open' : 'Instrument Cabinet'}
            </text>
          </g>

          {/* 7. WALL CRYPTEX SAFE */}
          <g
            onClick={() => handleInspect('safe')}
            onMouseEnter={() => setHoveredId('safe')}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="780" y="222" width="112" height="114" rx="14" fill={safeOpen ? '#B9D8B4' : '#B9B5E8'} stroke={hoverStroke('safe')} strokeWidth={hoverWidth('safe')} />
            <circle cx="836" cy="276" r="28" fill="#FFFFFF" stroke="#24342F" strokeWidth="2.2" />
            <circle cx="836" cy="276" r="10" fill={safeOpen ? '#3C6A44' : '#5C569E'} />
            <text x="836" y="356" textAnchor="middle" fontSize="13" fontWeight="800" fill="#24342F">
              {safeOpen ? 'Safe Unlocked' : 'Symbol Safe'}
            </text>
          </g>

          {/* 8. ARMORED EXIT DOOR (ANIMATED OPENING ON ESCAPE) */}
          <g
            onClick={() => handleInspect('exitdoor')}
            onMouseEnter={() => setHoveredId('exitdoor')}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="928" y="138" width="136" height="292" rx="12" fill={escaping ? '#FFF6DA' : '#CBD4CF'} stroke={hoverStroke('exitdoor')} strokeWidth={hoverWidth('exitdoor')} />
            <rect
              x={escaping ? 934 : 940}
              y="150"
              width={escaping ? 36 : 112}
              height="278"
              rx="8"
              fill="#527D69"
              stroke="#24342F"
              strokeWidth="2"
              style={{ transition: 'all 0.9s ease' }}
            />
            {!escaping && <circle cx="960" cy="290" r="9" fill="#E8B77C" stroke="#24342F" strokeWidth="1.6" />}
            <text x="996" y="122" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#24342F">
              {escaping ? 'ESCAPING!' : 'Armored Exit'}
            </text>
          </g>
        </svg>

        {/* Mechanical 3-Dial Lock Popup */}
        {showLockUI && !safeOpen && (
          <div className="overlay-backdrop" style={{ position: 'absolute', zIndex: 10 }}>
            <div className="game-panel game-panel-narrow" style={{ maxWidth: 420 }}>
              <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
                <h3>Mechanical Safe Lock</h3>
                <p style={{ fontSize: '0.86rem', color: '#4D5E58', textAlign: 'center' }}>
                  Click each dial to match the optical lab sequence.
                </p>
                <div style={{ display: 'flex', gap: 12 }}>
                  {dials.map((sym, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => cycleDial(idx)}
                      style={{
                        width: 82,
                        height: 92,
                        borderRadius: 14,
                        backgroundColor: '#F5F4EF',
                        border: '2px solid #24342F',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <SymbolGlyph symbol={sym} size={34} />
                      <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#24342F' }}>{sym}</span>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowLockUI(false)}>
                  Close Lock
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
