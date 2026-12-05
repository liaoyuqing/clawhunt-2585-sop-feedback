import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { getDb, resetMockDb } from '../mock/store';
import { rejectFeedback } from '../api/feedbackApi';

describe('AC2 不采纳必须填写回复', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('详情抽屉中不填回复点击「不采纳」，无法提交且反馈仍为待处理', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByTestId('feedback-row-fb-1001'));
    expect(await screen.findByTestId('drawer-content')).toHaveTextContent('资质材料清单');

    await user.click(screen.getByTestId('reject-submit'));

    expect(await screen.findByTestId('reply-error')).toHaveTextContent(
      '不采纳必须填写回复，未填写不能提交',
    );
    const stored = getDb().feedbacks.find((item) => item.id === 'fb-1001');
    expect(stored?.status).toBe('pending');
    expect(stored?.reply).toBeNull();
    expect(document.querySelector('.t-drawer')).not.toBeNull();
  });

  it('适配层对空回复（含纯空格）同样拒绝写入', async () => {
    const blank = await rejectFeedback('fb-1002', '   ');
    expect(blank.ok).toBe(false);
    const stored = getDb().feedbacks.find((item) => item.id === 'fb-1002');
    expect(stored?.status).toBe('pending');
    expect(stored?.reply).toBeNull();
  });

  it('填写回复后可以提交，状态变为已不采纳并记录回复', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByTestId('feedback-row-fb-1004'));
    await screen.findByTestId('reply-input');

    await user.type(screen.getByTestId('reply-input'), '已补充门禁卡与访客权限说明');
    await user.click(screen.getByTestId('reject-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('feedback-row-fb-1004')).toHaveAttribute(
        'data-status',
        'rejected',
      );
    });
    const stored = getDb().feedbacks.find((item) => item.id === 'fb-1004');
    expect(stored?.reply).toBe('已补充门禁卡与访客权限说明');
  });
});
