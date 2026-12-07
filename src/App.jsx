import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALL_MISSION_IDS,
  CAMPUS_LOCATIONS,
  FESTIVAL_STAGE_LOCATION,
} from './data/campusWorld';
import { getSkillFusionBonuses, getSkillLevel, getXpLevel } from './data/skills';
import { ACHIEVEMENTS } from './data/achievements';
import {
  clearProfile,
  createFreshProfile,
  loadLeaderboard,
  loadProfile,
  recordLeaderboardRun,
  saveProfile,
} from './state/storage';
import { soundEngine } from './audio/soundEngine';
import { MainMenu } from './components/MainMenu';
import { ProfileSetupModal } from './components/ProfileSetupModal';
import { StoryIntroModal } from './components/StoryIntroModal';
import { Campus3DWorld } from './components/Campus3DWorld';
import { Hud } from './components/Hud';
import { SkillFusionModal } from './components/SkillFusionModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { FestivalVictoryModal } from './components/FestivalVictoryModal';
import { LaserProtocol3D } from './components/missions/LaserProtocol3D';
import { LockedLab3D } from './components/missions/LockedLab3D';
import { BridgeEngineer3D } from './components/missions/BridgeEngineer3D';
import { DeadlineRush3D } from './components/missions/DeadlineRush3D';
import { DroneCommander3D } from './components/missions/DroneCommander3D';
import { PowerCrisis3D } from './components/missions/PowerCrisis3D';
import { KnowledgeShowdown3D } from './components/missions/KnowledgeShowdown3D';
import { Icon } from './components/Icons';

export default function App() {
  const [profile, setProfile] = useState(() => loadProfile());
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard());
  const [screen, setScreen] = useState('menu'); // 'menu' | 'campus'
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [showStoryIntro, setShowStoryIntro] = useState(false);
  const [activeMissionId, setActiveMissionId] = useState(null);
  const [festivalCinematic, setFestivalCinematic] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState(null); // 'fusion' | 'leaderboard' | 'howto' | 'pause' | 'settings'
  const [toasts, setToasts] = useState([]);

  const [overviewMode, setOverviewMode] = useState(false);
  const [showGuidance, setShowGuidance] = useState(true);
  const [playerTelemetry, setPlayerTelemetry] = useState({ x: 0, z: 24, yaw: Math.PI });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    const p = loadProfile();
    return p ? p.soundEnabled !== false : true;
  });
  const [ambientEnabled, setAmbientEnabled] = useState(() => {
    const p = loadProfile();
    return p ? p.ambientEnabled !== false : true;
  });
  const [graphicsQuality, setGraphicsQuality] = useState(() => {
    const p = loadProfile();
    return p?.graphicsQuality || 'high';
  });

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    if (screen === 'campus' && soundEnabled && ambientEnabled) {
      soundEngine.startAmbient();
    } else {
      soundEngine.stopAmbient();
    }
    return () => soundEngine.stopAmbient();
  }, [soundEnabled, ambientEnabled, screen]);

  const pushToast = useCallback((title, detail, accent = '#527D69') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, detail, accent }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const persistProfile = useCallback((updater) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveProfile(next);
      return next;
    });
  }, []);

  const fusionBonuses = useMemo(
    () => getSkillFusionBonuses(profile?.skills || {}),
    [profile?.skills]
  );

  const festivalUnlocked = useMemo(() => {
    if (!profile) return false;
    return ALL_MISSION_IDS.every((id) => profile.completedMissions.includes(id));
  }, [profile]);

  const activeObjectiveLoc = useMemo(() => {
    if (!profile) return CAMPUS_LOCATIONS[0];
    const nextPending = CAMPUS_LOCATIONS.find((l) => !profile.completedMissions.includes(l.missionId));
    if (nextPending) return nextPending;
    return FESTIVAL_STAGE_LOCATION;
  }, [profile]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    if (next) soundEngine.playClick();
    if (profile) persistProfile((p) => ({ ...p, soundEnabled: next }));
  };

  const toggleAmbient = () => {
    const next = !ambientEnabled;
    setAmbientEnabled(next);
    if (profile) persistProfile((p) => ({ ...p, ambientEnabled: next }));
  };

  const toggleGraphics = () => {
    const next = graphicsQuality === 'high' ? 'low' : 'high';
    setGraphicsQuality(next);
    if (profile) persistProfile((p) => ({ ...p, graphicsQuality: next }));
  };

  const toggleFullscreen = () => {
    soundEngine.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleCreateProfile = ({ username, avatarId }) => {
    soundEngine.playSkillUp();
    const fresh = createFreshProfile({ username, avatarId });
    fresh.soundEnabled = soundEnabled;
    fresh.ambientEnabled = ambientEnabled;
    fresh.graphicsQuality = graphicsQuality;
    saveProfile(fresh);
    setProfile(fresh);
    setShowProfileSetup(false);
    setActiveMissionId(null);
    setFestivalCinematic(false);
    setActiveOverlay(null);
    setScreen('campus');
    setShowStoryIntro(true);
  };

  const handleContinueAdventure = () => {
    if (!profile) return;
    soundEngine.playClick();
    setFestivalCinematic(false);
    setScreen('campus');
  };

  const launchFestivalFinale = useCallback((currentProfile) => {
    if (!currentProfile) return;
    soundEngine.playAchievement();
    const firstFestival = !currentProfile.festivalCompleted;
    const totalScore = Object.values(currentProfile.bestScores || {}).reduce((a, b) => a + b, 0);
    const nextAchievements = Array.from(new Set([...currentProfile.achievements, 'festival-restorer']));
    const nextProfile = {
      ...currentProfile,
      xp: currentProfile.xp + (firstFestival ? 200 : 25),
      coins: currentProfile.coins + (firstFestival ? 150 : 20),
      achievements: nextAchievements,
      festivalCompleted: true,
    };
    saveProfile(nextProfile);
    setProfile(nextProfile);
    setFestivalCinematic(true);

    const updatedBoard = recordLeaderboardRun({
      username: nextProfile.username,
      avatarId: nextProfile.avatarId,
      score: totalScore,
      mode: 'Campus Restored',
    });
    setLeaderboard(updatedBoard);
  }, []);

  const handleInteractLocation = useCallback(
    (loc) => {
      if (!profile || activeMissionId || festivalCinematic || activeOverlay || showStoryIntro) return;

      if (loc.id === FESTIVAL_STAGE_LOCATION.id) {
        if (!festivalUnlocked) {
          soundEngine.playIncorrect();
          pushToast(
            'Festival Stage Locked',
            `Restore all ${ALL_MISSION_IDS.length} missions first (${profile.completedMissions.length}/${ALL_MISSION_IDS.length} done).`,
            '#8D5B20'
          );
          return;
        }
        launchFestivalFinale(profile);
        return;
      }

      if (loc.missionId) {
        soundEngine.playClick();
        setActiveMissionId(loc.missionId);
      }
    },
    [profile, activeMissionId, festivalCinematic, activeOverlay, showStoryIntro, festivalUnlocked, launchFestivalFinale, pushToast]
  );

  useEffect(() => {
    if (screen !== 'campus') return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (activeOverlay) setActiveOverlay(null);
        else if (!activeMissionId && !festivalCinematic && !showStoryIntro) setActiveOverlay('pause');
        return;
      }
      if (activeMissionId || festivalCinematic || activeOverlay || showStoryIntro) return;

      if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
        const loc = CAMPUS_LOCATIONS[Number(e.key) - 1];
        if (loc) handleInteractLocation(loc);
      } else if (e.key === '8') {
        handleInteractLocation(FESTIVAL_STAGE_LOCATION);
      } else if (e.key.toLowerCase() === 'v') {
        setOverviewMode((o) => !o);
      } else if (e.key.toLowerCase() === 'g') {
        setShowGuidance((g) => !g);
      } else if (e.key.toLowerCase() === 'f') {
        setActiveOverlay('fusion');
      } else if (e.key.toLowerCase() === 'm') {
        toggleSound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleCompleteMission = ({
    missionId,
    skillId,
    skillPoints,
    xp,
    coins,
    score,
    won,
    isShowdown = false,
    achievementIds = [],
  }) => {
    if (!profile) return;

    const alreadyRestored = profile.completedMissions.includes(missionId);
    const prevBest = profile.bestScores[missionId] || 0;
    const newBest = score > prevBest;

    const factor = !alreadyRestored && won ? 1 : !alreadyRestored ? 0.5 : newBest ? 0.35 : 0.15;
    const gainedXp = Math.max(10, Math.round(xp * fusionBonuses.xpMultiplier * factor));
    const gainedCoins = Math.max(5, Math.round(coins * factor));
    const gainedSkillPts = alreadyRestored ? 2 : skillPoints;

    const oldXpLv = getXpLevel(profile.xp).level;
    const oldSkillLv = getSkillLevel(profile.skills[skillId] || 0);

    const nextSkills = {
      ...profile.skills,
      [skillId]: (profile.skills[skillId] || 0) + gainedSkillPts,
    };

    const nextMissions =
      won && !alreadyRestored
        ? [...profile.completedMissions, missionId]
        : profile.completedMissions;

    const nextBestScores = {
      ...profile.bestScores,
      [missionId]: Math.max(prevBest, score),
    };

    const candidateAchievements = new Set([...profile.achievements, ...achievementIds]);
    const newlyUnlocked = [...candidateAchievements].filter(
      (id) => !profile.achievements.includes(id)
    );

    const nextProfile = {
      ...profile,
      xp: profile.xp + gainedXp,
      coins: profile.coins + gainedCoins,
      skills: nextSkills,
      completedMissions: nextMissions,
      bestScores: nextBestScores,
      achievements: [...candidateAchievements],
    };

    saveProfile(nextProfile);
    setProfile(nextProfile);
    setActiveMissionId(null);

    if (isShowdown) {
      const updated = recordLeaderboardRun({
        username: nextProfile.username,
        avatarId: nextProfile.avatarId,
        score,
        mode: 'Knowledge Showdown',
      });
      setLeaderboard(updated);
    }

    soundEngine.playCoin();
    const loc = CAMPUS_LOCATIONS.find((l) => l.missionId === missionId);
    pushToast(
      won && !alreadyRestored ? `${loc?.name} Restored!` : `+${gainedXp} XP · +${gainedCoins} Coins`,
      won && !alreadyRestored ? loc?.restoredDesc : `Personal best: ${nextBestScores[missionId]}`,
      '#36845B'
    );

    if (getXpLevel(nextProfile.xp).level > oldXpLv) {
      soundEngine.playSkillUp();
      pushToast(`Level Up! Level ${getXpLevel(nextProfile.xp).level}`, 'Your campus rank increased.', '#2E648F');
    }

    if (getSkillLevel(nextSkills[skillId]) > oldSkillLv) {
      soundEngine.playSkillUp();
      pushToast('Skill Fusion Upgraded!', 'New functional ability unlocked.', '#5C569E');
    }

    if (newlyUnlocked.length > 0) {
      soundEngine.playAchievement();
      newlyUnlocked.forEach((id) => {
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (ach) pushToast(`Achievement: ${ach.title}`, ach.description, '#8D5B20');
      });
    }

    if (!alreadyRestored && nextMissions.length >= ALL_MISSION_IDS.length) {
      pushToast('All 7 Campus Locations Restored!', 'Head to Festival Stage [8] to launch the Innovation Festival!', '#36845B');
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {screen === 'menu' && (
        <MainMenu
          savedProfile={profile}
          soundEnabled={soundEnabled}
          graphicsQuality={graphicsQuality}
          onStartAdventure={() => {
            soundEngine.playClick();
            setShowProfileSetup(true);
          }}
          onContinueAdventure={handleContinueAdventure}
          onOpenHowToPlay={() => {
            soundEngine.playClick();
            setActiveOverlay('howto');
          }}
          onOpenLeaderboard={() => {
            soundEngine.playClick();
            setActiveOverlay('leaderboard');
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setActiveOverlay('settings');
          }}
          onToggleSound={toggleSound}
        />
      )}

      {screen === 'campus' && profile && (
        <>
          {!festivalCinematic && !activeMissionId && (
            <Hud
              profile={profile}
              playerTelemetry={playerTelemetry}
              activeObjectiveLoc={activeObjectiveLoc}
              festivalUnlocked={festivalUnlocked}
              overviewMode={overviewMode}
              showGuidance={showGuidance}
              soundEnabled={soundEnabled}
              onToggleOverview={() => setOverviewMode((o) => !o)}
              onToggleGuidance={() => setShowGuidance((g) => !g)}
              onToggleSound={toggleSound}
              onOpenPause={() => {
                soundEngine.playClick();
                setActiveOverlay('pause');
              }}
              onQuickSelectLocation={handleInteractLocation}
            />
          )}

          {!activeMissionId && (
            <Campus3DWorld
              avatarId={profile.avatarId}
              completedMissions={profile.completedMissions}
              activeObjectiveLoc={activeObjectiveLoc}
              festivalUnlocked={festivalUnlocked}
              festivalActive={festivalCinematic}
              overviewMode={overviewMode}
              showGuidance={showGuidance}
              graphicsQuality={graphicsQuality}
              onInteractLocation={handleInteractLocation}
              onTelemetryUpdate={setPlayerTelemetry}
            />
          )}
        </>
      )}

      {/* 7 Real-Time 3D Missions */}
      {activeMissionId === 'laser-protocol' && profile && (
        <LaserProtocol3D fusionBonuses={fusionBonuses} graphicsQuality={graphicsQuality} onComplete={handleCompleteMission} onExit={() => setActiveMissionId(null)} />
      )}
      {activeMissionId === 'locked-lab' && profile && (
        <LockedLab3D graphicsQuality={graphicsQuality} onComplete={handleCompleteMission} onExit={() => setActiveMissionId(null)} />
      )}
      {activeMissionId === 'bridge-engineer' && profile && (
        <BridgeEngineer3D graphicsQuality={graphicsQuality} onComplete={handleCompleteMission} onExit={() => setActiveMissionId(null)} />
      )}
      {activeMissionId === 'deadline-rush' && profile && (
        <DeadlineRush3D avatarId={profile.avatarId} fusionBonuses={fusionBonuses} graphicsQuality={graphicsQuality} onComplete={handleCompleteMission} onExit={() => setActiveMissionId(null)} />
      )}
      {activeMissionId === 'drone-commander' && profile && (
        <DroneCommander3D graphicsQuality={graphicsQuality} onComplete={handleCompleteMission} onExit={() => setActiveMissionId(null)} />
      )}
      {activeMissionId === 'power-crisis' && profile && (
        <PowerCrisis3D graphicsQuality={graphicsQuality} onComplete={handleCompleteMission} onExit={() => setActiveMissionId(null)} />
      )}
      {activeMissionId === 'knowledge-showdown' && profile && (
        <KnowledgeShowdown3D avatarId={profile.avatarId} username={profile.username} graphicsQuality={graphicsQuality} onComplete={handleCompleteMission} onExit={() => setActiveMissionId(null)} />
      )}

      {showStoryIntro && profile && (
        <StoryIntroModal username={profile.username} onBegin={() => setShowStoryIntro(false)} />
      )}

      {festivalCinematic && profile && (
        <FestivalVictoryModal
          profile={profile}
          onKeepExploring={() => setFestivalCinematic(false)}
          onReplay={() => {
            clearProfile();
            setProfile(null);
            setFestivalCinematic(false);
            setScreen('menu');
            setShowProfileSetup(true);
          }}
        />
      )}

      {showProfileSetup && (
        <ProfileSetupModal onConfirm={handleCreateProfile} onCancel={() => setShowProfileSetup(false)} />
      )}
      {activeOverlay === 'fusion' && profile && (
        <SkillFusionModal skills={profile.skills} onClose={() => setActiveOverlay(null)} />
      )}
      {activeOverlay === 'leaderboard' && (
        <LeaderboardModal leaderboard={leaderboard} profile={profile} onClose={() => setActiveOverlay(null)} />
      )}
      {activeOverlay === 'howto' && (
        <HowToPlayModal onClose={() => setActiveOverlay(null)} />
      )}
      {activeOverlay === 'settings' && (
        <SettingsModal
          soundEnabled={soundEnabled}
          ambientEnabled={ambientEnabled}
          graphicsQuality={graphicsQuality}
          onToggleSound={toggleSound}
          onToggleAmbient={toggleAmbient}
          onToggleGraphics={toggleGraphics}
          onToggleFullscreen={toggleFullscreen}
          onResetProfile={
            profile
              ? () => {
                  clearProfile();
                  setProfile(null);
                  setActiveOverlay(null);
                  setScreen('menu');
                  setShowProfileSetup(true);
                }
              : null
          }
          onClose={() => setActiveOverlay(null)}
        />
      )}
      {activeOverlay === 'pause' && profile && (
        <PauseModal
          profile={profile}
          onResume={() => setActiveOverlay(null)}
          onOpenSkillFusion={() => setActiveOverlay('fusion')}
          onOpenLeaderboard={() => setActiveOverlay('leaderboard')}
          onOpenHowToPlay={() => setActiveOverlay('howto')}
          onOpenSettings={() => setActiveOverlay('settings')}
          onReturnToMenu={() => {
            setActiveOverlay(null);
            setScreen('menu');
          }}
          onResetProfile={() => {
            clearProfile();
            setProfile(null);
            setActiveOverlay(null);
            setScreen('menu');
            setShowProfileSetup(true);
          }}
        />
      )}

      <div className="toast-stack" style={{ bottom: 196 }} aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-item" style={{ borderColor: toast.accent }}>
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                backgroundColor: '#E8F0EC',
                color: toast.accent,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name="spark" size={16} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#24342F' }}>{toast.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#4D5E58' }}>{toast.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
