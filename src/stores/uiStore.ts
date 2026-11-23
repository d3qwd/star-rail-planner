// Star Rail Planner - UI Store
// 管理 UI 狀態、主題、偏好設定

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '@/services/database';
import type { UserPreferences, ThemeMode, ViewMode, PathType } from '@/types';
import { DEFAULT_PREFERENCES, PATH_COLORS } from '@/constants';

// ============================================
// 主題相關類型
// ============================================

interface ThemeColors {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  background: string;
  card: string;
  elevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  destruction: string;
  preservation: string;
  hunt: string;
  erudition: string;
  harmony: string;
  nihility: string;
  abundance: string;
}

const LIGHT_THEME: ThemeColors = {
  primary: '#0099CC',
  primaryDark: '#0077AA',
  primaryLight: '#33BBEE',
  secondary: '#CCAA00',
  background: '#F0F4FA',
  card: '#FFFFFF',
  elevated: '#FFFFFF',
  border: '#D0D8E8',
  textPrimary: '#1A2234',
  textSecondary: '#4A5A7A',
  textMuted: '#8A9AB0',
  destruction: '#CC0033',
  preservation: '#CC9900',
  hunt: '#009966',
  erudition: '#6644CC',
  harmony: '#CC6600',
  nihility: '#9900CC',
  abundance: '#00CC99',
};

const DARK_THEME: ThemeColors = {
  primary: '#00D4FF',
  primaryDark: '#0099CC',
  primaryLight: '#66E0FF',
  secondary: '#FFD700',
  background: '#0A0E17',
  card: '#121826',
  elevated: '#1A2234',
  border: '#2A3448',
  textPrimary: '#FFFFFF',
  textSecondary: '#A0B0D0',
  textMuted: '#607090',
  destruction: '#FF3366',
  preservation: '#FFCC00',
  hunt: '#00CC99',
  erudition: '#9966FF',
  harmony: '#FF9933',
  nihility: '#CC33FF',
  abundance: '#00FFCC',
};

// ============================================
// Store 狀態介面
// ============================================

interface UIState {
  // 偏好設定
  preferences: UserPreferences;

  // 當前主題
  themeMode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  themeColors: ThemeColors;

  // 角色主題
  currentCharacter: string;
  characterColor: string;

  // UI 狀態
  isLoading: boolean;
  isSidebarOpen: boolean;
  isModalOpen: boolean;
  modalContent: string | null;
  activeTab: string;

  // 導航歷史
  navigationHistory: string[];

  // 通知權限狀態
  notificationPermission: 'granted' | 'denied' | 'undetermined';

  // 裝置資訊
  deviceWidth: number;
  deviceHeight: number;
  isTablet: boolean;
  orientation: 'portrait' | 'landscape';

  // 無障礙
  reduceMotion: boolean;
  highContrast: boolean;
  fontScale: number;

  // ============================================
  // Actions
  // ============================================

  // 偏好設定
  loadPreferences: () => Promise<void>;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<void>;
  resetPreferences: () => Promise<void>;

  // 主題
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  resolveTheme: () => 'light' | 'dark';

  // 角色主題
  setCurrentCharacter: (characterId: string) => void;
  getCharacterTheme: (characterId: string) => { primary: string; glow: string };

  // UI 狀態
  setLoading: (loading: boolean) => void;
  toggleSidebar: () => void;
  openModal: (content: string) => void;
  closeModal: () => void;
  setActiveTab: (tab: string) => void;

  // 導航
  pushNavigation: (route: string) => void;
  popNavigation: () => string | undefined;
  clearNavigationHistory: () => void;

  // 通知權限
  setNotificationPermission: (status: 'granted' | 'denied' | 'undetermined') => void;

  // 裝置資訊
  setDeviceInfo: (info: { width: number; height: number; orientation: 'portrait' | 'landscape' }) => void;

  // 無障礙
  setReduceMotion: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setFontScale: (scale: number) => void;

  // 工具
  getPathColor: (path: PathType) => string;
  getSemanticColor: (type: 'success' | 'warning' | 'error' | 'info') => string;
}

// ============================================
// Store 實作
// ============================================

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      // 初始狀態
      preferences: DEFAULT_PREFERENCES,
      themeMode: 'dark',
      resolvedTheme: 'dark',
      themeColors: DARK_THEME,
      currentCharacter: 'trailblazer_destruction',
      characterColor: PATH_COLORS.destruction,
      isLoading: false,
      isSidebarOpen: false,
      isModalOpen: false,
      modalContent: null,
      activeTab: 'calendar',
      navigationHistory: [],
      notificationPermission: 'undetermined',
      deviceWidth: 390,
      deviceHeight: 844,
      isTablet: false,
      orientation: 'portrait',
      reduceMotion: false,
      highContrast: false,
      fontScale: 1.0,

      // --------------------------------------------
      // 載入偏好設定
      // --------------------------------------------
      loadPreferences: async () => {
        try {
          const stored = await db.preferences.get();
          if (stored) {
            set({ preferences: { ...DEFAULT_PREFERENCES, ...stored } });
          }
          // 解析主題
          get().resolveTheme();
        } catch (error) {
          console.error('Failed to load preferences:', error);
        }
      },

      // --------------------------------------------
      // 更新偏好設定
      // --------------------------------------------
      updatePreferences: async (updates: Partial<UserPreferences>) => {
        const newPreferences = { ...get().preferences, ...updates, updatedAt: new Date().toISOString() };
        await db.preferences.set(newPreferences);
        set({ preferences: newPreferences });

        // 如果主題模式變更，重新解析
        if (updates.themeMode) {
          get().resolveTheme();
        }
        // 如果角色變更，更新角色主題色
        if (updates.selectedCharacter) {
          get().setCurrentCharacter(updates.selectedCharacter);
        }
      },

      // --------------------------------------------
      // 重置偏好設定
      // --------------------------------------------
      resetPreferences: async () => {
        await db.preferences.set(DEFAULT_PREFERENCES);
        set({ preferences: DEFAULT_PREFERENCES });
        get().resolveTheme();
      },

      // --------------------------------------------
      // 設定主題模式
      // --------------------------------------------
      setThemeMode: (mode: ThemeMode) => {
        set({ themeMode: mode });
        get().resolveTheme();
      },

      // --------------------------------------------
      // 切換主題
      // --------------------------------------------
      toggleTheme: () => {
        const { themeMode } = get();
        const newMode = themeMode === 'light' ? 'dark' : themeMode === 'dark' ? 'auto' : 'light';
        set({ themeMode: newMode });
        get().resolveTheme();
      },

      // --------------------------------------------
      // 解析實際主題
      // --------------------------------------------
      resolveTheme: () => {
        const { themeMode, preferences } = get();
        let resolved: 'light' | 'dark';

        if (themeMode === 'auto') {
          // 這裡應該檢查系統主題，簡化為預設 dark
          resolved = 'dark';
        } else {
          resolved = themeMode;
        }

        const colors = resolved === 'light' ? LIGHT_THEME : DARK_THEME;
        set({ resolvedTheme: resolved, themeColors: colors });
        return resolved;
      },

      // --------------------------------------------
      // 設定當前角色
      // --------------------------------------------
      setCurrentCharacter: (characterId: string) => {
        const { preferences } = get();
        const path = preferences.selectedCharacter === characterId
          ? 'destruction' // 簡化：實際應從角色資料獲取
          : 'erudition';

        set({
          currentCharacter: characterId,
          characterColor: PATH_COLORS[path as keyof typeof PATH_COLORS] || PATH_COLORS.erudition,
        });
      },

      // --------------------------------------------
      // 獲取角色主題色
      // --------------------------------------------
      getCharacterTheme: (characterId: string) => {
        // 實際應從角色資料庫查詢
        return {
          primary: PATH_COLORS.destruction,
          glow: `rgba(255, 51, 102, 0.4)`,
        };
      },

      // --------------------------------------------
      // UI 狀態
      // --------------------------------------------
      setLoading: (loading: boolean) => set({ isLoading: loading }),

      toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),

      openModal: (content: string) => set({ isModalOpen: true, modalContent: content }),

      closeModal: () => set({ isModalOpen: false, modalContent: null }),

      setActiveTab: (tab: string) => set({ activeTab: tab }),

      // --------------------------------------------
      // 導航歷史
      // --------------------------------------------
      pushNavigation: (route: string) => set(state => ({
        navigationHistory: [...state.navigationHistory, route],
      })),

      popNavigation: () => {
        const history = get().navigationHistory;
        if (history.length === 0) return undefined;
        const popped = history[history.length - 1];
        set({ navigationHistory: history.slice(0, -1) });
        return popped;
      },

      clearNavigationHistory: () => set({ navigationHistory: [] }),

      // --------------------------------------------
      // 通知權限
      // --------------------------------------------
      setNotificationPermission: (status: 'granted' | 'denied' | 'undetermined') =>
        set({ notificationPermission: status }),

      // --------------------------------------------
      // 裝置資訊
      // --------------------------------------------
      setDeviceInfo: (info: { width: number; height: number; orientation: 'portrait' | 'landscape' }) =>
        set({
          deviceWidth: info.width,
          deviceHeight: info.height,
          orientation: info.orientation,
          isTablet: Math.min(info.width, info.height) >= 600,
        }),

      // --------------------------------------------
      // 無障礙
      // --------------------------------------------
      setReduceMotion: (enabled: boolean) => set({ reduceMotion: enabled }),
      setHighContrast: (enabled: boolean) => set({ highContrast: enabled }),
      setFontScale: (scale: number) => set({ fontScale: Math.max(0.8, Math.min(1.5, scale)) }),

      // --------------------------------------------
      // 工具方法
      // --------------------------------------------
      getPathColor: (path: PathType) => PATH_COLORS[path] || '#00D4FF',

      getSemanticColor: (type: 'success' | 'warning' | 'error' | 'info') => {
        const { themeColors } = get();
        switch (type) {
          case 'success': return themeColors.hunt;
          case 'warning': return themeColors.preservation;
          case 'error': return themeColors.destruction;
          case 'info': return themeColors.primary;
        }
      },
    }),
    {
      name: 'ui-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // 持久化偏好設定和 UI 狀態
        preferences: state.preferences,
        themeMode: state.themeMode,
        currentCharacter: state.currentCharacter,
        reduceMotion: state.reduceMotion,
        highContrast: state.highContrast,
        fontScale: state.fontScale,
      }),
    }
  )
);

// ============================================
// 選擇器 Hooks
// ============================================

export const usePreferences = () => useUIStore(state => state.preferences);
export const useThemeMode = () => useUIStore(state => state.themeMode);
export const useResolvedTheme = () => useUIStore(state => state.resolvedTheme);
export const useThemeColors = () => useUIStore(state => state.themeColors);
export const useCurrentCharacter = () => useUIStore(state => state.currentCharacter);
export const useCharacterColor = () => useUIStore(state => state.characterColor);
export const useUILoading = () => useUIStore(state => state.isLoading);
export const useSidebarOpen = () => useUIStore(state => state.isSidebarOpen);
export const useModalState = () => useUIStore(state => ({
  isOpen: state.isModalOpen,
  content: state.modalContent,
}));
export const useActiveTab = () => useUIStore(state => state.activeTab);
export const useNotificationPermission = () => useUIStore(state => state.notificationPermission);
export const useDeviceInfo = () => useUIStore(state => ({
  width: state.deviceWidth,
  height: state.deviceHeight,
  isTablet: state.isTablet,
  orientation: state.orientation,
}));
export const useAccessibility = () => useUIStore(state => ({
  reduceMotion: state.reduceMotion,
  highContrast: state.highContrast,
  fontScale: state.fontScale,
}));

export const useUIActions = () => useUIStore(state => ({
  loadPreferences: state.loadPreferences,
  updatePreferences: state.updatePreferences,
  resetPreferences: state.resetPreferences,
  setThemeMode: state.setThemeMode,
  toggleTheme: state.toggleTheme,
  setCurrentCharacter: state.setCurrentCharacter,
  setLoading: state.setLoading,
  toggleSidebar: state.toggleSidebar,
  openModal: state.openModal,
  closeModal: state.closeModal,
  setActiveTab: state.setActiveTab,
  setNotificationPermission: state.setNotificationPermission,
  setDeviceInfo: state.setDeviceInfo,
  setReduceMotion: state.setReduceMotion,
  setHighContrast: state.setHighContrast,
  setFontScale: state.setFontScale,
  getPathColor: state.getPathColor,
  getSemanticColor: state.getSemanticColor,
}));