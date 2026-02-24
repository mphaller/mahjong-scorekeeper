import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { startingPlayers } from '../mahjong.utils';
import ScoreboardView from './ScoreboardView';

describe('ScoreboardView', () => {
    it('wires panel interactions to top-level callbacks', async () => {
        const user = userEvent.setup();
        const onOpenRoundScreen = vi.fn();
        const onSetDealer = vi.fn();
        const onRenamePlayer = vi.fn();
        const onUpdatePlayerScore = vi.fn();
        const onReset = vi.fn();
        const onClearResults = vi.fn();
        const onPay = vi.fn();
        const onEnd = vi.fn();

        const { container } = render(
            <ScoreboardView
                players={startingPlayers}
                gameEnded={false}
                results={[{ name: 'Player 1', total: 100 }]}
                prevailingWind="E"
                round={1}
                onOpenRoundScreen={onOpenRoundScreen}
                onSetDealer={onSetDealer}
                onRenamePlayer={onRenamePlayer}
                onUpdatePlayerScore={onUpdatePlayerScore}
                onReset={onReset}
                onClearResults={onClearResults}
                onPay={onPay}
                onEnd={onEnd}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'East Round 1' }));
        expect(onOpenRoundScreen).toHaveBeenCalledTimes(1);

        const dealerButton = container.querySelector('.wind-button');
        expect(dealerButton).not.toBeNull();
        await user.click(dealerButton as HTMLButtonElement);
        expect(onSetDealer).toHaveBeenCalledWith(1);

        await user.click(screen.getByRole('button', { name: 'Player 1 name' }));
        const nameInput = screen.getByRole('textbox', { name: 'Player 1 name' });
        await user.clear(nameInput);
        await user.type(nameInput, 'Casey{Enter}');
        expect(onRenamePlayer).toHaveBeenCalledWith(1, 'Casey');

        await user.click(screen.getAllByRole('button', { name: '500' })[0]);
        const scoreInput = screen.getByRole('spinbutton');
        await user.clear(scoreInput);
        await user.type(scoreInput, '650{Enter}');
        expect(onUpdatePlayerScore).toHaveBeenCalledWith(1, 650);

        await user.click(screen.getByRole('button', { name: 'Payment' }));
        await user.click(screen.getByRole('button', { name: 'End Game' }));
        await user.click(screen.getByRole('button', { name: 'New Game' }));
        await user.click(screen.getByRole('button', { name: 'Clear Results' }));

        expect(onPay).toHaveBeenCalledTimes(1);
        expect(onEnd).toHaveBeenCalledTimes(1);
        expect(onReset).toHaveBeenCalledTimes(1);
        expect(onClearResults).toHaveBeenCalledTimes(1);
    });
});
