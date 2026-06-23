import React from 'react';
import {
  QueueListIcon,
  SparklesIcon,
  GlobeAltIcon,
  LinkIcon,
  PlusIcon,
  RocketLaunchIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';
import { Plan, Task } from '../types';
import TaskCard from './TaskCard';

interface RoadmapViewProps {
  plan: Plan;
  onToggleTask: (id: string) => void;
  onUpdateTask: (
    id: string,
    patch: Partial<Pick<Task, 'title' | 'description' | 'category'>>
  ) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: () => void;
  onAddStep: (taskId: string, text: string) => void;
  onToggleStep: (taskId: string, stepId: string) => void;
  onDeleteStep: (taskId: string, stepId: string) => void;
}

const RoadmapView: React.FC<RoadmapViewProps> = ({
  plan,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  onAddTask,
  onAddStep,
  onToggleStep,
  onDeleteStep,
}) => {
  const { tasks, summary } = plan;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);
  const nextTask = tasks.find((t) => t.status !== 'completed');

  return (
    <div className="space-y-10">
      {summary && (summary.intent || summary.detectedApps.length > 0 || summary.resources.length > 0) && (
        <header className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
              <SparklesIcon className="w-32 h-32" />
            </div>
            <h3 className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-3">
              AI Context Synthesis
            </h3>
            <p className="text-2xl font-bold text-slate-800 leading-tight mb-6">
              {summary.intent || 'Plan ready.'}
            </p>
            <div className="flex flex-wrap gap-2">
              {summary.detectedApps.map((app, i) => (
                <span
                  key={i}
                  className="px-4 py-1.5 bg-slate-50 text-slate-600 text-xs font-bold rounded-full border border-slate-100 uppercase"
                >
                  {app}
                </span>
              ))}
            </div>
          </div>

          {summary.resources.length > 0 && (
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
              <div className="relative z-10">
                <h4 className="text-xs font-bold text-indigo-300 uppercase mb-6 flex items-center gap-2">
                  <GlobeAltIcon className="w-4 h-4" />
                  Recommended Resources
                </h4>
                <ul className="space-y-4">
                  {summary.resources.map((res, i) => (
                    <li key={i}>
                      <a
                        href={res.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 hover:text-indigo-300 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                          <LinkIcon className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium truncate">{res.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </header>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-7 space-y-6">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
                <QueueListIcon className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">
                Strategy Roadmap
              </h3>
            </div>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-slate-100">
              {completedCount} / {tasks.length} Done
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Progress
              </span>
              <span className="text-xs font-black text-indigo-600 tabular-nums">{progress}%</span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="space-y-4">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleTask={onToggleTask}
                onUpdateTask={onUpdateTask}
                onDeleteTask={onDeleteTask}
                onAddStep={onAddStep}
                onToggleStep={onToggleStep}
                onDeleteStep={onDeleteStep}
              />
            ))}

            <button
              onClick={onAddTask}
              className="w-full py-5 rounded-[2rem] border-2 border-dashed border-slate-200 text-slate-400 font-bold text-sm hover:border-indigo-300 hover:text-indigo-500 transition-all flex items-center justify-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Task
            </button>
          </div>
        </div>

        <div className="xl:col-span-5">
          <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-violet-900 p-8 md:p-10 rounded-[2.5rem] text-white shadow-2xl shadow-indigo-200 sticky top-8">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 backdrop-blur-md">
                <SparklesIcon className="w-3 h-3 text-indigo-300" />
                Next Best Action
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold leading-tight">
                {nextTask?.title || 'Roadmap Complete!'}
              </h2>
              <p className="text-indigo-100/80 mt-4 text-sm leading-relaxed">
                {nextTask
                  ? 'Focus on this step to gain momentum toward your goal.'
                  : "You've crushed your goal. Review and archive this strategy."}
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between bg-white/5 p-5 rounded-2xl border border-white/10">
                <div className="space-y-1">
                  <p className="text-xs text-indigo-300 font-bold uppercase tracking-widest">
                    Completion
                  </p>
                  <p className="text-sm font-medium">
                    {completedCount} of {tasks.length} tasks done
                  </p>
                </div>
                <CheckBadgeIcon className="w-10 h-10 text-indigo-400/50" />
              </div>

              <button
                onClick={() => nextTask && onToggleTask(nextTask.id)}
                disabled={!nextTask}
                className="w-full bg-white text-indigo-900 py-4 rounded-2xl font-black text-sm hover:bg-indigo-50 transition-all shadow-xl active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {nextTask ? 'Complete Next Step' : 'All Done'}
                <RocketLaunchIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoadmapView;
