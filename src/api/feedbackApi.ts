import { TEMPLATES } from '../mock/data';
import { getDb } from '../mock/store';
import type {
  FeedbackFilter,
  ReleaseDraft,
  StepFeedback,
  StepGroup,
  TemplateGroup,
} from '../types';

/**
 * 数据适配层：页面只依赖本文件的函数签名。
 * 将来对接真实后端时，把每个函数体换成对应的 HTTP 调用即可
 * （GET /api/v1/sop/feedback、POST /api/v1/sop/feedback/{id}/accept 等），
 * 组件与测试不需要改动。
 */

export function matchesFilter(item: StepFeedback, filter: FeedbackFilter): boolean {
  if (filter.type && filter.type !== 'all' && item.type !== filter.type) return false;
  if (filter.status && filter.status !== 'all' && item.status !== filter.status) return false;
  if (filter.templateId && filter.templateId !== 'all' && item.templateId !== filter.templateId) {
    return false;
  }
  return true;
}

export async function listFeedback(filter: FeedbackFilter = {}): Promise<StepFeedback[]> {
  const rows = getDb().feedbacks.filter((item) => matchesFilter(item, filter));
  return rows
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
}

export function groupByTemplate(
  items: StepFeedback[],
  templates = TEMPLATES,
): TemplateGroup[] {
  const groups: TemplateGroup[] = [];
  for (const template of templates) {
    const owned = items.filter((item) => item.templateId === template.id);
    if (owned.length === 0) continue;
    const steps: StepGroup[] = template.steps
      .map((step) => ({
        step,
        items: owned
          .filter((item) => item.stepId === step.id)
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
      }))
      .filter((group) => group.items.length > 0);
    groups.push({ template, steps, total: owned.length });
  }
  return groups;
}

export async function acceptFeedback(
  id: string,
  options: { includeInNextVersion: boolean },
): Promise<StepFeedback> {
  const target = getDb().feedbacks.find((item) => item.id === id);
  if (!target) throw new Error('反馈不存在：' + id);
  target.status = 'accepted';
  target.includeInNextVersion = options.includeInNextVersion;
  target.handledBy = '林澜';
  target.handledAt = formatNow();
  return { ...target };
}

export type RejectResult =
  | { ok: true; item: StepFeedback }
  | { ok: false; error: 'REPLY_REQUIRED' };

export async function rejectFeedback(id: string, reply: string): Promise<RejectResult> {
  const trimmed = reply.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: 'REPLY_REQUIRED' };
  }
  const target = getDb().feedbacks.find((item) => item.id === id);
  if (!target) throw new Error('反馈不存在：' + id);
  target.status = 'rejected';
  target.includeInNextVersion = false;
  target.reply = trimmed;
  target.handledBy = '林澜';
  target.handledAt = formatNow();
  return { ok: true, item: { ...target } };
}

/** 发布弹窗的 release_notes 草稿：取该模板下已采纳且勾选「纳入下个版本」的反馈。 */
export async function getReleaseDraft(templateId: string): Promise<ReleaseDraft> {
  const template = TEMPLATES.find((item) => item.id === templateId);
  if (!template) throw new Error('模板不存在：' + templateId);
  const items = getDb()
    .feedbacks.filter(
      (item) =>
        item.templateId === templateId &&
        item.status === 'accepted' &&
        item.includeInNextVersion,
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const releaseNotes = items.map((item) => {
    const step = template.steps.find((s) => s.id === item.stepId);
    const stepName = step ? step.name : item.stepId;
    return '[' + stepName + '] ' + item.content;
  });

  return {
    templateId,
    templateName: template.name,
    nextVersion: bumpVersion(template.version),
    releaseNotes,
    items,
  };
}

export function bumpVersion(version: string): string {
  const matched = /^v(\d+)$/.exec(version);
  if (!matched) return version + '-next';
  return 'v' + (Number(matched[1]) + 1);
}

function formatNow(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    now.getFullYear() +
    '-' +
    pad(now.getMonth() + 1) +
    '-' +
    pad(now.getDate()) +
    ' ' +
    pad(now.getHours()) +
    ':' +
    pad(now.getMinutes())
  );
}
