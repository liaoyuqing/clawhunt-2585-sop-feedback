import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessagePlugin } from 'tdesign-react';
import { FilterBar } from '../components/FilterBar';
import { FeedbackList } from '../components/FeedbackList';
import { FeedbackDrawer } from '../components/FeedbackDrawer';
import { ReleaseDialog } from '../components/ReleaseDialog';
import {
  acceptFeedback,
  getReleaseDraft,
  groupByTemplate,
  listFeedback,
  rejectFeedback,
} from '../api/feedbackApi';
import { TEMPLATES } from '../mock/data';
import type { FeedbackFilter, ReleaseDraft, StepFeedback } from '../types';

export function SopFeedbackPage() {
  const [filter, setFilter] = useState<FeedbackFilter>({ type: 'all', status: 'all', templateId: 'all' });
  const [items, setItems] = useState<StepFeedback[]>([]);
  const [selected, setSelected] = useState<StepFeedback | null>(null);
  const [draft, setDraft] = useState<ReleaseDraft | null>(null);
  const [releaseOpen, setReleaseOpen] = useState(false);

  const reload = useCallback(async (next: FeedbackFilter) => {
    const rows = await listFeedback(next);
    setItems(rows);
    return rows;
  }, []);

  useEffect(() => {
    void reload(filter);
  }, [filter, reload]);

  const groups = useMemo(() => groupByTemplate(items, TEMPLATES), [items]);

  const openRelease = async () => {
    const templateId = filter.templateId && filter.templateId !== 'all'
      ? filter.templateId
      : 'tpl-onboarding';
    const nextDraft = await getReleaseDraft(templateId);
    setDraft(nextDraft);
    setReleaseOpen(true);
  };

  const handleAccept = async (item: StepFeedback, payload: { includeInNextVersion: boolean }) => {
    await acceptFeedback(item.id, payload);
    const rows = await reload(filter);
    setSelected(rows.find((row) => row.id === item.id) ?? null);
    void MessagePlugin.success(payload.includeInNextVersion ? '已采纳，并纳入下个版本' : '已采纳');
  };

  const handleReject = async (item: StepFeedback, reply: string): Promise<boolean> => {
    const result = await rejectFeedback(item.id, reply);
    if (!result.ok) return false;
    const rows = await reload(filter);
    setSelected(rows.find((row) => row.id === item.id) ?? null);
    void MessagePlugin.success('已记录不采纳原因');
    return true;
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-main">
          <h1>步骤反馈处理</h1>
          <p className="app-subtitle">SOP 工作台 · 模板负责人视角 · 按模板与步骤分组</p>
        </div>
        <button type="button" className="link-button" onClick={openRelease} data-testid="open-release">
          模板编辑器 · 发布弹窗
        </button>
      </header>

      <main className="app-main">
        <FilterBar templates={TEMPLATES} filter={filter} onChange={setFilter} total={items.length} />
        <FeedbackList groups={groups} onSelect={setSelected} activeId={selected?.id} />
      </main>

      <FeedbackDrawer
        key={selected ? selected.id : 'empty'}
        item={selected}
        onClose={() => setSelected(null)}
        onAccept={handleAccept}
        onReject={handleReject}
      />

      <ReleaseDialog
        visible={releaseOpen}
        draft={draft}
        onClose={() => setReleaseOpen(false)}
        onConfirm={() => {
          setReleaseOpen(false);
          void MessagePlugin.success('已发布 ' + (draft ? draft.nextVersion : ''));
        }}
      />
    </div>
  );
}
