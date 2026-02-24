import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { startingPlayers, type Player } from '../mahjong.utils';
import ScoreboardPlayersPanel from './ScoreboardPlayersPanel';

const buildPlayers = (): Player[] =>
    startingPlayers.map((player) => ({
        ...player,
        name: `Player ${player.id}`,
        score: 500,
    }));

describe('ScoreboardPlayersPanel', () => {
    it('invokes dealer callback when wind button is clicked', async () => {
        const user = userEvent.setup();
        const onSetDealer = vi.fn();

        const { container } = render(
            <ScoreboardPlayersPanel
                players={buildPlayers()}
                gameEnded={false}
                onSetDealer={onSetDealer}
                onRenamePlayer={() => {}}
                onUpdatePlayerScore={() => {}}
            />,
        );

        const dealerButton = container.querySelector('.wind-button');
        expect(dealerButton).not.toBeNull();
        await user.click(dealerButton as HTMLButtonElement);
        expect(onSetDealer).toHaveBeenCalledWith(1);
    });

    it('supports name commit by enter and cancel by escape', async () => {
        const user = userEvent.setup();
        const onRenamePlayer = vi.fn();

        render(
            <ScoreboardPlayersPanel
                players={buildPlayers()}
                gameEnded={false}
                onSetDealer={() => {}}
                onRenamePlayer={onRenamePlayer}
                onUpdatePlayerScore={() => {}}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'Player 1 name' }));
        const nameInput = screen.getByRole('textbox', { name: 'Player 1 name' });
        await user.clear(nameInput);
        await user.type(nameInput, 'Tony{Enter}');
        expect(onRenamePlayer).toHaveBeenCalledWith(1, 'Tony');

        await user.click(screen.getByRole('button', { name: 'Player 2 name' }));
        const secondInput = screen.getByRole('textbox', { name: 'Player 2 name' });
        await user.clear(secondInput);
        await user.type(secondInput, 'Should Cancel{Escape}');
        expect(onRenamePlayer).toHaveBeenCalledTimes(1);
    });

    it('supports score commit and score edit cancel via escape', async () => {
        const user = userEvent.setup();
        const onUpdatePlayerScore = vi.fn();

        render(
            <ScoreboardPlayersPanel
                players={buildPlayers()}
                gameEnded={false}
                onSetDealer={() => {}}
                onRenamePlayer={() => {}}
                onUpdatePlayerScore={onUpdatePlayerScore}
            />,
        );

        const firstScoreButton = screen.getAllByRole('button', { name: '500' })[0];
        await user.click(firstScoreButton);
        const scoreInput = screen.getByRole('spinbutton');
        await user.clear(scoreInput);
        await user.type(scoreInput, '777{Enter}');
        expect(onUpdatePlayerScore).toHaveBeenCalledWith(1, 777);

        const secondScoreButton = screen.getAllByRole('button', { name: '500' })[0];
        await user.click(secondScoreButton);
        const secondInput = screen.getByRole('spinbutton');
        await user.clear(secondInput);
        await user.type(secondInput, '123{Escape}');
        expect(onUpdatePlayerScore).toHaveBeenCalledTimes(1);
    });

    it('blocks editing interactions when game is ended', async () => {
        const user = userEvent.setup();
        const onRenamePlayer = vi.fn();
        const onUpdatePlayerScore = vi.fn();
        const onSetDealer = vi.fn();

        const { container } = render(
            <ScoreboardPlayersPanel
                players={buildPlayers()}
                gameEnded
                onSetDealer={onSetDealer}
                onRenamePlayer={onRenamePlayer}
                onUpdatePlayerScore={onUpdatePlayerScore}
            />,
        );

        expect(container.querySelector('.wind-button')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Player 1 name' })).toBeNull();

        const endedScoreButton = screen.getAllByRole('button', { name: '+500' })[0];
        await user.click(endedScoreButton);
        expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
        expect(onSetDealer).not.toHaveBeenCalled();
        expect(onRenamePlayer).not.toHaveBeenCalled();
        expect(onUpdatePlayerScore).not.toHaveBeenCalled();
    });
});
