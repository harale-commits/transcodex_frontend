import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_PREFERENCES, PREFS_STORAGE_KEY } from '@/lib/constants';
import type { UIPreferences } from '@/types/api';

interface PreferencesContextValue {
  preferences: UIPreferences;
  updatePreference: <K extends keyof UIPreferences>(key: K, value: UIPreferences[K]) => void;
  resetPreferences: () => void;
  newJobOpen: boolean;
  setNewJobOpen: (open: boolean) => void;
  openNewJobDialog: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function loadStoredPreferences(): UIPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UIPreferences>;
    return {
      compactEvents: Boolean(parsed?.compactEvents),
      autoScrollEvents:
        typeof parsed?.autoScrollEvents === 'boolean'
          ? parsed.autoScrollEvents
          : DEFAULT_PREFERENCES.autoScrollEvents,
      defaultJobStatus:
        typeof parsed?.defaultJobStatus === 'string'
          ? parsed.defaultJobStatus
          : DEFAULT_PREFERENCES.defaultJobStatus,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UIPreferences>(loadStoredPreferences);
  const [newJobOpen, setNewJobOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors
    }
  }, [preferences]);

  const updatePreference = useCallback(
    <K extends keyof UIPreferences>(key: K, value: UIPreferences[K]) => {
      setPreferences((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const openNewJobDialog = useCallback(() => {
    setNewJobOpen(true);
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        updatePreference,
        resetPreferences,
        newJobOpen,
        setNewJobOpen,
        openNewJobDialog,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used inside PreferencesProvider');
  }
  return ctx;
}
