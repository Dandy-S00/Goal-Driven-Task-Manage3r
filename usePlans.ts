import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plan, Step, Task, WorkspaceSummary } from './types';
import { createEmptyPlan, loadState, saveState } from './storage';
import { uid } from './utils';

const deriveTaskStatus = (steps: Step[], current: Task['status']): Task['status'] => {
  if (steps.length === 0) return current === 'completed' ? 'completed' : current;
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === 0) return 'pending';
  if (doneCount === steps.length) return 'completed';
  return 'in-progress';
};

export const usePlans = () => {
  const [initialState] = useState(loadState);
  const [plans, setPlans] = useState<Plan[]>(initialState.plans);
  const [activePlanId, setActivePlanId] = useState<string | null>(initialState.activePlanId);

  useEffect(() => {
    saveState({ plans, activePlanId });
  }, [plans, activePlanId]);

  const activePlan = useMemo(
    () => plans.find((p) => p.id === activePlanId) ?? null,
    [plans, activePlanId]
  );

  const mutatePlan = useCallback(
    (planId: string, updater: (plan: Plan) => Plan) => {
      setPlans((prev) =>
        prev.map((plan) =>
          plan.id === planId ? { ...updater(plan), updatedAt: Date.now() } : plan
        )
      );
    },
    []
  );

  const mutateActive = useCallback(
    (updater: (plan: Plan) => Plan) => {
      if (!activePlanId) return;
      mutatePlan(activePlanId, updater);
    },
    [activePlanId, mutatePlan]
  );

  const mutateTask = useCallback(
    (taskId: string, updater: (task: Task) => Task) => {
      mutateActive((plan) => ({
        ...plan,
        tasks: plan.tasks.map((task) => {
          if (task.id !== taskId) return task;
          const updated = updater(task);
          return { ...updated, status: deriveTaskStatus(updated.steps, updated.status) };
        }),
      }));
    },
    [mutateActive]
  );

  const createPlan = useCallback((goal = ''): string => {
    const plan = createEmptyPlan(goal);
    setPlans((prev) => [plan, ...prev]);
    setActivePlanId(plan.id);
    return plan.id;
  }, []);

  const selectPlan = useCallback((id: string) => setActivePlanId(id), []);

  const deletePlan = useCallback(
    (id: string) => {
      setPlans((prev) => {
        const next = prev.filter((p) => p.id !== id);
        setActivePlanId((current) => (current === id ? next[0]?.id ?? null : current));
        return next;
      });
    },
    []
  );

  const setGoal = useCallback(
    (goal: string) => mutateActive((plan) => ({ ...plan, goal })),
    [mutateActive]
  );

  const applyGeneratedPlan = useCallback(
    (tasks: Task[], summary: WorkspaceSummary, planId?: string) => {
      const target = planId ?? activePlanId;
      if (!target) return;
      mutatePlan(target, (plan) => ({ ...plan, tasks, summary }));
    },
    [activePlanId, mutatePlan]
  );

  const addTask = useCallback(
    () =>
      mutateActive((plan) => ({
        ...plan,
        tasks: [
          ...plan.tasks,
          {
            id: uid(),
            title: 'New task',
            description: '',
            category: 'Custom',
            status: 'pending',
            steps: [],
          },
        ],
      })),
    [mutateActive]
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<Pick<Task, 'title' | 'description' | 'category'>>) =>
      mutateTask(taskId, (task) => ({ ...task, ...patch })),
    [mutateTask]
  );

  const deleteTask = useCallback(
    (taskId: string) =>
      mutateActive((plan) => ({ ...plan, tasks: plan.tasks.filter((t) => t.id !== taskId) })),
    [mutateActive]
  );

  const toggleTask = useCallback(
    (taskId: string) =>
      mutateTask(taskId, (task) => {
        const completed = task.status === 'completed';
        return {
          ...task,
          status: completed ? 'pending' : 'completed',
          steps: task.steps.map((s) => ({ ...s, done: !completed })),
        };
      }),
    [mutateTask]
  );

  const addStep = useCallback(
    (taskId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      mutateTask(taskId, (task) => ({
        ...task,
        steps: [...task.steps, { id: uid(), text: trimmed, done: false }],
      }));
    },
    [mutateTask]
  );

  const toggleStep = useCallback(
    (taskId: string, stepId: string) =>
      mutateTask(taskId, (task) => ({
        ...task,
        steps: task.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
      })),
    [mutateTask]
  );

  const deleteStep = useCallback(
    (taskId: string, stepId: string) =>
      mutateTask(taskId, (task) => ({
        ...task,
        steps: task.steps.filter((s) => s.id !== stepId),
      })),
    [mutateTask]
  );

  return {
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
  };
};
