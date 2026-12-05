import { useState } from 'react';
import { Button, Checkbox, Drawer, Tag, Textarea } from 'tdesign-react';
import type { StepFeedback } from '../types';
import { STATUS_LABEL, STATUS_THEME, TYPE_LABEL, TYPE_THEME } from '../lib/labels';

export interface AcceptPayload {
  includeInNextVersion: boolean;
}

interface Props {
  item: StepFeedback | null;
  onClose: () => void;
  onAccept: (item: StepFeedback, payload: AcceptPayload) => Promise<void> | void;
  onReject: (item: StepFeedback, reply: string) => Promise<boolean> | boolean;
}

export function FeedbackDrawer({ item, onClose, onAccept, onReject }: Props) {
  const [includeNext, setIncludeNext] = useState(false);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!item) {
    return (
      <Drawer visible={false} size="large" footer={null} onClose={onClose} header="反馈详情" />
    );
  }

  const pending = item.status === 'pending';

  const handleAccept = async () => {
    setBusy(true);
    setError('');
    try {
      await onAccept(item, { includeInNextVersion: includeNext });
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (reply.trim().length === 0) {
      setError('不采纳必须填写回复，未填写不能提交');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const ok = await onReject(item, reply);
      if (!ok) setError('不采纳必须填写回复，未填写不能提交');
    } finally {
      setBusy(false);
    }
  };

  const footer = pending ? (
    <div className="drawer-footer">
      <div className="drawer-footer-left">
        <Checkbox
          checked={includeNext}
          onChange={(checked) => setIncludeNext(Boolean(checked))}
          data-testid="include-next-version"
        >
          纳入下个版本
        </Checkbox>
      </div>
      <div className="drawer-footer-right">
        <Button theme="default" onClick={onClose}>
          取消
        </Button>
        <Button
          theme="danger"
          variant="outline"
          loading={busy}
          onClick={handleReject}
          data-testid="reject-submit"
        >
          不采纳
        </Button>
        <Button theme="primary" loading={busy} onClick={handleAccept} data-testid="accept-submit">
          采纳
        </Button>
      </div>
    </div>
  ) : null;

  return (
    <Drawer
      visible
      size="large"
      header="步骤反馈详情"
      onClose={onClose}
      footer={footer}
    >
      <div className="drawer-body" data-testid="feedback-drawer">
        <div className="drawer-tags">
          <Tag theme={TYPE_THEME[item.type]} variant="light">
            {TYPE_LABEL[item.type]}
          </Tag>
          <Tag theme={STATUS_THEME[item.status]} variant="outline">
            {STATUS_LABEL[item.status]}
          </Tag>
          <span className="drawer-id">{item.id}</span>
        </div>

        <section className="drawer-section">
          <h3>反馈内容</h3>
          <p className="drawer-content" data-testid="drawer-content">
            {item.content}
          </p>
        </section>

        <section className="drawer-section">
          <h3>提出人</h3>
          <p data-testid="drawer-submitter">
            {item.submitter.name}（{item.submitter.role}）
          </p>
          <p className="drawer-sub">提交时间：{item.createdAt}</p>
        </section>

        <section className="drawer-section">
          <h3>所在实例</h3>
          <p>
            <a href={item.instance.path} data-testid="drawer-instance-link">
              {item.instance.code} · {item.instance.memberName}
            </a>
          </p>
        </section>

        <section className="drawer-section">
          <h3>步骤当时的指引快照</h3>
          <div className="snapshot-card" data-testid="drawer-snapshot">
            <div className="snapshot-head">
              <span>{item.guideSnapshot.title}</span>
              <Tag variant="outline">{item.guideSnapshot.version}</Tag>
              <span className="drawer-sub">快照时间：{item.guideSnapshot.capturedAt}</span>
            </div>
            <p className="snapshot-body">{item.guideSnapshot.body}</p>
          </div>
        </section>

        {pending ? (
          <section className="drawer-section">
            <h3>处理</h3>
            <p className="reply-hint" data-testid="reply-hint">
              若选择不采纳，请在此填写回复（必填）：说明原因与后续安排。
            </p>
            <Textarea
              value={reply}
              onChange={(value) => setReply(String(value))}
              maxlength={300}
              data-testid="reply-input"
              autosize={{ minRows: 3, maxRows: 6 }}
            />
            {error ? (
              <div className="form-error" role="alert" data-testid="reply-error">
                {error}
              </div>
            ) : null}
          </section>
        ) : (
          <section className="drawer-section">
            <h3>处理结果</h3>
            <p data-testid="drawer-result">
              {STATUS_LABEL[item.status]}
              {item.includeInNextVersion ? ' · 已纳入下个版本' : ''}
            </p>
            <p className="drawer-sub">
              {item.handledBy} · {item.handledAt}
            </p>
            {item.reply ? <p className="drawer-reply">回复：{item.reply}</p> : null}
          </section>
        )}
      </div>
    </Drawer>
  );
}
