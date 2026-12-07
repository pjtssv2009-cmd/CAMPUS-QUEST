import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMPUS_ZONES,
  CAPSTONE_ZONE,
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
import { FinalChallengeModal } from './components/FinalChallengeModal';
import { BrainArenaGame } from './components/modes/BrainArenaGame';
import { CareerQuestGame } from './components/modes/CareerQuestGame';
import { KnowledgeBattleGame } from './components/modes/KnowledgeBattleGame';
import { MoneyMasterGame } from './components/modes/MoneyMasterGame';
import { CampusSurvivalGame } from './components/modes/CampusSurvivalGame';
import { Icon } from './components/Icons';

export default function App() {
  const [profile, setProfile] = useState(() => loadProfile());
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard());
  const [screen, setScreen] = useState('menu'); // 'menu' | 'campus'
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [activeZoneId, setActiveZoneId] = useState(null);
  const [activeOverlay, setActiveOverlay] = useState(null); // 'fusion' | 'leaderboard' | 'howto' | 'pause'
  const [toasts, setToasts] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const p = loadProfile();
    return p ? p.soundEnabled !== false : true;
  });

  // Character walking state on the campus graph
  const [currentNodeId, setCurrentNodeId] = useState('plaza');
  const [walkerPos, setWalkerPos] = useState(PATH_NODES.plaza);
  const [isWalking, setIsWalking] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const walkTimerRef = useRef([]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    if (screen === 'campus' && soundEnabled) {
      soundEngine.startAmbient();
    } else {
      soundEngine.stopAmbient();
    }
    return () => soundEngine.stopAmbient();
  }, [soundEnabled, screen]);

  const pushToast = useCallback((title, detail, accent = '#527D69') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, detail, accent }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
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

  const capstoneUnlocked = (profile?.completedZones?.length || 0) >= 5;

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    if (next) soundEngine.playClick();
    if (profile) {
      persistProfile((p) => ({ ...p, soundEnabled: next }));
    }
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
    saveProfile(fresh);
    setProfile(fresh);
    setCurrentNodeId('plaza');
    setWalkerPos(PATH_NODES.plaza);
    setShowProfileSetup(false);
    setActiveZoneId(null);
    setActiveOverlay(null);
    setScreen('campus');
    pushToast(`Welcome, ${fresh.username}!`, 'Explore all 5 campus zones to unlock the Capstone Spire.');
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

  const handleSelectBuilding = useCallback(
    (zone) => {
      if (!profile || activeZoneId || activeOverlay) return;

      if (zone.id === 'final-challenge' && !capstoneUnlocked) {
        soundEngine.playIncorrect();
        pushToast(
          'Capstone Spire Locked',
          `Complete ${5 - profile.completedZones.length} more zone(s) to unlock the Ultimate Challenge.`,
          '#8D5B20'
        );
        return;
      }

      soundEngine.playClick();
      cancelWalk();

      const targetNode = zone.nodeId;
      if (currentNodeId === targetNode) {
        setActiveZoneId(zone.id);
        return;
      }

      const route = findWalkPath(currentNodeId, targetNode);
      if (route.length <= 1) {
        setCurrentNodeId(targetNode);
        setWalkerPos(PATH_NODES[targetNode]);
        setActiveZoneId(zone.id);
        return;
      }

      setIsWalking(true);
      const stepDelay = 270;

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
              setActiveZoneId(zone.id);
            }, 280);
            walkTimerRef.current.push(arriveTimer);
          }
        }, idx * stepDelay);
        walkTimerRef.current.push(timer);
      });
    },
    [profile, activeZoneId, activeOverlay, capstoneUnlocked, currentNodeId, pushToast]
  );

  // Keyboard shortcuts on Campus view
  useEffect(() => {
    if (screen !== 'campus') return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activeOverlay) setActiveOverlay(null);
        else if (activeZoneId) setActiveZoneId(null);
        else setActiveOverlay('pause');
        return;
      }
      if (activeZoneId || activeOverlay) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const zone = CAMPUS_ZONES[Number(e.key) - 1];
        if (zone) handleSelectBuilding(zone);
      } else if (e.key === '6') {
        handleSelectBuilding(CAPSTONE_ZONE);
      } else if (e.key.toLowerCase() === 'f') {
        setActiveOverlay('fusion');
      } else if (e.key.toLowerCase() === 'm') {
        toggleSound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Centralized anti-exploit reward & progression handler
  const handleCompleteZone = ({
    zoneId,
    skillId,
    skillPoints,
    xp,
    coins,
    clearedChallengeIds = [],
    achievementIds = [],
    battleScore = null,
  }) => {
    if (!profile) return;

    const alreadyCompletedZone = profile.completedZones.includes(zoneId);
    const newChallengeIds = clearedChallengeIds.filter(
      (id) => !profile.completedChallenges.includes(id)
    );

    // Prevent repeated reward exploitation: full payout on first zone clear or newly cleared challenge IDs; small practice XP on repeats
    const rewardRatio = !alreadyCompletedZone || newChallengeIds.length > 0 ? 1 : 0.15;
    const gainedXp = Math.max(10, Math.round(xp * fusionBonuses.xpMultiplier * rewardRatio));
    const gainedCoins = alreadyCompletedZone && newChallengeIds.length === 0 ? 5 : Math.round(coins * rewardRatio);
    const gainedSkillPts = alreadyCompletedZone && newChallengeIds.length === 0 ? 2 : skillPoints;

    const oldXpLevel = getXpLevel(profile.xp).level;
    const oldSkillLv = getSkillLevel(profile.skills[skillId] || 0);

    const nextSkills = {
      ...profile.skills,
      [skillId]: (profile.skills[skillId] || 0) + gainedSkillPts,
    };
    const nextFusion = getSkillFusionBonuses(nextSkills);

    const candidateAchievements = new Set([...profile.achievements, ...achievementIds]);
    if (nextFusion.unlockedCount >= 3) {
      candidateAchievements.add('synergy-weaver');
    }

    const newlyUnlockedAch = [...candidateAchievements].filter(
      (id) => !profile.achievements.includes(id)
    );

    const nextZones = alreadyCompletedZone
      ? profile.completedZones
      : [...profile.completedZones, zoneId];

    const nextProfile = {
      ...profile,
      xp: profile.xp + gainedXp,
      coins: profile.coins + gainedCoins,
      skills: nextSkills,
      completedZones: nextZones,
      completedChallenges: Array.from(new Set([...profile.completedChallenges, ...newChallengeIds])),
      achievements: [...candidateAchievements],
      bestBattleScore:
        battleScore !== null ? Math.max(profile.bestBattleScore || 0, battleScore) : profile.bestBattleScore,
    };

    saveProfile(nextProfile);
    setProfile(nextProfile);
    setActiveZoneId(null);

    if (battleScore !== null) {
      const updatedBoard = recordLeaderboardRun({
        username: nextProfile.username,
        avatarId: nextProfile.avatarId,
        score: battleScore,
        mode: 'Knowledge Battle',
        xp: nextProfile.xp,
      });
      setLeaderboard(updatedBoard);
    }

    soundEngine.playCoin();
    pushToast(
      `+${gainedXp} XP · +${gainedCoins} Coins`,
      rewardRatio < 1 ? 'Practice run bonus applied (zone already cleared).' : `+${gainedSkillPts} skill points earned!`,
      '#527D69'
    );

    const newXpLevel = getXpLevel(nextProfile.xp).level;
    if (newXpLevel > oldXpLevel) {
      soundEngine.playSkillUp();
      pushToast(`Level Up! Level ${newXpLevel}`, 'Your campus standing has grown.', '#2E648F');
    }

    const newSkillLv = getSkillLevel(nextSkills[skillId]);
    if (newSkillLv > oldSkillLv) {
      soundEngine.playSkillUp();
      pushToast('Skill Fusion Upgraded!', `Level ${newSkillLv} bonus is now active across campus.`, '#5C569E');
    }

    if (newlyUnlockedAch.length > 0) {
      soundEngine.playAchievement();
      newlyUnlockedAch.forEach((achId) => {
        const ach = ACHIEVEMENTS.find((a) => a.id === achId);
        if (ach) {
          pushToast(`Achievement: ${ach.title}`, ach.description, '#8D5B20');
        }
      });
    }

    if (!alreadyCompletedZone && nextZones.length === 5) {
      pushToast('Capstone Spire Unlocked!', 'All 5 zones cleared—visit the central spire!', '#3D6251');
    }
  };

  const handleCompleteFinale = ({ ending, finalScore }) => {
    if (!profile) return;
    const alreadyDone = profile.finalChallengeCompleted;
    const bonusXp = alreadyDone ? 25 : 150;
    const bonusCoins = alreadyDone ? 15 : 120;

    const nextAchievements = Array.from(new Set([...profile.achievements, 'campus-laureate']));
    const nextProfile = {
      ...profile,
      xp: profile.xp + bonusXp,
      coins: profile.coins + bonusCoins,
      achievements: nextAchievements,
      finalChallengeCompleted: true,
      lastEnding: ending.title,
    };

    saveProfile(nextProfile);
    setProfile(nextProfile);

    const updatedBoard = recordLeaderboardRun({
      username: nextProfile.username,
      avatarId: nextProfile.avatarId,
      score: finalScore,
      mode: 'Final Challenge',
      endingTitle: ending.title,
      xp: nextProfile.xp,
    });
    setLeaderboard(updatedBoard);
  };

  const handleReplayCampus = () => {
    soundEngine.playClick();
    clearProfile();
    setProfile(null);
    setActiveZoneId(null);
    setActiveOverlay(null);
    setScreen('menu');
    setShowProfileSetup(true);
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
          onToggleSound={toggleSound}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {screen === 'campus' && profile && (
        <>
          <Hud
            profile={profile}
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
            completedZones={profile.completedZones}
            capstoneUnlocked={capstoneUnlocked}
            selectedZoneId={activeZoneId}
            onSelectBuilding={handleSelectBuilding}
          />
        </>
      )}

      {/* Active Mini-Game Overlays */}
      {activeZoneId === 'brain-arena' && profile && (
        <BrainArenaGame
          fusionBonuses={fusionBonuses}
          completedChallenges={profile.completedChallenges}
          onFinishZone={handleCompleteZone}
          onClose={() => setActiveZoneId(null)}
        />
      )}

      {activeZoneId === 'career-quest' && profile && (
        <CareerQuestGame
          fusionBonuses={fusionBonuses}
          completedChallenges={profile.completedChallenges}
          onFinishZone={handleCompleteZone}
          onClose={() => setActiveZoneId(null)}
        />
      )}

      {activeZoneId === 'knowledge-battle' && profile && (
        <KnowledgeBattleGame
          username={profile.username}
          fusionBonuses={fusionBonuses}
          onFinishBattle={handleCompleteZone}
          onClose={() => setActiveZoneId(null)}
        />
      )}

      {activeZoneId === 'money-master' && profile && (
        <MoneyMasterGame
          fusionBonuses={fusionBonuses}
          completedChallenges={profile.completedChallenges}
          onFinishZone={handleCompleteZone}
          onClose={() => setActiveZoneId(null)}
        />
      )}

      {activeZoneId === 'campus-survival' && profile && (
        <CampusSurvivalGame
          fusionBonuses={fusionBonuses}
          onFinishZone={handleCompleteZone}
          onClose={() => setActiveZoneId(null)}
        />
      )}

      {activeZoneId === 'final-challenge' && profile && (
        <FinalChallengeModal
          profile={profile}
          fusionBonuses={fusionBonuses}
          onCompleteFinale={handleCompleteFinale}
          onReplayCampus={handleReplayCampus}
          onClose={() => setActiveZoneId(null)}
        />
      )}

      {/* Utility Modals */}
      {showProfileSetup && (
        <ProfileSetupModal
          onConfirm={handleCreateProfile}
          onCancel={() => setShowProfileSetup(false)}
        />
      )}

      {activeOverlay === 'fusion' && profile && (
        <SkillFusionModal
          skills={profile.skills}
          onClose={() => setActiveOverlay(null)}
        />
      )}

      {activeOverlay === 'leaderboard' && (
        <LeaderboardModal
          leaderboard={leaderboard}
          unlockedAchievements={profile?.achievements || []}
          onClose={() => setActiveOverlay(null)}
        />
      )}

      {activeOverlay === 'howto' && (
        <HowToPlayModal onClose={() => setActiveOverlay(null)} />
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
