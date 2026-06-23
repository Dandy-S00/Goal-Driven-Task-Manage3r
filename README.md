<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Aura Task Engine — Goal-Driven Planner

A goal-driven planner that turns objectives into actionable roadmaps. Describe a
goal and let Gemini break it into categorized tasks with micro-steps (optionally
grounded by your workspace screenshot and Google Search), then track progress.

View your app in AI Studio: https://ai.studio/apps/drive/1BkbWzZUZiailEc3bz96ZB2rwLlM3sTA7

## Features

- **Multiple plans** — create, switch between, and delete saved plans from the sidebar.
- **Local persistence** — plans, tasks, and progress are saved to `localStorage`, so nothing is lost on refresh.
- **AI roadmap generation** — generate a plan from a goal, with or without a workspace scan/screenshot.
- **Manual editing** — add/edit/delete tasks and steps yourself; toggle individual steps.
- **Progress tracking** — per-task status is derived from step completion, with progress bars per plan.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
