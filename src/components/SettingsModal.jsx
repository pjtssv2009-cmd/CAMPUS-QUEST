import React from 'react';
import { Icon } from './Icons';

export function SettingsModal({
  soundEnabled,
  ambientEnabled,
  graphicsQuality,
  onToggleSound,
  onToggleAmbient,
  onToggleGraphics,
  onToggleFullscreen,
  onResetProfile,
  onClose,
}) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#527D69', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Preferences & Performance
            </div>
            <h2>Game Settings</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
            <div>
              <div style={{ fontWeight: 800 }}>3D Graphics Quality</div>
              <div style={{ fontSize: '0.82rem', color: '#5A6B65' }}>High (Antialiased + 2K shadows) or Low (laptop battery)</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleGraphics}>
              {graphicsQuality === 'high' ? 'High' : 'Low'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
            <div>
              <div style={{ fontWeight: 800 }}>Sound Effects (Web Audio)</div>
              <div style={{ fontSize: '0.82rem', color: '#5A6B65' }}>Interaction chimes and feedback audio</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleSound}>
              {soundEnabled ? 'Enabled' : 'Muted'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
            <div>
              <div style={{ fontWeight: 800 }}>Ambient Daylight Soundscape</div>
              <div style={{ fontSize: '0.82rem', color: '#5A6B65' }}>Gentle background tones while exploring</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleAmbient}>
              {ambientEnabled ? 'On' : 'Off'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
            <div>
              <div style={{ fontWeight: 800 }}>Display Mode</div>
              <div style={{ fontSize: '0.82rem', color: '#5A6B65' }}>Toggle fullscreen viewport</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleFullscreen}>
              Fullscreen
            </button>
          </div>

          {onResetProfile && (
            <div style={{ marginTop: 6, paddingTop: 12, borderTop: '1px solid rgba(36,52,47,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.86rem', color: '#8C4730', fontWeight: 700 }}>Clear Saved Progress</span>
              <button type="button" className="btn btn-ghost btn-sm" style={{ color: '#8C4730', borderColor: '#D99A83' }} onClick={onResetProfile}>
                Reset Save
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
