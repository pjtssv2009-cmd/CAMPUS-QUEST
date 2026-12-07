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
            <h4 style={{ marginBottom: 4 }}>1. Explore the 3D Campus</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Move using <strong>WASD</strong> or <strong>Arrow Keys</strong>, or click any 3D building to auto-walk to its entrance. Press <strong>E</strong> (or keys <strong>1–7</strong>) to enter a mission.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#F1F0FA' }}>
            <h4 style={{ marginBottom: 4 }}>2. Restore 7 Living Campus Missions</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Solve 3D optical lasers, escape a locked engineering lab, build a canal bridge, sprint the exam promenade, pilot a cargo drone, rebalance campus power, and win the Auditorium Knowledge Showdown.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#EDF5FC' }}>
            <h4 style={{ marginBottom: 4 }}>3. Watch the Campus Transform</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Each completed mission visibly restores the 3D campus—unlocking buildings, rebuilding the canal bridge, docking the supply drone, and turning on campus streetlights.
            </p>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#ECF6EA' }}>
            <h4 style={{ marginBottom: 4 }}>4. Launch the Innovation Festival</h4>
            <p style={{ fontSize: '0.9rem', color: '#4D5E58' }}>
              Once all seven missions are restored, head to the Festival Stage (Key <strong>8</strong>) to trigger the grand 3D Festival Celebration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
