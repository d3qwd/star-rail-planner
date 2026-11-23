import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, addWeeks, addMonths, startOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

interface CalendarState {
  currentDate: Date;
  viewMode: 'day' | 'week' | 'month';
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;

  setCurrentDate: (date: Date) => void;
  goToToday: () => void;
  goToPrev: () => void;
  goToNext: () => void;
  goToDate: (date: Date) => void;
  setViewMode: (mode: 'day' | 'week' | 'month') => void;
  setWeekStartsOn: (day: 0 | 1 | 2 | 3 | 4 | 5 | 6) => void;
}

export const useCalendar = create<CalendarState>()(
  persist(
    (set, get) => ({
      currentDate: new Date(),
      viewMode: 'day',
      weekStartsOn: 1,

      setCurrentDate: (date: Date) => set({ currentDate: startOfDay(date) }),

      goToToday: () => set({ currentDate: startOfDay(new Date()) }),

      goToPrev: () => {
        const { currentDate, viewMode } = get();
        let newDate: Date;
        switch (viewMode) {
          case 'day':
            newDate = addDays(currentDate, -1);
            break;
          case 'week':
            newDate = addWeeks(currentDate, -1);
            break;
          case 'month':
            newDate = addMonths(currentDate, -1);
            break;
        }
        set({ currentDate: startOfDay(newDate!) });
      },

      goToNext: () => {
        const { currentDate, viewMode } = get();
        let newDate: Date;
        switch (viewMode) {
          case 'day':
            newDate = addDays(currentDate, 1);
            break;
          case 'week':
            newDate = addWeeks(currentDate, 1);
            break;
          case 'month':
            newDate = addMonths(currentDate, 1);
            break;
        }
        set({ currentDate: startOfDay(newDate!) });
      },

      goToDate: (date: Date) => set({ currentDate: startOfDay(date) }),

      setViewMode: (mode: 'day' | 'week' | 'month') => set({ viewMode: mode }),

      setWeekStartsOn: (day: 0 | 1 | 2 | 3 | 4 | 5 | 6) => set({ weekStartsOn: day }),
    }),
    {
      name: 'calendar-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        viewMode: state.viewMode,
        weekStartsOn: state.weekStartsOn,
      }),
    }
  )
);