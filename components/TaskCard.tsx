import React, { useState } from 'react';
import {
  CheckCircleIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onToggleTask: (id: string) => void;
  onUpdateTask: (
    id: string,
    patch: Partial<Pick<Task, 'title' | 'description' | 'category'>>
  ) => void;
  onDeleteTask: (id: string) => void;
  onAddStep: (taskId: string, text: string) => void;
  onToggleStep: (taskId: string, stepId: string) => void;
  onDeleteStep: (taskId: string, stepId: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  onAddStep,
  onToggleStep,
  onDeleteStep,
}) => {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [category, setCategory] = useState(task.category);
  const [newStep, setNewStep] = useState('');

  const completed = task.status === 'completed';

  const startEditing = () => {
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setEditing(true);
  };

  const saveEditing = () => {
    onUpdateTask(task.id, {
      title: title.trim() || 'Untitled task',
      description: description.trim(),
      category: category.trim() || 'Custom',
    });
    setEditing(false);
  };

  const submitStep = () => {
    onAddStep(task.id, newStep);
    setNewStep('');
  };

  return (
    <div
      className={`group bg-white p-6 rounded-[2rem] border transition-all duration-300 ${
        completed
          ? 'border-emerald-100 opacity-70'
          : task.status === 'in-progress'
          ? 'border-indigo-200 shadow-sm'
          : 'border-slate-100 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40'
      }`}
    >
      <div className="flex items-start gap-5">
        <button
          onClick={() => onToggleTask(task.id)}
          aria-label={completed ? 'Mark task pending' : 'Mark task complete'}
          className={`mt-1 w-8 h-8 rounded-2xl flex items-center justify-center border-2 transition-all active:scale-90 shrink-0 ${
            completed
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : 'border-slate-200 hover:border-indigo-400 text-transparent hover:text-indigo-300'
          }`}
        >
          <CheckCircleIcon className="w-5 h-5" />
        </button>

        <div className="flex-grow min-w-0">
          {editing ? (
            <div className="space-y-3">
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category"
                className="w-40 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-indigo-300"
              />
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title"
                className="w-full px-3 py-2 text-base font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-300"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-300 resize-none h-20"
              />
              <div className="flex gap-2">
                <button
                  onClick={saveEditing}
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-black flex items-center gap-1.5"
                >
                  <CheckIcon className="w-4 h-4" /> Save
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-200 flex items-center gap-1.5"
                >
                  <XMarkIcon className="w-4 h-4" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-2 block">
                  {task.category}
                </span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={startEditing}
                    aria-label="Edit task"
                    className="p-1.5 text-slate-300 hover:text-indigo-500"
                  >
                    <PencilSquareIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    aria-label="Delete task"
                    className="p-1.5 text-slate-300 hover:text-rose-500"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h4
                className={`text-lg font-bold mb-2 ${
                  completed ? 'text-slate-400 line-through' : 'text-slate-800'
                }`}
              >
                {task.title}
              </h4>
              {task.description && (
                <p
                  className={`text-sm mb-5 leading-relaxed ${
                    completed ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {task.description}
                </p>
              )}

              <div className="space-y-2">
                {task.steps.map((step, sIdx) => (
                  <div
                    key={step.id}
                    className="group/step flex items-center gap-3 text-xs font-medium bg-slate-50/80 p-3 rounded-xl border border-transparent hover:border-indigo-100"
                  >
                    <button
                      onClick={() => onToggleStep(task.id, step.id)}
                      aria-label={step.done ? 'Mark step incomplete' : 'Mark step complete'}
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ${
                        step.done
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'bg-white border-slate-300 text-transparent hover:border-indigo-400'
                      }`}
                    >
                      <CheckIcon className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-[10px] font-black text-slate-400 tabular-nums shrink-0">
                      {sIdx + 1}
                    </span>
                    <span
                      className={`flex-grow ${
                        step.done ? 'text-slate-400 line-through' : 'text-slate-600'
                      }`}
                    >
                      {step.text}
                    </span>
                    <button
                      onClick={() => onDeleteStep(task.id, step.id)}
                      aria-label="Delete step"
                      className="opacity-0 group-hover/step:opacity-100 text-slate-300 hover:text-rose-500 transition-all shrink-0"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <input
                    value={newStep}
                    onChange={(e) => setNewStep(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitStep();
                    }}
                    placeholder="Add a step..."
                    className="flex-grow px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-300"
                  />
                  <button
                    onClick={submitStep}
                    disabled={!newStep.trim()}
                    aria-label="Add step"
                    className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-indigo-100 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
