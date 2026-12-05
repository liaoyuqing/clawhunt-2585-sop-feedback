import { Select, Space } from 'tdesign-react';
import type { FeedbackFilter, SopTemplate } from '../types';
import { STATUS_LABEL, TYPE_LABEL } from '../lib/labels';

const TYPE_OPTIONS = [
  { label: '全部类型', value: 'all' },
  { label: TYPE_LABEL.unclear, value: 'unclear' },
  { label: TYPE_LABEL.not_applicable, value: 'not_applicable' },
  { label: TYPE_LABEL.better_practice, value: 'better_practice' },
];

const STATUS_OPTIONS = [
  { label: '全部状态', value: 'all' },
  { label: STATUS_LABEL.pending, value: 'pending' },
  { label: STATUS_LABEL.accepted, value: 'accepted' },
  { label: STATUS_LABEL.rejected, value: 'rejected' },
];

interface Props {
  templates: SopTemplate[];
  filter: FeedbackFilter;
  onChange: (next: FeedbackFilter) => void;
  total: number;
}

export function FilterBar({ templates, filter, onChange, total }: Props) {
  const templateOptions = [
    { label: '全部模板', value: 'all' },
    ...templates.map((item) => ({ label: item.name, value: item.id })),
  ];

  return (
    <div className="filter-bar" data-testid="filter-bar">
      <Space size={12} breakLine>
        <div className="filter-item">
          <span className="filter-label">类型</span>
          <Select
            value={filter.type ?? 'all'}
            options={TYPE_OPTIONS}
            onChange={(value) =>
              onChange({ ...filter, type: value as FeedbackFilter['type'] })
            }
            style={{ width: 160 }}
          />
        </div>
        <div className="filter-item">
          <span className="filter-label">状态</span>
          <Select
            value={filter.status ?? 'all'}
            options={STATUS_OPTIONS}
            onChange={(value) =>
              onChange({ ...filter, status: value as FeedbackFilter['status'] })
            }
            style={{ width: 160 }}
          />
        </div>
        <div className="filter-item">
          <span className="filter-label">模板</span>
          <Select
            value={filter.templateId ?? 'all'}
            options={templateOptions}
            onChange={(value) =>
              onChange({ ...filter, templateId: value as FeedbackFilter['templateId'] })
            }
            style={{ width: 200 }}
          />
        </div>
        <span className="filter-total" data-testid="filter-total">
          共 {total} 条反馈
        </span>
      </Space>
    </div>
  );
}
