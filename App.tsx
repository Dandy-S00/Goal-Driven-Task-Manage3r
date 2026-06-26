import React, { useEffect, useState } from 'react';
import { RocketLaunchIcon } from '@heroicons/react/24/outline';
import { AnalysisStep } from './types';
import { generatePlan } from './llmService';
import { getProvider } from './llmProviders';
import { usePlans } from './usePlans';
import { useSettings } from './useSettings';
import PlanSidebar from './components/PlanSidebar';
import GoalComposer from './components/GoalComposer';
import RoadmapView from './components/RoadmapView';
import SettingsModal from './components/SettingsModal';

const App: React.FC = () => {
  const {
    plans,
    activePlan,
    activePlanId,
    createPlan,
    selectPlan,
    deletePlan,
    setGoal,
    applyGeneratedPlan,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addStep,
    toggleStep,
    deleteStep,
  } = usePlans();

  const { settings, updateSettings, isOpen: settingsOpen, openSettings, closeSettings } = useSettings();

  const [analysisStep, setAnalysisStep] = useState<AnalysisStep>(AnalysisStep.IDLE);
  const [isPolicyBlocked, setIsPolicyBlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAnalysisStep(AnalysisStep.IDLE);
    setIsPolicyBlocked(false);
    setError(null);
  }, [activePlanId]);

  const performAnalysis = async (screenshotBase64?: string) => {
    if (!activePlan?.goal.trim()) return;
    const targetPlanId = activePlan.id;
    const goal = activePlan.goal;
    setAnalysisStep(AnalysisStep.ANALYZING);
    setError(null);
    try {
      const result = await generatePlan(settings, goal, screenshotBase64);
      applyGeneratedPlan(result.tasks, result.summary, targetPlanId);
      setAnalysisStep(AnalysisStep.READY);
      setIsPolicyBlocked(false);
    } catch (err) {
      console.error('Analysis failed:', err);
      setAnalysisStep(AnalysisStep.IDLE);
      setError(err instanceof Error ? err.message : 'AI analysis failed. Check your network or API key.');
    }
  };

  const captureAndAnalyze = async () => {
    if (!activePlan?.goal.trim()) return;
    setAnalysisStep(AnalysisStep.CAPTURING);
    setIsPolicyBlocked(false);
    setError(null);

    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor' },
        audio: false,
      });

      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();
      await new Promise((r) => setTimeout(r, 500));

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);

      const screenshotBase64 = canvas.toDataURL('image/png').split(',')[1];
      stream.getTracks().forEach((track) => track.stop());
      stream = null;

      await performAnalysis(screenshotBase64);
    } catch (err) {
      console.error('Capture failed:', err);
      const message = err instanceof Error ? err.message : '';
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || message.includes('disallowed by permissions policy')) {
        setIsPolicyBlocked(true);
        setAnalysisStep(AnalysisStep.IDLE);
      } else {
        setAnalysisStep(AnalysisStep.IDLE);
        setError('Could not capture screen. Grant permissions or use "Plan Without Scan".');
      }
    } finally {
      stream?.getTracks().forEach((track) => track.stop());
    }
  };

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      await performAnalysis(base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 selection:bg-indigo-100">
      <PlanSidebar
        plans={plans}
        activePlanId={activePlanId}
        onSelect={selectPlan}
        onCreate={() => createPlan()}
        onDelete={deletePlan}
        onOpenSettings={openSettings}
        providerName={getProvider(settings.providerId)?.name ?? settings.providerId}
      />

      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onSave={updateSettings}
        onClose={closeSettings}
      />

      <main className="flex-grow p-5 md:p-10 overflow-y-auto max-h-screen">
        {!activePlan ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-24">
            <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 flex items-center justify-center mb-8">
              <RocketLaunchIcon className="w-10 h-10 text-indigo-600" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Zero configuration. Total focus.
            </h2>
            <p className="text-slate-500 leading-relaxed mb-8">
              Create a plan, enter your goal, and let Aura break it into a customized roadmap. Your
              plans are saved automatically on this device.
            </p>
            <button
              onClick={() => createPlan()}
              className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all active:scale-95 shadow-xl shadow-slate-200"
            >
              Create Your First Plan
            </button>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-8 pb-20">
            <GoalComposer
              goal={activePlan.goal}
              onGoalChange={setGoal}
              analysisStep={analysisStep}
              isPolicyBlocked={isPolicyBlocked}
              onScan={captureAndAnalyze}
              onGenerateTextOnly={() => performAnalysis()}
              onUpload={handleUpload}
            />

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-sm text-rose-600 font-medium">
                {error}
              </div>
            )}

            {activePlan.tasks.length > 0 ? (
              <RoadmapView
                plan={activePlan}
                onToggleTask={toggleTask}
                onUpdateTask={updateTask}
                onDeleteTask={deleteTask}
                onAddTask={addTask}
                onAddStep={addStep}
                onToggleStep={toggleStep}
                onDeleteStep={deleteStep}
              />
            ) : (
              <div className="text-center py-16 px-6 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                <p className="text-slate-500 leading-relaxed mb-6 max-w-md mx-auto">
                  No tasks yet. Generate a roadmap from your goal above, or build one manually.
                </p>
                <button
                  onClick={addTask}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 transition-all active:scale-95"
                >
                  Add a Task Manually
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
