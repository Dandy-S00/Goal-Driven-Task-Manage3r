import React, { useEffect, useRef, useState } from 'react';
import {
  XMarkIcon,
  EyeIcon,
  EyeSlashIcon,
  KeyIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { LLMSettings } from '../types';
import { LLM_PROVIDERS, getProvider } from '../llmProviders';

interface SettingsModalProps {
  isOpen: boolean;
  settings: LLMSettings;
  onSave: (settings: LLMSettings) => void;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<LLMSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const prevOpenRef = useRef(isOpen);

  useEffect(() => {
    const justOpened = isOpen && !prevOpenRef.current;
    prevOpenRef.current = isOpen;
    if (justOpened) {
      setDraft(settings);
      setShowKey(false);
      setSaved(false);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const provider = getProvider(draft.providerId);
  const isCustom = draft.providerId === 'custom';

  const handleProviderChange = (providerId: string) => {
    const p = getProvider(providerId);
    setDraft({
      ...draft,
      providerId,
      modelId: p?.defaultModel ?? '',
      customBaseUrl: providerId === 'custom' ? draft.customBaseUrl : '',
    });
    setSaved(false);
  };

  const handleSave = () => {
    onSave(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center">
              <KeyIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-800">LLM Settings</h2>
              <p className="text-xs text-slate-400">Choose your AI provider and model</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <XMarkIcon className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">
              Provider
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LLM_PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleProviderChange(p.id)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                    draft.providerId === p.id
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-100 text-slate-600 hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">
              Model
            </label>
            {isCustom ? (
              <input
                type="text"
                value={draft.modelId}
                onChange={(e) => { setDraft({ ...draft, modelId: e.target.value }); setSaved(false); }}
                placeholder="e.g. meta-llama/llama-3-70b"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all"
              />
            ) : (
              <select
                value={draft.modelId}
                onChange={(e) => { setDraft({ ...draft, modelId: e.target.value }); setSaved(false); }}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all appearance-none cursor-pointer"
              >
                {provider?.models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}{m.vision ? ' (Vision)' : ''}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">
              API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={draft.apiKey}
                onChange={(e) => { setDraft({ ...draft, apiKey: e.target.value }); setSaved(false); }}
                placeholder={`Paste your ${provider?.name ?? ''} API key`}
                className="w-full px-4 py-3 pr-12 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showKey ? (
                  <EyeSlashIcon className="w-4 h-4" />
                ) : (
                  <EyeIcon className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
              Stored locally in your browser. Never sent to any server except the provider's API.
            </p>
          </div>

          {isCustom && (
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">
                Base URL
              </label>
              <input
                type="text"
                value={draft.customBaseUrl}
                onChange={(e) => { setDraft({ ...draft, customBaseUrl: e.target.value }); setSaved(false); }}
                placeholder="e.g. https://api.together.xyz/v1"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all"
              />
              <p className="text-[10px] text-slate-400 mt-1.5">
                OpenAI-compatible endpoint. Must support /chat/completions.
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={!draft.apiKey.trim()}
              className={`flex-1 py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${
                !draft.apiKey.trim()
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : saved
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-white hover:bg-black shadow-lg shadow-slate-200'
              }`}
            >
              {saved ? (
                <>
                  <CheckCircleIcon className="w-5 h-5" />
                  Saved
                </>
              ) : (
                'Save Settings'
              )}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3.5 rounded-xl font-bold text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
