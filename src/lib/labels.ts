import type { FeedbackStatus, FeedbackType } from '../types';

export const TYPE_LABEL: Record<FeedbackType, string> = {
  unclear: '不清楚',
  not_applicable: '不适用',
  better_practice: '有更好做法',
};

export const TYPE_THEME: Record<FeedbackType, 'warning' | 'danger' | 'success'> = {
  unclear: 'warning',
  not_applicable: 'danger',
  better_practice: 'success',
};

export const STATUS_LABEL: Record<FeedbackStatus, string> = {
  pending: '待处理',
  accepted: '已采纳',
  rejected: '已不采纳',
};

export const STATUS_THEME: Record<FeedbackStatus, 'default' | 'success' | 'danger'> = {
  pending: 'default',
  accepted: 'success',
  rejected: 'danger',
};
