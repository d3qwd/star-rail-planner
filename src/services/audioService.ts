// Star Rail Planner - Audio Service
// 管理音效、背景音樂、專注模式音頻

import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { SOUNDS, APP_CONFIG } from '@/constants';

// ============================================
// 音頻類型
// ============================================

type SoundCategory = 'ui' | 'notification' | 'music';

interface SoundAsset {
  key: string;
  uri: string;
  category: SoundCategory;
  volume: number;
  loop?: boolean;
}

interface PlayingSound {
  sound: Audio.Sound;
  key: string;
  category: SoundCategory;
}

// ============================================
// 音效服務類別
// ============================================

class AudioService {
  private sounds: Map<string, Audio.Sound> = new Map();
  private playingSounds: Map<string, PlayingSound> = new Map();
  private musicVolume = 0.5;
  private sfxVolume = 0.7;
  private uiVolume = 0.5;
  private enabled = true;
  private currentMusic: string | null = null;
  private initialized = false;

  // --------------------------------------------
  // 初始化音頻模式
  // --------------------------------------------
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
      this.initialized = true;
      console.log('Audio service initialized');
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  // --------------------------------------------
  // 設定音量
  // --------------------------------------------
  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.currentMusic) {
      this.setSoundVolume(this.currentMusic, this.musicVolume);
    }
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  setUiVolume(volume: number): void {
    this.uiVolume = Math.max(0, Math.min(1, volume));
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAll();
    }
  }

  // --------------------------------------------
  // 載入音效
  // --------------------------------------------
  async loadSound(key: string, uri: string, category: SoundCategory = 'sfx'): Promise<void> {
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: false, isLooping: false, volume: this.getCategoryVolume(category) },
        this.onPlaybackStatusUpdate(key)
      );
      this.sounds.set(key, sound);
    } catch (error) {
      console.error(`Failed to load sound ${key}:`, error);
    }
  }

  // --------------------------------------------
  // 批量載入音效
  // --------------------------------------------
  async loadAllSounds(assets: Record<string, string>): Promise<void> {
    const promises = Object.entries(assets).map(([key, uri]) => {
      const category = key.startsWith('ui_') ? 'ui' :
                       key.startsWith('notification_') ? 'notification' : 'music';
      return this.loadSound(key, uri, category);
    });
    await Promise.allSettled(promises);
  }

  // --------------------------------------------
  // 播放音效
  // --------------------------------------------
  async playSound(key: string, options?: { volume?: number; loop?: boolean }): Promise<void> {
    if (!this.enabled) return;

    const sound = this.sounds.get(key);
    if (!sound) {
      console.warn(`Sound not loaded: ${key}`);
      return;
    }

    try {
      await sound.replayAsync();
      const volume = options?.volume ?? this.getCategoryVolume(
        key.startsWith('ui_') ? 'ui' : key.startsWith('notification_') ? 'notification' : 'music'
      );
      await sound.setVolumeAsync(volume);
      await sound.setIsLoopingAsync(options?.loop ?? false);

      this.playingSounds.set(key, { sound, key, category: 'sfx' });
    } catch (error) {
      console.error(`Failed to play sound ${key}:`, error);
    }
  }

  // --------------------------------------------
  // 播放 UI 音效
  // --------------------------------------------
  async playUiSound(soundKey: keyof typeof SOUNDS.ui): Promise<void> {
    await this.playSound(SOUNDS.ui[soundKey], { volume: this.uiVolume });
  }

  // --------------------------------------------
  // 播放通知音效
  // --------------------------------------------
  async playNotificationSound(soundKey: keyof typeof SOUNDS.notification): Promise<void> {
    await this.playSound(SOUNDS.notification[soundKey], { volume: this.sfxVolume });
  }

  // --------------------------------------------
  // 播放背景音樂
  // --------------------------------------------
  async playMusic(musicKey: keyof typeof SOUNDS.music, options?: { fadeIn?: boolean; loop?: boolean }): Promise<void> {
    if (!this.enabled) return;

    // 停止當前音樂
    if (this.currentMusic) {
      await this.stopMusic({ fadeOut: options?.fadeIn });
    }

    const key = SOUNDS.music[musicKey];
    const sound = this.sounds.get(key);

    if (!sound) {
      console.warn(`Music not loaded: ${key}`);
      return;
    }

    try {
      await sound.replayAsync();
      await sound.setIsLoopingAsync(options?.loop ?? true);

      if (options?.fadeIn) {
        await sound.setVolumeAsync(0);
        this.fadeVolume(sound, 0, this.musicVolume, 1000);
      } else {
        await sound.setVolumeAsync(this.musicVolume);
      }

      this.currentMusic = key;
      this.playingSounds.set(key, { sound, key, category: 'music' });
    } catch (error) {
      console.error(`Failed to play music ${key}:`, error);
    }
  }

  // --------------------------------------------
  // 停止背景音樂
  // --------------------------------------------
  async stopMusic(options?: { fadeOut?: boolean }): Promise<void> {
    if (!this.currentMusic) return;

    const sound = this.sounds.get(this.currentMusic);
    if (!sound) return;

    try {
      if (options?.fadeOut) {
        await this.fadeVolume(sound, this.musicVolume, 0, 1000);
      }
      await sound.stopAsync();
      this.playingSounds.delete(this.currentMusic);
      this.currentMusic = null;
    } catch (error) {
      console.error('Failed to stop music:', error);
    }
  }

  // --------------------------------------------
  // 暫停/恢復音樂
  // --------------------------------------------
  async pauseMusic(): Promise<void> {
    if (!this.currentMusic) return;
    const sound = this.sounds.get(this.currentMusic);
    if (sound) await sound.pauseAsync();
  }

  async resumeMusic(): Promise<void> {
    if (!this.currentMusic) return;
    const sound = this.sounds.get(this.currentMusic);
    if (sound) await sound.playAsync();
  }

  // --------------------------------------------
  // 停止特定音效
  // --------------------------------------------
  async stopSound(key: string): Promise<void> {
    const sound = this.sounds.get(key);
    if (sound) {
      await sound.stopAsync();
      this.playingSounds.delete(key);
    }
  }

  // --------------------------------------------
  // 停止所有音效
  // --------------------------------------------
  async stopAll(): Promise<void> {
    const promises: Promise<void>[] = [];
    for (const [key, { sound }] of this.playingSounds) {
      promises.push(sound.stopAsync());
    }
    await Promise.all(promises);
    this.playingSounds.clear();
    this.currentMusic = null;
  }

  // --------------------------------------------
  // 設置音效音量
  // --------------------------------------------
  private async setSoundVolume(key: string, volume: number): Promise<void> {
    const sound = this.sounds.get(key);
    if (sound) await sound.setVolumeAsync(volume);
  }

  // --------------------------------------------
  // 獲取類別音量
  // --------------------------------------------
  private getCategoryVolume(category: SoundCategory): number {
    switch (category) {
      case 'music': return this.musicVolume;
      case 'notification': return this.sfxVolume;
      case 'ui': return this.uiVolume;
    }
  }

  // --------------------------------------------
  // 淡入淡出音量
  // --------------------------------------------
  private async fadeVolume(sound: Audio.Sound, from: number, to: number, duration: number): Promise<void> {
    const steps = 20;
    const stepDuration = duration / steps;
    const stepSize = (to - from) / steps;

    for (let i = 0; i <= steps; i++) {
      const volume = from + stepSize * i;
      await sound.setVolumeAsync(Math.max(0, Math.min(1, volume)));
      await new Promise(resolve => setTimeout(resolve, stepDuration));
    }
  }

  // --------------------------------------------
  // 播放狀態更新回調
  // --------------------------------------------
  private onPlaybackStatusUpdate(key: string) {
    return (status: Audio.PlaybackStatus) => {
      if (status.didJustFinish && !status.isLooping) {
        this.playingSounds.delete(key);
      }
      if (status.error) {
        console.error(`Playback error for ${key}:`, status.error);
        this.playingSounds.delete(key);
      }
    };
  }

  // --------------------------------------------
  // 卸載音效
  // --------------------------------------------
  async unloadSound(key: string): Promise<void> {
    const sound = this.sounds.get(key);
    if (sound) {
      await sound.unloadAsync();
      this.sounds.delete(key);
      this.playingSounds.delete(key);
      if (this.currentMusic === key) this.currentMusic = null;
    }
  }

  // --------------------------------------------
  // 卸載所有
  // --------------------------------------------
  async unloadAll(): Promise<void> {
    await this.stopAll();
    for (const [key, sound] of this.sounds) {
      await sound.unloadAsync();
    }
    this.sounds.clear();
  }

  // --------------------------------------------
  // 獲取狀態
  // --------------------------------------------
  getStatus() {
    return {
      enabled: this.enabled,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      uiVolume: this.uiVolume,
      currentMusic: this.currentMusic,
      loadedSounds: Array.from(this.sounds.keys()),
      playingSounds: Array.from(this.playingSounds.keys()),
    };
  }
}

// ============================================
// 單例導出
// ============================================

export const audioService = new AudioService();

// ============================================
// React Hook
// ============================================

import { useEffect, useCallback } from 'react';
import { useUIStore } from '@/stores/uiStore';

export const useAudio = () => {
  const { preferences } = useUIStore();

  const initialize = useCallback(async () => {
    await audioService.initialize();
    audioService.setEnabled(preferences.uiSoundsEnabled);
    audioService.setUiVolume(preferences.uiSoundVolume);
    audioService.setMusicVolume(preferences.focusMusicEnabled ? 0.5 : 0);
  }, [preferences.uiSoundsEnabled, preferences.uiSoundVolume, preferences.focusMusicEnabled]);

  const playUi = useCallback(async (key: keyof typeof SOUNDS.ui) => {
    if (preferences.uiSoundsEnabled) {
      await audioService.playUiSound(key);
    }
  }, [preferences.uiSoundsEnabled]);

  const playMusic = useCallback(async (key: keyof typeof SOUNDS.music) => {
    if (preferences.focusMusicEnabled) {
      await audioService.playMusic(key, { fadeIn: true, loop: true });
    }
  }, [preferences.focusMusicEnabled]);

  const stopMusic = useCallback(async () => {
    await audioService.stopMusic({ fadeOut: true });
  }, []);

  const setVolumes = useCallback(() => {
    audioService.setUiVolume(preferences.uiSoundVolume);
    audioService.setMusicVolume(preferences.focusMusicEnabled ? 0.5 : 0);
    audioService.setEnabled(preferences.uiSoundsEnabled);
  }, [preferences.uiSoundVolume, preferences.focusMusicEnabled, preferences.uiSoundsEnabled]);

  return {
    initialize,
    playUi,
    playMusic,
    stopMusic,
    setVolumes,
    // 直接訪問服務
    service: audioService,
  };
};

// ============================================
// 預載入常用音效 Hook
// ============================================

export const usePreloadSounds = () => {
  useEffect(() => {
    const preload = async () => {
      // 這裡需要實際的音效檔案 URI
      // 範例結構，實際使用時替換為真實路徑
      const soundAssets: Record<string, string> = {
        // UI 音效
        [SOUNDS.ui.buttonTap]: require('@/assets/sounds/ui_button_tap.mp3'),
        [SOUNDS.ui.switchTab]: require('@/assets/sounds/ui_switch_tab.mp3'),
        [SOUNDS.ui.success]: require('@/assets/sounds/ui_success.mp3'),
        [SOUNDS.ui.error]: require('@/assets/sounds/ui_error.mp3'),
        [SOUNDS.ui.notification]: require('@/assets/sounds/ui_notification.mp3'),
        // 通知音效
        [SOUNDS.notification.default]: require('@/assets/sounds/notification_default.mp3'),
        [SOUNDS.notification.urgent]: require('@/assets/sounds/notification_urgent.mp3'),
        [SOUNDS.notification.achievement]: require('@/assets/sounds/notification_achievement.mp3'),
        // 背景音樂 (使用遠端或本地檔案)
      };

      await audioService.loadAllSounds(soundAssets);
    };

    preload().catch(console.error);
  }, []);
};

// ============================================
// 專注模式音頻控制
// ============================================

export const useFocusAudio = () => {
  const playFocusMusic = useCallback(async (track: keyof typeof SOUNDS.music = 'focusTheme') => {
    await audioService.playMusic(track, { fadeIn: true, loop: true });
  }, []);

  const stopFocusMusic = useCallback(async () => {
    await audioService.stopMusic({ fadeOut: true });
  }, []);

  const playTimerTick = useCallback(async () => {
    await audioService.playUiSound('buttonTap');
  }, []);

  const playTimerComplete = useCallback(async () => {
    await audioService.playNotificationSound('achievement');
  }, []);

  return {
    playFocusMusic,
    stopFocusMusic,
    playTimerTick,
    playTimerComplete,
  };
};