import React from 'react';
import { Icon } from './Icons';

/**
 * Animated 5-second visual interaction demo for each mini-game's intro screen
 */
function TutorialVisual({ tutorialType = 'click-rotate' }) {
  return (
    <div
      style={{
        height: 112,
        borderRadius: 14,
        backgroundColor: '#F5F4EF',
        border: '1px solid rgba(36, 52, 47, 0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: '0 20px',
      }}
    >
      {tutorialType === 'click-rotate' && (
        <svg width="260" height="80" viewBox="0 0 260 80" aria-hidden="true">
          <circle cx="34" cy="40" r="12" fill="#527D69" />
          <line x1="46" y1="40" x2="130" y2="40" stroke="#D96B4E" strokeWidth="4" strokeDasharray="6 4" />
          <g transform="translate(130, 40)">
            <rect x="-4" y="-20" width="8" height="40" rx="3" fill="#2E648F" transform="rotate(45)">
              <animateTransform attributeName="transform" type="rotate" values="45; -45; 45" dur="2.2s" repeatCount="indefinite" />
            </rect>
          </g>
          <line x1="130" y1="40" x2="130" y2="12" stroke="#D96B4E" strokeWidth="4" strokeDasharray="5 4" />
          <polygon points="130,4 139,14 130,24 121,14" fill="#527D69" />
          <text x="165" y="44" fontSize="12" fontWeight="800" fill="#24342F">Click mirror → 90° bounce</text>
        </svg>
      )}

      {tutorialType === 'inspect-room' && (
        <svg width="260" height="80" viewBox="0 0 260 80" aria-hidden="true">
          <rect x="24" y="24" width="44" height="34" rx="6" fill="#E8B77C" stroke="#24342F" strokeWidth="2" />
          <circle cx="46" cy="41" r="6" fill="#FFFFFF" />
          <path d="M84 40 H126" stroke="#527D69" strokeWidth="3" strokeDasharray="4 4" />
          <rect x="134" y="20" width="38" height="42" rx="6" fill="#B9D8B4" stroke="#24342F" strokeWidth="2" />
          <text x="184" y="44" fontSize="12" fontWeight="800" fill="#24342F">Click → Collect → Unlock</text>
        </svg>
      )}

      {tutorialType === 'bridge-build' && (
        <svg width="280" height="80" viewBox="0 0 280 80" aria-hidden="true">
          <rect x="14" y="46" width="54" height="24" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.6" />
          <rect x="212" y="46" width="54" height="24" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.6" />
          <rect x="68" y="44" width="144" height="8" rx="3" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <rect x="134" y="52" width="12" height="20" fill="#527D69" />
          <rect x="26" y="30" width="24" height="14" rx="3" fill="#527D69">
            <animate attributeName="x" values="26; 226; 26" dur="2.8s" repeatCount="indefinite" />
          </rect>
        </svg>
      )}

      {tutorialType === 'platformer' && (
        <svg width="280" height="80" viewBox="0 0 280 80" aria-hidden="true">
          <line x1="12" y1="64" x2="268" y2="64" stroke="#527D69" strokeWidth="4" />
          <rect x="125" y="44" width="22" height="20" rx="3" fill="#D99A83" stroke="#24342F" strokeWidth="1.6" />
          <circle cx="52" cy="52" r="10" fill="#527D69">
            <animate attributeName="cx" values="40; 136; 235" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="cy" values="52; 16; 52" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <rect x="195" y="28" width="14" height="18" rx="2" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
        </svg>
      )}

      {tutorialType === 'drone-flight' && (
        <svg width="260" height="80" viewBox="0 0 260 80" aria-hidden="true">
          <circle cx="135" cy="40" r="18" fill="none" stroke="#E9B949" strokeWidth="4" />
          <rect x="38" y="34" width="22" height="12" rx="4" fill="#2E648F">
            <animate attributeName="x" values="32; 195; 32" dur="2.8s" repeatCount="indefinite" />
          </rect>
          <text x="166" y="44" fontSize="12" fontWeight="800" fill="#24342F">Fly Rings → Deliver</text>
        </svg>
      )}

      {tutorialType === 'power-grid' && (
        <svg width="260" height="80" viewBox="0 0 260 80" aria-hidden="true">
          <circle cx="44" cy="40" r="16" fill="#527D69" />
          <line x1="60" y1="40" x2="152" y2="40" stroke="#E8B77C" strokeWidth="5" />
          <circle cx="80" cy="40" r="5" fill="#E9B949">
            <animate attributeName="cx" values="60; 150" dur="1.4s" repeatCount="indefinite" />
          </circle>
          <rect x="152" y="24" width="32" height="32" rx="6" fill="#B9D8B4" stroke="#24342F" strokeWidth="2" />
          <text x="195" y="44" fontSize="12" fontWeight="800" fill="#24342F">Power ON</text>
        </svg>
      )}

      {tutorialType === 'showdown' && (
        <svg width="260" height="80" viewBox="0 0 260 80" aria-hidden="true">
          <rect x="44" y="32" width="34" height="34" rx="6" fill="#B9D8B4" stroke="#24342F" strokeWidth="2" />
          <rect x="182" y="32" width="34" height="34" rx="6" fill="#A8CBE8" stroke="#24342F" strokeWidth="2" />
          <text x="130" y="52" textAnchor="middle" fontSize="14" fontWeight="800" fill="#527D69">1v1 DUEL</text>
        </svg>
      )}
    </div>
  );
}

/**
 * Standardized Full-Viewport 2.5D Game Interface (85-90% playable canvas, consistent 3-zone top bar + bottom bar)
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
          height: 60,
          padding: '0 18px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid rgba(36, 52, 47, 0.12)',
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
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
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#24342F' }}>{title}</div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: accentColor }}>{levelLabel}</div>
          </div>
        </div>

        {/* TOP CENTER */}
        <div
          style={{
            padding: '6px 16px',
            borderRadius: 8,
            backgroundColor: '#F5F4EF',
            border: '1px solid rgba(36, 52, 47, 0.1)',
            fontSize: '0.88rem',
            fontWeight: 700,
            color: '#24342F',
            textAlign: 'center',
          }}
        >
          {objective}
        </div>

        {/* TOP RIGHT */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
          {phase === 'playing' && headerStats}
          {phase === 'playing' && undoAction}
          {phase === 'playing' && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRestart}>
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

      {/* CENTER PLAYABLE AREA (~85% viewport height) */}
      <main style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {phase === 'intro' && (
          <div className="game-panel game-panel-narrow" style={{ maxWidth: 560 }}>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Quick Tutorial
                </div>
                <h2 style={{ fontSize: '1.5rem', marginTop: 2 }}>{title}</h2>
              </div>

              <TutorialVisual tutorialType={tutorialType} />

              <p style={{ fontSize: '0.98rem', fontWeight: 600, color: '#24342F' }}>{instructions}</p>

              {controlsText && (
                <div style={{ padding: '10px 14px', borderRadius: 10, backgroundColor: '#F5F4EF', fontSize: '0.88rem', color: '#4D5E58' }}>
                  <strong style={{ color: '#24342F' }}>Controls:</strong> {controlsText}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <button type="button" className="btn btn-secondary" onClick={onExit}>
                  Back to Campus
                </button>
                <button type="button" className="btn btn-primary" onClick={onStart}>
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
              <p style={{ color: '#64736C' }}>Timers and animations are safely paused.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button type="button" className="btn btn-primary" onClick={onResume}>Resume</button>
                <button type="button" className="btn btn-secondary" onClick={onRestart}>Restart Level</button>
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
                  border: `1.5px solid ${resultSummary.won ? '#36845B' : '#D99A83'}`,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: resultSummary.won ? '#36845B' : '#8C4730' }}>
                  {resultSummary.won ? 'Mission Restored' : 'Mission Incomplete'}
                </div>
                <h2 style={{ marginTop: 4 }}>{resultSummary.headline}</h2>
                <p style={{ fontSize: '0.94rem', color: '#4D5E58', marginTop: 6 }}>{resultSummary.detail}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 12, backgroundColor: '#F5F4EF', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{resultSummary.score}</div>
                  <div style={{ fontSize: '0.76rem', color: '#64736C' }}>Score</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, backgroundColor: '#E8F0EC', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#36845B' }}>+{resultSummary.xp} XP</div>
                  <div style={{ fontSize: '0.76rem', color: '#64736C' }}>+{resultSummary.skillPoints} {resultSummary.skillName}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#8D5B20' }}>+{resultSummary.coins}</div>
                  <div style={{ fontSize: '0.76rem', color: '#64736C' }}>Coins</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <button type="button" className="btn btn-secondary" onClick={onRestart}>Play Again</button>
                <button type="button" className="btn btn-primary" onClick={onCollectAndExit}>
                  <span>Return to Campus</span>
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM BAR: Controls + Optional Hint + Optional Inventory */}
      {phase === 'playing' && (
        <footer
          style={{
            minHeight: 52,
            padding: '8px 20px',
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid rgba(36, 52, 47, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#4D5E58' }}>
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
