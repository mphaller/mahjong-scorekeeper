import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ScoreboardInfoPanel from './ScoreboardInfoPanel';

describe('ScoreboardInfoPanel', () => {
    it('renders round button and opens round screen callback', async () => {
        const user = userEvent.setup();
        const onOpenRoundScreen = vi.fn();

        render(
            <ScoreboardInfoPanel
                gameEnded={false}
                prevailingWind="S"
                round={3}
                onOpenRoundScreen={onOpenRoundScreen}
            />,
        );

        const button = screen.getByRole('button', { name: 'South Round 3' });
        await user.click(button);
        expect(onOpenRoundScreen).toHaveBeenCalledTimes(1);
    });

    it('renders final state when game ended', () => {
        render(
            <ScoreboardInfoPanel
                gameEnded
                prevailingWind="E"
                round={1}
                onOpenRoundScreen={() => {}}
            />,
        );

        expect(screen.getByText('Final')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
