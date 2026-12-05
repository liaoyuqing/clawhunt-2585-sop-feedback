import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { groupByTemplate, listFeedback, matchesFilter } from '../api/feedbackApi';
import { resetMockDb } from '../mock/store';
import { SEED_FEEDBACKS, TEMPLATES } from '../mock/data';

async function pickOption(
  user: ReturnType<typeof userEvent.setup>,
  selectIndex: number,
  label: string,
): Promise<void> {
  const inputs = document.querySelectorAll('.t-select .t-input__inner');
  await user.click(inputs[selectIndex] as HTMLElement);
  const target = await waitFor(() => {
    const found = Array.from(document.querySelectorAll('.t-select-option')).find(
      (node) => node.textContent?.trim() === label,
    );
    if (!found) throw new Error('选项未出现：' + label);
    return found as HTMLElement;
  });
  await user.click(target);
}

describe('列表分组与筛选', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('列表按「模板 → 步骤」两级分组，模板顺序与模板定义一致', () => {
    const groups = groupByTemplate(SEED_FEEDBACKS, TEMPLATES);
    expect(groups.map((group) => group.template.id)).toEqual([
      'tpl-onboarding',
      'tpl-visit',
      'tpl-match',
    ]);
    expect(groups[0].steps.map((step) => step.step.id)).toEqual([
      'step-qualify',
      'step-contract',
      'step-space',
    ]);
    expect(groups[0].total).toBe(4);
  });

  it('筛选条件按类型、状态、模板同时生效', async () => {
    const byType = await listFeedback({ type: 'unclear' });
    expect(byType.every((item) => item.type === 'unclear')).toBe(true);

    const byStatus = await listFeedback({ status: 'accepted' });
    expect(byStatus.map((item) => item.id)).toEqual(['fb-1003']);

    const byTemplate = await listFeedback({ templateId: 'tpl-visit' });
    expect(byTemplate.map((item) => item.id).sort()).toEqual(['fb-1005', 'fb-1006']);

    const combined = await listFeedback({ templateId: 'tpl-visit', status: 'rejected' });
    expect(combined.map((item) => item.id)).toEqual(['fb-1006']);

    expect(matchesFilter(SEED_FEEDBACKS[0], { type: 'all', status: 'all', templateId: 'all' })).toBe(
      true,
    );
  });

  it('切换「不适用」筛选后页面只显示对应反馈', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByTestId('feedback-list');
    expect(screen.getByTestId('feedback-row-fb-1001')).toBeInTheDocument();

    await pickOption(user, 0, '不适用');

    await waitFor(() => {
      expect(screen.queryByTestId('feedback-row-fb-1001')).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('feedback-row-fb-1003')).toBeInTheDocument();
    expect(screen.getByTestId('feedback-row-fb-1006')).toBeInTheDocument();
    expect(screen.getByTestId('filter-total')).toHaveTextContent('共 2 条反馈');
  });
});
