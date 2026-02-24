import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ScoreboardControlsPanel from './ScoreboardControlsPanel';

describe('ScoreboardControlsPanel', () => {
    it('triggers callbacks when active', async () => {
        const user = userEvent.setup();
        const onPay = vi.fn();
        const onEnd = vi.fn();
        const onReset = vi.fn();

        render(
            <ScoreboardControlsPanel
                gameEnded={false}
                onPay={onPay}
                onEnd={onEnd}
                onReset={onReset}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'Payment' }));
        await user.click(screen.getByRole('button', { name: 'End Game' }));
        await user.click(screen.getByRole('button', { name: 'New Game' }));

        expect(onPay).toHaveBeenCalledTimes(1);
        expect(onEnd).toHaveBeenCalledTimes(1);
        expect(onReset).toHaveBeenCalledTimes(1);
    });

    it('disables pay/end when game ended but keeps reset active', async () => {
        const user = userEvent.setup();
        const onPay = vi.fn();
        const onEnd = vi.fn();
        const onReset = vi.fn();

        render(
            <ScoreboardControlsPanel
                gameEnded
                onPay={onPay}
                onEnd={onEnd}
                onReset={onReset}
            />,
        );

        const payButton = screen.getByRole('button', { name: 'Payment' });
        const endButton = screen.getByRole('button', { name: 'End Game' });
        const resetButton = screen.getByRole('button', { name: 'New Game' });

        expect(payButton).toBeDisabled();
        expect(endButton).toBeDisabled();
        expect(resetButton).toBeEnabled();

        await user.click(resetButton);
        expect(onReset).toHaveBeenCalledTimes(1);
        expect(onPay).not.toHaveBeenCalled();
        expect(onEnd).not.toHaveBeenCalled();
    });
});
