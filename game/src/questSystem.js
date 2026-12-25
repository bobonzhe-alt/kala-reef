// The charting campaign: five tasks, twelve landmarks, pearl shells, score.

import { LANDMARKS, TASKS, landmarkById } from './worldData.js';

export class QuestSystem {
  constructor() {
    this.taskIndex = 0;
    this.charted = new Set();
    this.shells = 0;
    this.score = 0;
    this.finished = false;
  }

  get task() {
    return TASKS[Math.min(this.taskIndex, TASKS.length - 1)];
  }

  /** The next landmark the gold route should lead to, or null when done. */
  currentTarget() {
    if (this.finished) return null;
    for (const id of this.task.targets) {
      if (!this.charted.has(id)) return landmarkById(id);
    }
    return null;
  }

  taskProgress() {
    const done = this.task.targets.filter((id) => this.charted.has(id)).length;
    return { done, total: this.task.targets.length };
  }

  /**
   * Survey a landmark. Returns an event describing what happened so the
   * interface can toast it: charted, taskComplete, campaignComplete, or null.
   */
  survey(landmark) {
    if (this.charted.has(landmark.id)) return null;
    this.charted.add(landmark.id);
    this.score += 60;
    const event = { type: 'charted', landmark, points: 60 };
    if (this.task.targets.every((id) => this.charted.has(id))) {
      this.score += this.task.reward;
      event.type = 'taskComplete';
      event.reward = this.task.reward;
      event.taskTitle = this.task.title;
      this.taskIndex += 1;
      if (this.taskIndex >= TASKS.length) {
        this.finished = true;
        event.type = 'campaignComplete';
      }
    }
    return event;
  }

  collectShell() {
    this.shells += 1;
    this.score += 15;
    return this.shells;
  }

  summary() {
    return {
      charted: this.charted.size,
      landmarks: LANDMARKS.length,
      shells: this.shells,
      score: this.score,
      finished: this.finished,
    };
  }
}
