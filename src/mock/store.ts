import { SEED_FEEDBACKS } from './data';
import type { StepFeedback } from '../types';

export interface MockDb {
  feedbacks: StepFeedback[];
}

function cloneSeed(): StepFeedback[] {
  return SEED_FEEDBACKS.map((item) => ({
    ...item,
    submitter: { ...item.submitter },
    instance: { ...item.instance },
    guideSnapshot: { ...item.guideSnapshot },
  }));
}

const db: MockDb = { feedbacks: cloneSeed() };

export function getDb(): MockDb {
  return db;
}

export function resetMockDb(): void {
  db.feedbacks = cloneSeed();
}
