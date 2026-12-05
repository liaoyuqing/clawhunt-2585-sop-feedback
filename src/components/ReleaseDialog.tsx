import { Button, Dialog } from 'tdesign-react';
import type { ReleaseDraft } from '../types';

interface Props {
  visible: boolean;
  draft: ReleaseDraft | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ReleaseDialog({ visible, draft, onClose, onConfirm }: Props) {
  const notesText = draft ? draft.releaseNotes.map((line) => '- ' + line).join('\n') : '';

  return (
    <Dialog
      visible={visible}
      header="发布新版本"
      onClose={onClose}
      onCancel={onClose}
      onConfirm={onConfirm}
      confirmBtn="确认发布"
      cancelBtn="取消"
      width={640}
      footer={
        <div className="dialog-footer">
          <Button theme="default" onClick={onClose}>
            取消
          </Button>
          <Button theme="primary" onClick={onConfirm}>
            确认发布
          </Button>
        </div>
      }
    >
      <div className="release-dialog" data-testid="release-dialog">
        <p className="release-meta">
          模板：{draft ? draft.templateName : '-'} · 目标版本：{draft ? draft.nextVersion : '-'}
        </p>
        <h3>release_notes 草稿（已自动列入勾选「纳入下个版本」的反馈）</h3>
        <pre className="release-notes" data-testid="release-notes">
          {draft && draft.releaseNotes.length > 0 ? notesText : '暂无纳入下个版本的反馈'}
        </pre>
        <p className="release-count" data-testid="release-count">
          共 {draft ? draft.releaseNotes.length : 0} 条
        </p>
      </div>
    </Dialog>
  );
}
