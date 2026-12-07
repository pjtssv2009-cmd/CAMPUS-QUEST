import React, { useRef } from 'react';
import { Icon } from './Icons';

/**
 * Animated 5-second visual interaction demo for each mini-game's intro screen
 */
function TutorialVisual({ tutorialType = 'click-rotate' }) {
  return (
    <div
      style={{
        height: 124,
        borderRadius: 16,
        backgroundColor: '#F5F4EF',
        border: '1.5px solid rgba(36, 52, 47, 0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: '0 20px',
      }}
    >
      {tutorialType === 'click-rotate' && (
        <svg width="360" height="94" viewBox="0 0 360 94" aria-hidden="true">
          <defs>
            <linearGradient id="tutBeam" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E8B77C" />
              <stop offset="100%" stopColor="#D99A83" />
            </linearGradient>
          </defs>
          <rect x="16" y="34" width="32" height="26" rx="7" fill="#527D69" stroke="#24342F" strokeWidth="1.8" />
          <circle cx="48" cy="47" r="5" fill="#E8B77C" />
          <line x1="53" y1="47" x2="165" y2="47" stroke="url(#tutBeam)" strokeWidth="5" strokeDasharray="8 5">
            <animate attributeName="stroke-dashoffset" values="26;0" dur="1.1s" repeatCount="indefinite" />
          </line>
          <g transform="translate(165, 47)">
            <circle cx="0" cy="0" r="18" fill="#EDF5FC" stroke="#2E648F" strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x="-4" y="-20" width="8" height="40" rx="3.5" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.6" transform="rotate(45)">
              <animateTransform attributeName="transform" type="rotate" values="45; -45; 45" dur="2.6s" repeatCount="indefinite" />
            </rect>
          </g>
          <line x1="165" y1="47" x2="165" y2="16" stroke="#D99A83" strokeWidth="4.5" strokeDasharray="6 4">
            <animate attributeName="opacity" values="0.9;0.25;0.9" dur="2.6s" repeatCount="indefinite" />
          </line>
          <polygon points="165,4 176,16 165,28 154,16" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.6" />
          <text x="202" y="45" fontSize="12" fontWeight="800" fill="#24342F">Click mirror → Rotate 45°</text>
          <text x="202" y="62" fontSize="11" fontWeight="600" fill="#4D5E58">Split & route colors to locks</text>
        </svg>
      )}

      {tutorialType === 'inspect-room' && (
        <svg width="360" height="94" viewBox="0 0 360 94" aria-hidden="true">
          <rect x="20" y="24" width="54" height="46" rx="9" fill="#E8B77C" stroke="#24342F" strokeWidth="1.8" />
          <rect x="28" y="32" width="38" height="14" rx="3" fill="#FCF4E8" stroke="#24342F" strokeWidth="1.2" />
          <circle cx="47" cy="56" r="5" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.3" />
          <path d="M84 47 H132" stroke="#527D69" strokeWidth="3" strokeDasharray="5 4" />
          <circle cx="152" cy="47" r="18" fill="#B9B5E8" stroke="#24342F" strokeWidth="1.6">
            <animate attributeName="r" values="16;20;16" dur="2s" repeatCount="indefinite" />
          </circle>
          <path d="M144 47 L150 53 L161 40" stroke="#FFFFFF" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <text x="184" y="42" fontSize="12" fontWeight="800" fill="#24342F">Inspect → Combine → Unlock</text>
          <text x="184" y="59" fontSize="11" fontWeight="600" fill="#4D5E58">Decode lab symbols to escape</text>
        </svg>
      )}

      {tutorialType === 'bridge-build' && (
        <svg width="360" height="94" viewBox="0 0 360 94" aria-hidden="true">
          <path d="M8 70 Q95 62 180 70 T352 70 V86 H8 Z" fill="#A8CBE8" />
          <rect x="8" y="48" width="66" height="38" rx="4" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.6" />
          <rect x="286" y="48" width="66" height="38" rx="4" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.6" />
          <line x1="74" y1="50" x2="286" y2="50" stroke="#527D69" strokeWidth="7" strokeLinecap="round" />
          <path d="M74 50 L145 72 L215 50 M145 72 L286 50" stroke="#E8B77C" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g>
            <rect x="24" y="30" width="32" height="16" rx="4" fill="#527D69" stroke="#24342F" strokeWidth="1.5" />
            <circle cx="31" cy="47" r="4" fill="#24342F" />
            <circle cx="49" cy="47" r="4" fill="#24342F" />
            <animateTransform attributeName="transform" type="translate" values="0,0; 245,0; 0,0" dur="3.4s" repeatCount="indefinite" />
          </g>
        </svg>
      )}

      {tutorialType === 'platformer' && (
        <svg width="360" height="94" viewBox="0 0 360 94" aria-hidden="true">
          <rect x="12" y="68" width="336" height="16" rx="4" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.4" />
          <rect x="126" y="46" width="26" height="22" rx="4" fill="#D99A83" stroke="#24342F" strokeWidth="1.5" />
          <g>
            <circle cx="46" cy="54" r="11" fill="#527D69" stroke="#24342F" strokeWidth="1.6" />
            <circle cx="46" cy="39" r="7" fill="#F0C7A8" stroke="#24342F" strokeWidth="1.5" />
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 92,-34; 185,0; 245,0"
              keyTimes="0;0.38;0.75;1"
              dur="2.6s"
              repeatCount="indefinite"
            />
          </g>
          <rect x="218" y="34" width="16" height="22" rx="3" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <rect x="292" y="24" width="44" height="44" rx="5" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.5" />
          <text x="314" y="50" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#24342F">CLASS</text>
        </svg>
      )}

      {tutorialType === 'drone-flight' && (
        <svg width="360" height="94" viewBox="0 0 360 94" aria-hidden="true">
          <rect x="140" y="10" width="22" height="32" rx="4" fill="#D99A83" stroke="#24342F" strokeWidth="1.4" />
          <rect x="140" y="62" width="22" height="24" rx="4" fill="#D99A83" stroke="#24342F" strokeWidth="1.4" />
          <rect x="214" y="34" width="22" height="22" rx="4" fill="#E8B77C" stroke="#24342F" strokeWidth="1.6" />
          <circle cx="298" cy="46" r="16" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.6" />
          <text x="298" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#24342F">PAD</text>
          <g>
            <rect x="28" y="42" width="28" height="12" rx="5" fill="#2E648F" stroke="#24342F" strokeWidth="1.5" />
            <line x1="22" y1="40" x2="36" y2="40" stroke="#527D69" strokeWidth="3" />
            <line x1="48" y1="40" x2="62" y2="40" stroke="#527D69" strokeWidth="3" />
            <animateTransform attributeName="transform" type="translate" values="0,0; 110,4; 186,-4; 260,0" dur="3.2s" repeatCount="indefinite" />
          </g>
        </svg>
      )}

      {tutorialType === 'power-grid' && (
        <svg width="360" height="94" viewBox="0 0 360 94" aria-hidden="true">
          <rect x="22" y="24" width="44" height="44" rx="10" fill="#527D69" stroke="#24342F" strokeWidth="1.8" />
          <path d="M46 34 L38 48 H46 L42 60 L54 44 H46 Z" fill="#E8B77C" />
          <line x1="66" y1="46" x2="178" y2="46" stroke="#E8B77C" strokeWidth="5" strokeLinecap="round" />
          <circle cx="76" cy="46" r="5" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2">
            <animate attributeName="cx" values="70;174" dur="1.3s" repeatCount="indefinite" />
          </circle>
          <rect x="178" y="24" width="42" height="44" rx="8" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.8" />
          <text x="234" y="42" fontSize="12" fontWeight="800" fill="#24342F">Route Power + Batteries</text>
          <text x="234" y="59" fontSize="11" fontWeight="600" fill="#4D5E58">Light every hall without overload</text>
        </svg>
      )}

      {tutorialType === 'showdown' && (
        <svg width="360" height="94" viewBox="0 0 360 94" aria-hidden="true">
          <rect x="34" y="34" width="46" height="44" rx="8" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.8" />
          <text x="57" y="60" textAnchor="middle" fontSize="11" fontWeight="800" fill="#24342F">YOU</text>
          <rect x="280" y="34" width="46" height="44" rx="8" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.8" />
          <text x="303" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="#24342F">SIM</text>
          <text x="180" y="44" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#527D69">1v1 STAGE DUEL</text>
          <text x="180" y="63" textAnchor="middle" fontSize="11" fontWeight="600" fill="#4D5E58">Use 50/50, +10s & Skip lifelines once</text>
        </svg>
      )}
    </div>
  );
}

/**
 * Standardized Full-Viewport 2D Game Interface (85-90% playable canvas, consistent 3-zone top bar + bottom bar)
 */
export function GameShell({
  title,
  levelLabel = 'Level 1',
  objective,
  tutorialType = 'click-rotate',
  accentColor = '#527D69',
  phase, // 'intro' | 'playing' | 'paused' | 'result'
  instructions,
  controlsText,
  headerStats,
  personalBest = 0,
  undoAction,
  hintAction,
  inventoryBar,
  resultSummary,
  onStart,
  onPause,
  onResume,
  onRestart,
  onExit,
  onCollectAndExit,
  children,
}) {
  const claimedRef = useRef(false);

  const handleSafeCollect = () => {
    if (claimedRef.current) return;
    claimedRef.current = true;
    onCollectAndExit?.();
  };

  const handleSafeRestart = () => {
    claimedRef.current = false;
    onRestart?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        backgroundColor: '#F5F4EF',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* TOP BAR: Left (Back, Name, Level) | Center (Primary Objective) | Right (Stats, Undo, Restart, Pause) */}
      <header
        style={{
          height: 58,
          padding: '0 16px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid rgba(36, 52, 47, 0.12)',
          display: 'grid',
          gridTemplateColumns: 'minmax(220px, 1fr) auto minmax(220px, 1fr)',
          alignItems: 'center',
          gap: 12,
          flexShrink: 0,
        }}
      >
        {/* TOP LEFT */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExit}>
            Back to Campus
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#24342F', whiteSpace: 'nowrap' }}>{title}</div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: accentColor, display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>{levelLabel}</span>
              {personalBest > 0 && (
                <span style={{ color: '#62736C' }}>· Best {personalBest}</span>
              )}
            </div>
          </div>
        </div>

        {/* TOP CENTER */}
        <div
          style={{
            padding: '6px 16px',
            borderRadius: 10,
            backgroundColor: '#F5F4EF',
            border: '1px solid rgba(36, 52, 47, 0.1)',
            fontSize: '0.86rem',
            fontWeight: 700,
            color: '#24342F',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '42vw',
          }}
        >
          {objective}
        </div>

        {/* TOP RIGHT */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
          {phase === 'playing' && headerStats}
          {phase === 'playing' && undoAction}
          {phase === 'playing' && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleSafeRestart}>
              Restart
            </button>
          )}
          {phase === 'playing' && onPause && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onPause} aria-label="Pause game">
              <Icon name="pause" size={15} />
              <span>Pause</span>
            </button>
          )}
        </div>
      </header>

      {/* CENTER PLAYABLE AREA (~85-90% viewport height) */}
      <main style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {phase === 'intro' && (
          <div className="game-panel game-panel-narrow" style={{ maxWidth: 580 }}>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    Briefing · {levelLabel}
                  </div>
                  <h2 style={{ fontSize: '1.52rem', marginTop: 2 }}>{title}</h2>
                </div>
                {personalBest > 0 && (
                  <span style={{ padding: '5px 10px', borderRadius: 8, backgroundColor: '#FCF4E8', color: '#8D5B20', fontSize: '0.78rem', fontWeight: 800 }}>
                    Best: {personalBest}
                  </span>
                )}
              </div>

              <TutorialVisual tutorialType={tutorialType} />

              <p style={{ fontSize: '0.96rem', fontWeight: 600, color: '#24342F' }}>{instructions}</p>

              {controlsText && (
                <div style={{ padding: '10px 14px', borderRadius: 10, backgroundColor: '#F5F4EF', fontSize: '0.86rem', color: '#4D5E58' }}>
                  <strong style={{ color: '#24342F' }}>Controls:</strong> {controlsText}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <button type="button" className="btn btn-secondary" onClick={onExit}>
                  Back to Campus
                </button>
                <button type="button" className="btn btn-primary" onClick={() => { claimedRef.current = false; onStart?.(); }}>
                  <span>Start Game</span>
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'playing' && (
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            {children}
          </div>
        )}

        {phase === 'paused' && (
          <div className="game-panel game-panel-narrow" style={{ maxWidth: 440, textAlign: 'center' }}>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2>Game Paused</h2>
              <p style={{ color: '#62736C' }}>Timers and animations are safely paused.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button type="button" className="btn btn-primary" onClick={onResume}>Resume</button>
                <button type="button" className="btn btn-secondary" onClick={handleSafeRestart}>Restart Level</button>
                <button type="button" className="btn btn-ghost" onClick={onExit}>Back to Campus</button>
              </div>
            </div>
          </div>
        )}

        {phase === 'result' && resultSummary && (
          <div className="game-panel game-panel-narrow" style={{ maxWidth: 560 }}>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  padding: 18,
                  borderRadius: 14,
                  backgroundColor: resultSummary.won ? '#ECF6EA' : '#FBF0EC',
                  border: `1.5px solid ${resultSummary.won ? '#3C6A44' : '#D99A83'}`,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: resultSummary.won ? '#3C6A44' : '#8C4730' }}>
                  {resultSummary.won ? 'Mission Restored' : 'Mission Incomplete'}
                </div>
                <h2 style={{ marginTop: 4 }}>{resultSummary.headline}</h2>
                <p style={{ fontSize: '0.94rem', color: '#4D5E58', marginTop: 6 }}>{resultSummary.detail}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 12, backgroundColor: '#F5F4EF', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{resultSummary.score}</div>
                  <div style={{ fontSize: '0.76rem', color: '#62736C' }}>Score</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, backgroundColor: '#E8F0EC', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#3C6A44' }}>+{resultSummary.xp} XP</div>
                  <div style={{ fontSize: '0.76rem', color: '#62736C' }}>+{resultSummary.skillPoints} {resultSummary.skillName}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#8D5B20' }}>+{resultSummary.coins}</div>
                  <div style={{ fontSize: '0.76rem', color: '#62736C' }}>Coins</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <button type="button" className="btn btn-secondary" onClick={handleSafeRestart}>Play Again</button>
                <button type="button" className="btn btn-primary" onClick={handleSafeCollect}>
                  <span>Return to Campus</span>
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM BAR: Controls + Optional Inventory + Optional Hint */}
      {phase === 'playing' && (
        <footer
          style={{
            minHeight: 50,
            padding: '7px 18px',
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid rgba(36, 52, 47, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: '0.83rem', fontWeight: 600, color: '#4D5E58' }}>
            {controlsText}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {inventoryBar}
            {hintAction}
          </div>
        </footer>
      )}
    </div>
  );
}
