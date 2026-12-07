import React from 'react';
import { Icon } from './Icons';

export function HowToPlayModal({ onClose }) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="How to Play Campus Quest">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#3D6251', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Explorer Guide
            </div>
            <h2>How to Play Campus Quest</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
            <h4 style={{ marginBottom: 4 }}>1. Explore the Campus Map</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Click any building (or press keys <strong>1–6</strong>) to walk your student avatar along the stone paths and launch its interactive games. Click the <strong>Central Garden</strong> (or press <strong>F</strong>) to inspect Skill Fusion.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#F1F0FA' }}>
            <h4 style={{ marginBottom: 4 }}>2. Master 10 Distinct Games</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Play 9 pure skill-based arcade, puzzle, physics, and strategy games (Memory Matrix, Circuit Master, Campus Escape, Shape Architect, Deadline Dash, Tower Builder, Route Genius, Number Fusion, Money Master) plus Knowledge Battle—the sole 1v1 quiz duel.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#EDF5FC' }}>
            <h4 style={{ marginBottom: 4 }}>3. Unlock Skill Fusion Abilities</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Earning Memory, Logic, Strategy, Creativity, and Reflexes unlocks real functional advantages—Sequence Replays, Circuit Hints, Puzzle Undos, Shape Placement Hints, and Slow-Motion Focus.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#ECF6EA' }}>
            <h4 style={{ marginBottom: 4 }}>4. Conquer Championship Arena (Key 7)</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Complete the 6 Core Games (Memory Matrix, Circuit Master, Deadline Dash, Tower Builder, Number Fusion, Knowledge Battle) to unlock the 3-stage Championship Gauntlet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
