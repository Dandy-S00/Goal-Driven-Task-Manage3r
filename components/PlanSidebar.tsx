import React from 'react';
import {
  CpuChipIcon,
  PlusIcon,
  TrashIcon,
  FlagIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';
import { Plan } from '../types';

interface PlanSidebarProps {
  plans: Plan[];
  activePlanId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
  providerName: string;
}

const planProgress = (plan: Plan): number => {
  if (plan.tasks.length === 0) return 0;
  const done = plan.tasks.filter((t) => t.status === 'completed').length;
  return Math.round((done / plan.tasks.length) * 100);
};

const PlanSidebar: React.FC<PlanSidebarProps> = ({
  plans,
  activePlanId,
  onSelect,
  onCreate,
  onDelete,
  onOpenSettings,
  providerName,
}) => {
  return (
    <aside className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col p-6 md:h-screen md:sticky md:top-0 shrink-0">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2.5 rounded-2xl shadow-xl shadow-indigo-100">
          <CpuChipIcon className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-800">Aura Task Engine</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Autonomous Goal Mapping
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={onCreate}
          className="flex-1 py-3.5 rounded-2xl font-bold text-sm bg-slate-900 text-white hover:bg-black transition-all active:scale-95 shadow-lg shadow-slate-200 flex items-center justify-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          New Plan
        </button>
        <button
          onClick={onOpenSettings}
          className="py-3.5 px-3.5 rounded-2xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-all active:scale-95"
          title="LLM Settings"
        >
          <Cog6ToothIcon className="w-5 h-5" />
        </button>
      </div>

      <button
        onClick={onOpenSettings}
        className="w-full mb-4 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all flex items-center gap-2 group"
      >
        <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
        <span className="text-[11px] font-bold text-slate-500 group-hover:text-indigo-600 truncate">
          {providerName}
        </span>
      </button>

      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-3 px-1">
        <FlagIcon className="w-3.5 h-3.5" />
        Your Plans
        <span className="ml-auto text-slate-300">{plans.length}</span>
      </div>

      <div className="flex-grow overflow-y-auto -mx-1 px-1 space-y-2">
        {plans.length === 0 ? (
          <p className="text-xs text-slate-400 leading-relaxed px-1 py-4">
            No plans yet. Create one to start mapping a goal into an actionable roadmap.
          </p>
        ) : (
          plans.map((plan) => {
            const progress = planProgress(plan);
            const isActive = plan.id === activePlanId;
            return (
              <button
                key={plan.id}
                onClick={() => onSelect(plan.id)}
                className={`group w-full text-left p-4 rounded-2xl border transition-all ${
                  isActive
                    ? 'border-indigo-300 bg-indigo-50/60 shadow-sm'
                    : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`text-sm font-bold leading-snug line-clamp-2 ${
                      isActive ? 'text-indigo-900' : 'text-slate-700'
                    }`}
                  >
                    {plan.goal.trim() || 'Untitled plan'}
                  </p>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(plan.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        onDelete(plan.id);
                      }
                    }}
                    aria-label="Delete plan"
                    className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all shrink-0 cursor-pointer"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-grow h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-slate-400 tabular-nums">
                    {progress}%
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};

export default PlanSidebar;
