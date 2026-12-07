import React from 'react';
import { Icon } from './Icons';

export function StoryIntroModal({ username, onBegin }) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="The Campus Crisis Briefing">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#8C4730', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
              Emergency Campus Briefing
            </div>
            <h2>The Innovation Festival Crisis</h2>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: '1rem', fontWeight: 600, color: '#24342F', lineHeight: 1.6 }}>
            Hours before the annual Innovation Festival opens, a sudden grid cascade locked down the Innovation and Engineering Labs, severed the west supply bridge, scattered exam filings, grounded the sensor drones, and blacked out campus power.
          </p>

          <div style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#F5F4EF', fontSize: '0.92rem', color: '#4D5E58' }}>
            <strong style={{ color: '#24342F' }}>Your Mission, {username}:</strong> Explore the 3D campus, complete each restoration mission to bring buildings back online in real time, and launch the Innovation Festival on the main stage.
          </div>
        </div>

        <div className="panel-footer" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onBegin}>
            <span>Step Onto Campus</span>
            <Icon name="arrow-right" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
