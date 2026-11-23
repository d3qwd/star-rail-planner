import { ReactNode, useMemo } from 'react';
import { Appearance, ColorSchemeName, useColorScheme } from 'react-native';
import { NativeWindStyleSheet } from 'nativewind';
import { useUIStore } from '@/stores/uiStore';

type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = require('react').createContext<ThemeContextValue | null>(null);

export const useTheme = () => {
  const context = require('react').useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
  theme?: Theme;
}

export function ThemeProvider({ children, theme: initialTheme = 'dark' }: ThemeProviderProps) {
  const { themeMode, setThemeMode, resolvedTheme, themeColors } = useUIStore();
  const systemColorScheme = useColorScheme();

  const theme = useMemo(() => {
    if (themeMode === 'auto') {
      return systemColorScheme || 'dark';
    }
    return themeMode;
  }, [themeMode, systemColorScheme]);

  const toggleTheme = () => {
    const modes: Theme[] = ['light', 'dark', 'auto'];
    const currentIndex = modes.indexOf(themeMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setThemeMode(nextMode);
  };

  const setTheme = (newTheme: Theme) => {
    setThemeMode(newTheme);
  };

  // Update NativeWind stylesheet when theme changes
  useMemo(() => {
    NativeWindStyleSheet.setStyleSheet({
      ...NativeWindStyleSheet.styleSheet,
      theme: themeColors,
    });
  }, [themeColors]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}