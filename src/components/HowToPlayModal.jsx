import React from 'react';
import { Icon } from './Icons';

export function HowToPlayModal({ onClose }) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="How to Play Campus Quest">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#E8F0EC', color: '#3D6251', marginBottom: 6 }}>
              <Icon name="compass" size={14} />
              <span>Explorer Guide</span>
            </div>
            <h2>How to Play Campus Quest</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
            <h4 style={{ marginBottom: 4 }}>1. Explore the Isometric Campus</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Click any of the five pastel pavilions (or press keys <strong>1–5</strong>) to guide your student along the garden paths and launch each zone’s mini-game.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#F1F0FA' }}>
            <h4 style={{ marginBottom: 4 }}>2. Master Skill Fusion</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Skills you develop in one building directly unlock functional bonuses elsewhere—such as extra quiz time, hints, interview retries, expense reductions, and energy recovery.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#EDF5FC' }}>
            <h4 style={{ marginBottom: 4 }}>3. Preview Choices with Future Echo</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Inside Campus Survival, spend one of your 3 Future Echo charges to preview deterministic effects on Time, Energy, XP, and Opportunities before committing.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#ECF6EA' }}>
            <h4 style={{ marginBottom: 4 }}>4. Unlock the Ultimate Capstone Spire</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Complete all five zones to unlock the central Capstone Spire (Key <strong>6</strong>), where your Skill Fusion profile shapes your final ending.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
