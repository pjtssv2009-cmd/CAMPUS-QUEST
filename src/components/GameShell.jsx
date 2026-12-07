// Reusable Game Shell providing Start / Instructions / Pause / Restart / Exit / Completion

import React from 'react';
import { Icon } from './Icons';

export function GameShell({
  title,
  subtitle,
  accentColor = '#527D69',
  softColor = '#E8F0EC',
  phase, // 'intro' | 'playing' | 'paused' | 'result'
  instructions,
  controlsText,
  headerStats,
  headerActions,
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
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="game-panel" style={{ maxWidth: 960 }}>
        {/* Header */}
        <div className="panel-header">
          <div>
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 800,
                color: accentColor,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                marginBottom: 3,
              }}
            >
              {subtitle}
            </div>
            <h2>{title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {phase === 'playing' && headerStats}
            {phase === 'playing' && headerActions}
            {phase === 'playing' && onPause && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={onPause} aria-label="Pause game">
                <Icon name="pause" size={15} />
                <span>Pause</span>
              </button>
            )}
            {phase === 'playing' && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={onRestart} aria-label="Restart game">
                <span>Restart</span>
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-sm" onClick={onExit} aria-label="Exit to Campus">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="panel-body" style={{ position: 'relative' }}>
          {phase === 'intro' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 640, margin: '12px auto' }}>
              <div style={{ padding: 20, borderRadius: 18, backgroundColor: softColor, border: `1.5px solid ${accentColor}` }}>
                <h3 style={{ marginBottom: 8, color: '#24342F' }}>Objective & Rules</h3>
                <p style={{ fontSize: '0.98rem', color: '#24342F' }}>{instructions}</p>
              </div>
              {controlsText && (
                <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#F5F4EF', fontSize: '0.9rem', color: '#4D5E58' }}>
                  <strong style={{ color: '#24342F' }}>Controls:</strong> {controlsText}
                </div>
              )}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 6 }}>
                <button type="button" className="btn btn-secondary" onClick={onExit}>
                  Exit to Campus
                </button>
                <button type="button" className="btn btn-primary" onClick={onStart}>
                  <span>Start Game</span>
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            </div>
          )}

          {phase === 'playing' && children}

          {phase === 'paused' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '40px 20px' }}>
              <h2>Game Paused</h2>
              <p style={{ color: '#4D5E58' }}>Timers and simulation loops are safely paused.</p>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" className="btn btn-primary" onClick={onResume}>
                  Resume Game
                </button>
                <button type="button" className="btn btn-secondary" onClick={onRestart}>
                  Restart
                </button>
                <button type="button" className="btn btn-ghost" onClick={onExit}>
                  Exit to Campus
                </button>
              </div>
            </div>
          )}

          {phase === 'result' && resultSummary && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 600, margin: '8px auto' }}>
              <div
                style={{
                  padding: 20,
                  borderRadius: 18,
                  backgroundColor: resultSummary.won ? '#ECF6EA' : '#FBF0EC',
                  border: `1.5px solid ${resultSummary.won ? '#527D69' : '#D99A83'}`,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', color: resultSummary.won ? '#3C6A44' : '#8C4730' }}>
                  {resultSummary.won ? 'Challenge Complete' : 'Round Ended'}
                </div>
                <h2 style={{ marginTop: 4 }}>{resultSummary.headline}</h2>
                <p style={{ fontSize: '0.95rem', color: '#4D5E58', marginTop: 6 }}>{resultSummary.detail}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#F5F4EF', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#24342F' }}>{resultSummary.score}</div>
                  <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>Final Score</div>
                </div>
                <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#E8F0EC', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#3D6251' }}>+{resultSummary.xp} XP</div>
                  <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>+{resultSummary.skillPoints} {resultSummary.skillName}</div>
                </div>
                <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#8D5B20' }}>+{resultSummary.coins}</div>
                  <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>Coins Earned</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                <button type="button" className="btn btn-secondary" onClick={onRestart}>
                  Play Again
                </button>
                <button type="button" className="btn btn-primary" onClick={onCollectAndExit}>
                  <span>Save & Return to Campus</span>
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
