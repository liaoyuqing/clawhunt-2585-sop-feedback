export type FeedbackType = 'unclear' | 'not_applicable' | 'better_practice';

export type FeedbackStatus = 'pending' | 'accepted' | 'rejected';

export interface TemplateStep {
  id: string;
  name: string;
  order: number;
}

export interface SopTemplate {
  id: string;
  name: string;
  version: string;
  owner: string;
  steps: TemplateStep[];
}

export interface GuideSnapshot {
  version: string;
  title: string;
  body: string;
  capturedAt: string;
}

export interface InstanceRef {
  id: string;
  code: string;
  path: string;
  memberName: string;
}

export interface FeedbackSubmitter {
  name: string;
  role: string;
}

export interface StepFeedback {
  id: string;
  templateId: string;
  stepId: string;
  type: FeedbackType;
  content: string;
  submitter: FeedbackSubmitter;
  instance: InstanceRef;
  guideSnapshot: GuideSnapshot;
  status: FeedbackStatus;
  includeInNextVersion: boolean;
  reply: string | null;
  handledBy: string | null;
  handledAt: string | null;
  createdAt: string;
}

export interface FeedbackFilter {
  type?: FeedbackType | 'all';
  status?: FeedbackStatus | 'all';
  templateId?: string | 'all';
}

export interface StepGroup {
  step: TemplateStep;
  items: StepFeedback[];
}

export interface TemplateGroup {
  template: SopTemplate;
  steps: StepGroup[];
  total: number;
}

export interface ReleaseDraft {
  templateId: string;
  templateName: string;
  nextVersion: string;
  releaseNotes: string[];
  items: StepFeedback[];
}

export interface ReleaseNotesLine {
  feedbackId: string;
  text: string;
}
