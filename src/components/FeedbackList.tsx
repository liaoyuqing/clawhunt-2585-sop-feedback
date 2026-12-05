import { Tag } from 'tdesign-react';
import type { StepFeedback, TemplateGroup } from '../types';
import { STATUS_LABEL, STATUS_THEME, TYPE_LABEL, TYPE_THEME } from '../lib/labels';

interface Props {
  groups: TemplateGroup[];
  onSelect: (item: StepFeedback) => void;
  activeId?: string;
}

export function FeedbackList({ groups, onSelect, activeId }: Props) {
  if (groups.length === 0) {
    return (
      <div className="empty-state" data-testid="feedback-empty">
        当前筛选条件下没有反馈
      </div>
    );
  }

  return (
    <div className="feedback-list" data-testid="feedback-list">
      {groups.map((group) => (
        <section key={group.template.id} className="template-group">
          <header className="template-header">
            <div className="template-title">
              <h2>{group.template.name}</h2>
              <Tag variant="outline" theme="primary">
                {group.template.version}
              </Tag>
              <span className="template-owner">{group.template.owner}</span>
            </div>
            <span className="template-count">{group.total} 条</span>
          </header>
          {group.steps.map((stepGroup) => (
            <div key={stepGroup.step.id} className="step-group">
              <div className="step-heading">
                <span className="step-index">步骤 {stepGroup.step.order}</span>
                <span className="step-name">{stepGroup.step.name}</span>
                <span className="step-count">{stepGroup.items.length} 条</span>
              </div>
              <ul className="feedback-rows">
                {stepGroup.items.map((item) => (
                  <li
                    key={item.id}
                    className={
                      'feedback-row' + (activeId === item.id ? ' feedback-row--active' : '')
                    }
                    data-testid={'feedback-row-' + item.id}
                    data-status={item.status}
                    onClick={() => onSelect(item)}
                  >
                    <Tag theme={TYPE_THEME[item.type]} variant="light">
                      {TYPE_LABEL[item.type]}
                    </Tag>
                    <span className="feedback-content">{item.content}</span>
                    <span className="feedback-meta">
                      {item.submitter.name} · {item.instance.code} · {item.createdAt}
                    </span>
                    <Tag theme={STATUS_THEME[item.status]} variant="outline">
                      {STATUS_LABEL[item.status]}
                    </Tag>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
