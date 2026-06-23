import React, { useRef } from 'react';
import {
  SparklesIcon,
  VideoCameraIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  PhotoIcon,
  BoltIcon,
} from '@heroicons/react/24/outline';
import { AnalysisStep } from '../types';

interface GoalComposerProps {
  goal: string;
  onGoalChange: (goal: string) => void;
  analysisStep: AnalysisStep;
  isPolicyBlocked: boolean;
  onScan: () => void;
  onGenerateTextOnly: () => void;
  onUpload: (file: File) => void;
}

const GoalComposer: React.FC<GoalComposerProps> = ({
  goal,
  onGoalChange,
  analysisStep,
  isPolicyBlocked,
  onScan,
  onGenerateTextOnly,
  onUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const busy = analysisStep === AnalysisStep.CAPTURING || analysisStep === AnalysisStep.ANALYZING;
  const disabled = !goal.trim() || busy;

  return (
    <section className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
      <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-[0.15em] mb-4">
        <SparklesIcon className="w-4 h-4" />
        Your Objective
      </label>
      <textarea
        value={goal}
        onChange={(e) => onGoalChange(e.target.value)}
        placeholder="Ex: 'Build a marketing landing page' or 'Prepare my tax returns'..."
        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl text-sm focus:ring-4 focus:ring-indigo-50 focus:border-indigo-300 transition-all outline-none resize-none h-32 leading-relaxed shadow-inner"
      />

      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <button
          onClick={onScan}
          disabled={disabled}
          className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg ${
            disabled
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-slate-900 text-white hover:bg-black shadow-slate-200'
          }`}
        >
          {busy ? (
            <>
              <ArrowPathIcon className="w-5 h-5 animate-spin" />
              {analysisStep === AnalysisStep.CAPTURING ? 'Capturing...' : 'AI is thinking...'}
            </>
          ) : (
            <>
              <VideoCameraIcon className="w-5 h-5" />
              Scan & Plan
            </>
          )}
        </button>
        <button
          onClick={onGenerateTextOnly}
          disabled={disabled}
          className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 border ${
            disabled
              ? 'border-slate-100 text-slate-400 cursor-not-allowed'
              : 'border-indigo-200 text-indigo-700 hover:bg-indigo-50'
          }`}
        >
          <BoltIcon className="w-5 h-5" />
          Plan Without Scan
        </button>
      </div>

      {isPolicyBlocked && (
        <div className="mt-5 p-5 bg-amber-50 rounded-3xl border border-amber-100">
          <div className="flex items-center gap-2 mb-2 text-amber-700">
            <ExclamationTriangleIcon className="w-5 h-5 shrink-0" />
            <h4 className="text-xs font-bold uppercase">Policy Restriction</h4>
          </div>
          <p className="text-xs text-amber-600 leading-relaxed mb-4">
            Your environment's security policy prevents automatic screen capture. Upload a
            screenshot manually, or use "Plan Without Scan".
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 bg-white border border-amber-200 text-amber-700 rounded-2xl text-xs font-bold hover:bg-amber-100 transition-colors flex items-center justify-center gap-2"
          >
            <PhotoIcon className="w-4 h-4" />
            Upload Screenshot
          </button>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
          e.target.value = '';
        }}
        accept="image/*"
        className="hidden"
      />
    </section>
  );
};

export default GoalComposer;
