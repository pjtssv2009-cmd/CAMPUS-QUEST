import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMPUS_BUILDINGS,
  CORE_GAME_IDS,
  PATH_NODES,
  findWalkPath,
} from './data/campusMap';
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
import { CampusMap } from './components/CampusMap';
import { Hud } from './components/Hud';
import { SkillFusionModal } from './components/SkillFusionModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { ZoneSelectorModal } from './components/ZoneSelectorModal';
import { ChampionshipModal } from './components/ChampionshipModal';
import { MemoryMatrixGame } from './components/games/MemoryMatrixGame';
import { CircuitMasterGame } from './components/games/CircuitMasterGame';
import { NumberFusionGame } from './components/games/NumberFusionGame';
import { DeadlineDashGame } from './components/games/DeadlineDashGame';
import { TowerBuilderGame } from './components/games/TowerBuilderGame';
import { CampusEscapeGame } from './components/games/CampusEscapeGame';
import { ShapeArchitectGame } from './components/games/ShapeArchitectGame';
import { RouteGeniusGame } from './components/games/RouteGeniusGame';
import { MoneyMasterGame } from './components/games/MoneyMasterGame';
import { KnowledgeBattleGame } from './components/games/KnowledgeBattleGame';
import { Icon } from './components/Icons';

export default function App() {
  const [profile, setProfile] = useState(() => loadProfile());
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard());
  const [screen, setScreen] = useState('menu'); // 'menu' | 'campus'
  const [showProfileSetup, setShowProfileSetup] = useState(false);

  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [activeGameId, setActiveGameId] = useState(null);
  const [showChampionship, setShowChampionship] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState(null); // 'fusion' | 'leaderboard' | 'howto' | 'pause' | 'settings'
  const [toasts, setToasts] = useState([]);

  const [soundEnabled, setSoundEnabled] = useState(() => {
    const p = loadProfile();
    return p ? p.soundEnabled !== false : true;
  });
  const [ambientEnabled, setAmbientEnabled] = useState(() => {
    const p = loadProfile();
    return p ? p.ambientEnabled !== false : true;
  });

  // Walking avatar state
  const [currentNodeId, setCurrentNodeId] = useState('plaza');
  const [walkerPos, setWalkerPos] = useState(PATH_NODES.plaza);
  const [isWalking, setIsWalking] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const walkTimerRef = useRef([]);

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

  const coreClearedCount = useMemo(() => {
    if (!profile) return 0;
    return CORE_GAME_IDS.filter((id) => profile.completedGames.includes(id)).length;
  }, [profile]);

  const championshipUnlocked = coreClearedCount >= CORE_GAME_IDS.length;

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
    saveProfile(fresh);
    setProfile(fresh);
    setCurrentNodeId('plaza');
    setWalkerPos(PATH_NODES.plaza);
    setShowProfileSetup(false);
    setSelectedBuilding(null);
    setActiveGameId(null);
    setShowChampionship(false);
    setActiveOverlay(null);
    setScreen('campus');
    pushToast(`Welcome, ${fresh.username}!`, 'Complete the 6 Core Games to unlock Championship Arena.');
  };

  const handleContinueJourney = () => {
    if (!profile) return;
    soundEngine.playClick();
    setCurrentNodeId('plaza');
    setWalkerPos(PATH_NODES.plaza);
    setScreen('campus');
  };

  const cancelWalk = () => {
    walkTimerRef.current.forEach((id) => clearTimeout(id));
    walkTimerRef.current = [];
    setIsWalking(false);
  };

  const openBuildingDestination = useCallback((b) => {
    if (b.isChampionship) {
      setShowChampionship(true);
    } else if (b.gameIds.length === 1) {
      setActiveGameId(b.gameIds[0]);
    } else {
      setSelectedBuilding(b);
    }
  }, []);

  const handleSelectBuilding = useCallback(
    (b) => {
      if (!profile || activeGameId || selectedBuilding || showChampionship || activeOverlay) return;

      if (b.isChampionship && !championshipUnlocked) {
        soundEngine.playIncorrect();
        pushToast(
          'Championship Arena Locked',
          `Complete ${CORE_GAME_IDS.length - coreClearedCount} more core game(s) to enter.`,
          '#8D5B20'
        );
        return;
      }

      soundEngine.playClick();
      cancelWalk();

      const targetNode = b.nodeId;
      if (currentNodeId === targetNode) {
        openBuildingDestination(b);
        return;
      }

      const route = findWalkPath(currentNodeId, targetNode);
      if (route.length <= 1) {
        setCurrentNodeId(targetNode);
        setWalkerPos(PATH_NODES[targetNode]);
        openBuildingDestination(b);
        return;
      }

      setIsWalking(true);
      const stepDelay = 240;

      route.slice(1).forEach((nodeId, idx) => {
        const timer = setTimeout(() => {
          const prevNode = PATH_NODES[route[idx]];
          const nextCoords = PATH_NODES[nodeId];
          if (nextCoords.x < prevNode.x - 4) setFacingLeft(true);
          else if (nextCoords.x > prevNode.x + 4) setFacingLeft(false);

          setWalkerPos(nextCoords);
          setCurrentNodeId(nodeId);
          soundEngine.playStep();

          if (idx === route.length - 2) {
            const arriveTimer = setTimeout(() => {
              setIsWalking(false);
              openBuildingDestination(b);
            }, 250);
            walkTimerRef.current.push(arriveTimer);
          }
        }, idx * stepDelay);
        walkTimerRef.current.push(timer);
      });
    },
    [
      profile,
      activeGameId,
      selectedBuilding,
      showChampionship,
      activeOverlay,
      championshipUnlocked,
      coreClearedCount,
      currentNodeId,
      pushToast,
      openBuildingDestination,
    ]
  );

  // Global keyboard shortcuts on campus
  useEffect(() => {
    if (screen !== 'campus') return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activeOverlay) setActiveOverlay(null);
        else if (selectedBuilding) setSelectedBuilding(null);
        else if (!activeGameId && !showChampionship) setActiveOverlay('pause');
        return;
      }
      if (activeGameId || selectedBuilding || showChampionship || activeOverlay) return;

      if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
        const b = CAMPUS_BUILDINGS[Number(e.key) - 1];
        if (b) handleSelectBuilding(b);
      } else if (e.key.toLowerCase() === 'f') {
        setActiveOverlay('fusion');
      } else if (e.key.toLowerCase() === 'm') {
        toggleSound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Anti-duplicate reward & progression handler
  const handleCompleteGame = ({
    gameId,
    skillId,
    skillPoints,
    xp,
    coins,
    score,
    won,
    isQuizBattle = false,
    achievementIds = [],
  }) => {
    if (!profile) return;

    const alreadyCompleted = profile.completedGames.includes(gameId);
    const prevBest = profile.bestScores[gameId] || 0;
    const newPersonalBest = score > prevBest;

    // Prevent duplicate full rewards on repeated completions of already-cleared games
    const rewardFactor = !alreadyCompleted && won ? 1 : !alreadyCompleted ? 0.6 : newPersonalBest ? 0.35 : 0.15;
    const gainedXp = Math.max(10, Math.round(xp * fusionBonuses.xpMultiplier * rewardFactor));
    const gainedCoins = Math.max(5, Math.round(coins * rewardFactor));
    const gainedSkillPts = alreadyCompleted ? 2 : skillPoints;

    const oldXpLevel = getXpLevel(profile.xp).level;
    const oldSkillLv = getSkillLevel(profile.skills[skillId] || 0);

    const nextSkills = {
      ...profile.skills,
      [skillId]: (profile.skills[skillId] || 0) + gainedSkillPts,
    };

    const nextCompleted = won && !alreadyCompleted
      ? [...profile.completedGames, gameId]
      : profile.completedGames;

    const nextBestScores = {
      ...profile.bestScores,
      [gameId]: Math.max(prevBest, score),
    };

    const candidateAchievements = new Set([...profile.achievements, ...achievementIds]);
    if (CORE_GAME_IDS.every((id) => nextCompleted.includes(id))) {
      candidateAchievements.add('core-six');
    }
    if (nextCompleted.length >= 10) {
      candidateAchievements.add('all-ten');
    }

    const newlyUnlocked = [...candidateAchievements].filter(
      (id) => !profile.achievements.includes(id)
    );

    const nextProfile = {
      ...profile,
      xp: profile.xp + gainedXp,
      coins: profile.coins + gainedCoins,
      skills: nextSkills,
      completedGames: nextCompleted,
      bestScores: nextBestScores,
      achievements: [...candidateAchievements],
    };

    saveProfile(nextProfile);
    setProfile(nextProfile);
    setActiveGameId(null);

    if (isQuizBattle) {
      const updated = recordLeaderboardRun({
        username: nextProfile.username,
        avatarId: nextProfile.avatarId,
        score,
        mode: 'Knowledge Battle',
      });
      setLeaderboard(updated);
    }

    soundEngine.playCoin();
    pushToast(
      `+${gainedXp} XP · +${gainedCoins} Coins`,
      alreadyCompleted
        ? `Replay complete${newPersonalBest ? ' (New Personal Best!)' : ''}.`
        : `+${gainedSkillPts} skill points earned!`,
      '#527D69'
    );

    const newXpLevel = getXpLevel(nextProfile.xp).level;
    if (newXpLevel > oldXpLevel) {
      soundEngine.playSkillUp();
      pushToast(`Level Up! Level ${newXpLevel}`, 'Your campus rank increased.', '#2E648F');
    }

    const newSkillLv = getSkillLevel(nextSkills[skillId]);
    if (newSkillLv > oldSkillLv) {
      soundEngine.playSkillUp();
      pushToast('Skill Fusion Upgraded!', `Level ${newSkillLv} ability unlocked.`, '#5C569E');
    }

    if (newlyUnlocked.length > 0) {
      soundEngine.playAchievement();
      newlyUnlocked.forEach((id) => {
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (ach) pushToast(`Achievement: ${ach.title}`, ach.description, '#8D5B20');
      });
    }
  };

  const handleCompleteChampionship = ({ total, title }) => {
    if (!profile) return;
    const firstTime = !profile.championshipTitle;
    const bonusXp = firstTime ? 180 : 35;
    const bonusCoins = firstTime ? 150 : 25;

    const nextAchievements = Array.from(new Set([...profile.achievements, 'championship-cleared']));
    const nextProfile = {
      ...profile,
      xp: profile.xp + bonusXp,
      coins: profile.coins + bonusCoins,
      achievements: nextAchievements,
      championshipTitle: title,
      championshipBest: Math.max(profile.championshipBest || 0, total),
    };

    saveProfile(nextProfile);
    setProfile(nextProfile);

    const updated = recordLeaderboardRun({
      username: nextProfile.username,
      avatarId: nextProfile.avatarId,
      score: total,
      mode: 'Campus Championship',
      title,
    });
    setLeaderboard(updated);
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {screen === 'menu' && (
        <MainMenu
          savedProfile={profile}
          soundEnabled={soundEnabled}
          onStartJourney={() => {
            soundEngine.playClick();
            setShowProfileSetup(true);
          }}
          onContinueJourney={handleContinueJourney}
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
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {screen === 'campus' && profile && (
        <>
          <Hud
            profile={profile}
            coreClearedCount={coreClearedCount}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            onOpenSkillFusion={() => {
              soundEngine.playClick();
              setActiveOverlay('fusion');
            }}
            onOpenLeaderboard={() => {
              soundEngine.playClick();
              setActiveOverlay('leaderboard');
            }}
            onOpenSettings={() => {
              soundEngine.playClick();
              setActiveOverlay('settings');
            }}
            onOpenPause={() => {
              soundEngine.playClick();
              setActiveOverlay('pause');
            }}
            onToggleFullscreen={toggleFullscreen}
          />

          <CampusMap
            avatarId={profile.avatarId}
            username={profile.username}
            walkerPos={walkerPos}
            isWalking={isWalking}
            facingLeft={facingLeft}
            completedGames={profile.completedGames}
            coreClearedCount={coreClearedCount}
            championshipUnlocked={championshipUnlocked}
            onSelectBuilding={handleSelectBuilding}
            onOpenSkillFusion={() => {
              soundEngine.playClick();
              setActiveOverlay('fusion');
            }}
          />
        </>
      )}

      {/* Building Multi-Game Selector */}
      {selectedBuilding && profile && (
        <ZoneSelectorModal
          building={selectedBuilding}
          profile={profile}
          onSelectGame={(gameId) => {
            soundEngine.playClick();
            setSelectedBuilding(null);
            setActiveGameId(gameId);
          }}
          onClose={() => setSelectedBuilding(null)}
        />
      )}

      {/* All 10 Playable Games */}
      {activeGameId === 'memory-matrix' && profile && (
        <MemoryMatrixGame fusionBonuses={fusionBonuses} onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'circuit-master' && profile && (
        <CircuitMasterGame fusionBonuses={fusionBonuses} onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'number-fusion' && profile && (
        <NumberFusionGame fusionBonuses={fusionBonuses} onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'deadline-dash' && profile && (
        <DeadlineDashGame fusionBonuses={fusionBonuses} onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'tower-builder' && profile && (
        <TowerBuilderGame onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'campus-escape' && profile && (
        <CampusEscapeGame fusionBonuses={fusionBonuses} onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'shape-architect' && profile && (
        <ShapeArchitectGame fusionBonuses={fusionBonuses} onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'route-genius' && profile && (
        <RouteGeniusGame onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'money-master' && profile && (
        <MoneyMasterGame onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}
      {activeGameId === 'knowledge-battle' && profile && (
        <KnowledgeBattleGame username={profile.username} onComplete={handleCompleteGame} onExit={() => setActiveGameId(null)} />
      )}

      {/* Championship Arena Finale */}
      {showChampionship && profile && (
        <ChampionshipModal
          profile={profile}
          fusionBonuses={fusionBonuses}
          onCompleteChampionship={handleCompleteChampionship}
          onReplay={() => {
            setShowChampionship(false);
            setTimeout(() => setShowChampionship(true), 20);
          }}
          onClose={() => setShowChampionship(false)}
        />
      )}

      {/* Utility Modals */}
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
          onToggleSound={toggleSound}
          onToggleAmbient={toggleAmbient}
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
          onOpenHowToPlay={() => setActiveOverlay('howto')}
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

      {/* Floating Toasts */}
      <div className="toast-stack" aria-live="polite">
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
