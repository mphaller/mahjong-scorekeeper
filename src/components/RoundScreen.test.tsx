import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RoundScreen from './RoundScreen';

describe('RoundScreen', () => {
    it('preselects next round state and submits via keyboard', async () => {
        const user = userEvent.setup();
        const onCancel = vi.fn();
        const onApply = vi.fn();

        render(
            <RoundScreen
                round={1}
                prevailingWind="E"
                gameEnded={false}
                onCancel={onCancel}
                onApply={onApply}
            />,
        );

        expect(screen.getByText('Selected')).toBeInTheDocument();
        expect(screen.getByText('East Round 2')).toBeInTheDocument();

        const submitButton = screen.getByRole('button', { name: 'Set Round' });
        submitButton.focus();
        await user.keyboard('{Enter}');

        expect(onApply).toHaveBeenCalledWith(2, 'E');
        expect(onCancel).not.toHaveBeenCalled();
    });

    it('cancels on escape key', async () => {
        const user = userEvent.setup();
        const onCancel = vi.fn();
        const onApply = vi.fn();

        render(
            <RoundScreen
                round={2}
                prevailingWind="S"
                gameEnded={false}
                onCancel={onCancel}
                onApply={onApply}
            />,
        );

        const roundSelectTrigger = screen.getByRole('button', { name: 'Round' });
        roundSelectTrigger.focus();
        await user.keyboard('{Escape}');

        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(onApply).not.toHaveBeenCalled();
    });

    it('disables submit controls when game has ended', async () => {
        const onCancel = vi.fn();
        const onApply = vi.fn();

        render(
            <RoundScreen
                round={4}
                prevailingWind="N"
                gameEnded
                onCancel={onCancel}
                onApply={onApply}
            />,
        );

        expect(screen.getByRole('button', { name: 'Set Round' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Prevailing wind' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Round' })).toBeDisabled();
    });
});
