import React, { useState } from 'react';
import { AVATAR_OPTIONS } from '../state/storage';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';

export function ProfileSetupModal({ onConfirm, onCancel }) {
  const [username, setUsername] = useState('');
  const [avatarId, setAvatarId] = useState(AVATAR_OPTIONS[0].id);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      username: username.trim() || 'Explorer',
      avatarId,
    });
  };

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Create Student Explorer Profile">
      <form className="game-panel" style={{ maxWidth: 780 }} onSubmit={handleSubmit}>
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#527D69', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              New Explorer Profile
            </div>
            <h2>Choose Your 3D Character</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} aria-label="Close">
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label
              htmlFor="cq-username"
              style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', marginBottom: 8 }}
            >
              Display Name
            </label>
            <input
              id="cq-username"
              type="text"
              maxLength={18}
              placeholder="e.g., Aarav, Maya, Kabir..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              style={{
                width: '100%',
                padding: '13px 16px',
                borderRadius: 14,
                border: '1.5px solid rgba(36, 52, 47, 0.2)',
                backgroundColor: '#F9F8F4',
                fontSize: '1rem',
                fontWeight: 600,
              }}
            />
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>
              Select One of 6 Stylized Student Avatars
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {AVATAR_OPTIONS.map((av) => {
                const selected = av.id === avatarId;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    style={{
                      padding: '14px 12px',
                      borderRadius: 18,
                      backgroundColor: selected ? '#E8F0EC' : '#F9F8F4',
                      border: `2px solid ${selected ? '#527D69' : 'rgba(36, 52, 47, 0.1)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 7,
                      textAlign: 'center',
                    }}
                  >
                    <AvatarPortrait avatarId={av.id} size={62} />
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#24342F' }}>{av.name}</div>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: av.accent }}>{av.role}</div>
                    <div style={{ fontSize: '0.72rem', color: '#5A6B65' }}>{av.motif}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="panel-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Back
          </button>
          <button type="submit" className="btn btn-primary">
            <span>Enter Campus</span>
            <Icon name="arrow-right" size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
