import { useCallback, useState } from 'react';
import { LLMSettings } from './types';
import { loadSettings, saveSettings } from './storage';

export const useSettings = () => {
  const [settings, setSettingsState] = useState<LLMSettings>(loadSettings);
  const [isOpen, setIsOpen] = useState(false);

  const updateSettings = useCallback((next: LLMSettings) => {
    setSettingsState(next);
    saveSettings(next);
  }, []);

  const openSettings = useCallback(() => setIsOpen(true), []);
  const closeSettings = useCallback(() => setIsOpen(false), []);

  return { settings, updateSettings, isOpen, openSettings, closeSettings };
};
