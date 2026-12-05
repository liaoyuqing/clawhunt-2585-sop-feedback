import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { getReleaseDraft } from '../api/feedbackApi';
import { resetMockDb } from '../mock/store';

describe('AC3 纳入下个版本的反馈进入 release_notes 草稿', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('采纳并勾选「纳入下个版本」后，发布弹窗的 release_notes 草稿包含该反馈', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByTestId('feedback-row-fb-1001'));
    await screen.findByTestId('drawer-content');

    await user.click(screen.getByTestId('include-next-version'));
    await user.click(screen.getByTestId('accept-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('feedback-row-fb-1001')).toHaveAttribute(
        'data-status',
        'accepted',
      );
    });

    const draft = await getReleaseDraft('tpl-onboarding');
    expect(draft.releaseNotes.join('\n')).toContain('资质材料清单');
    expect(draft.nextVersion).toBe('v4');

    await user.click(screen.getByTestId('open-release'));
    const dialog = await screen.findByTestId('release-dialog');
    await waitFor(() => {
      expect(within(dialog).getByTestId('release-notes')).toHaveTextContent('资质材料清单');
    });
    expect(within(dialog).getByTestId('release-notes')).toHaveTextContent('[资质初审]');
    expect(within(dialog).getByTestId('release-count')).toHaveTextContent('共 2 条');
  });

  it('未勾选「纳入下个版本」的采纳不会进入 release_notes', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByTestId('feedback-row-fb-1007'));
    await screen.findByTestId('drawer-content');
    await user.click(screen.getByTestId('accept-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('feedback-row-fb-1007')).toHaveAttribute(
        'data-status',
        'accepted',
      );
    });

    const draft = await getReleaseDraft('tpl-match');
    expect(draft.releaseNotes.join('\n')).not.toContain('需求优先级');
  });
});
