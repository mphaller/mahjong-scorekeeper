import { Provider, createStore } from 'jotai';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { startingPlayers, type Player } from './mahjong.utils';
import type { PersistedState } from './state/persistence';

const storageKey = 'mahjong-scorekeeper-state';

const renderApp = () =>
    render(
        <Provider store={createStore()}>
            <App />
        </Provider>,
    );

const readStoredState = () => {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as PersistedState) : null;
};

const makePlayers = (players: Array<Partial<Player>>) =>
    startingPlayers.map((baseline, index) => ({
        ...baseline,
        ...players[index],
    }));

describe('App', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('hydrates persisted state, supports view transitions, and resets game state', async () => {
        const user = userEvent.setup();
        localStorage.setItem(
            storageKey,
            JSON.stringify({
                players: makePlayers([
                    { name: 'Alice', score: 800 },
                    { name: 'Bob', score: 700 },
                    { name: 'Carol', score: 600 },
                    { name: 'Derek', score: 500 },
                ]),
                round: 3,
                prevailingWind: 'W',
                view: 'payment',
                gameEnded: true,
                results: [{ name: 'Alice', total: 120 }],
            } satisfies PersistedState),
        );

        renderApp();

        expect(
            await screen.findByRole('heading', { name: 'Payment' }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(await screen.findByText('Final')).toBeInTheDocument();
        const standingsPanel = screen
            .getByRole('heading', { name: 'Standings' })
            .closest('section');
        expect(standingsPanel).not.toBeNull();
        expect(within(standingsPanel as HTMLElement).getByText('Alice')).toBeInTheDocument();
        expect(within(standingsPanel as HTMLElement).getByText('+120')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'New Game' }));

        expect(
            await screen.findByRole('button', { name: 'East Round 1' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Alice name' })).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: '500' })).toHaveLength(4);

        await waitFor(() => {
            const stored = readStoredState();
            expect(stored).not.toBeNull();
            expect(stored?.round).toBe(1);
            expect(stored?.prevailingWind).toBe('E');
            expect(stored?.gameEnded).toBe(false);
            expect(stored?.view).toBe('scoreboard');
            expect(stored?.players.map((player) => player.name)).toEqual([
                'Alice',
                'Bob',
                'Carol',
                'Derek',
            ]);
        });
    });

    it('updates dealer, enforces unique names, floors scores, aggregates results, and clears results', async () => {
        const user = userEvent.setup();
        const { container } = renderApp();

        const dealerButtons = container.querySelectorAll('.wind-button');
        await user.click(dealerButtons[1] as HTMLButtonElement);
        expect(
            container.querySelectorAll('.wind-button')[1],
        ).toHaveClass('wind-cell-east');

        await user.click(screen.getByRole('button', { name: 'Player 2 name' }));
        const playerTwoNameInput = screen.getByRole('textbox', {
            name: 'Player 2 name',
        });
        await user.clear(playerTwoNameInput);
        await user.type(playerTwoNameInput, 'Player 1{Enter}');
        expect(
            screen.getByRole('button', { name: 'Player 1 2 name' }),
        ).toBeInTheDocument();

        await user.click(screen.getAllByRole('button', { name: '500' })[0]);
        const scoreInput = screen.getByRole('spinbutton');
        await user.clear(scoreInput);
        await user.type(scoreInput, '777.9{Enter}');
        expect(screen.getByRole('button', { name: '777' })).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'End Game' }));

        expect(await screen.findByText('Final')).toBeInTheDocument();
        const standingsPanel = screen
            .getByRole('heading', { name: 'Standings' })
            .closest('section');
        expect(standingsPanel).not.toBeNull();
        expect(within(standingsPanel as HTMLElement).getByText('Player 1')).toBeInTheDocument();
        expect(within(standingsPanel as HTMLElement).getByText('Player 1 2')).toBeInTheDocument();
        expect(within(standingsPanel as HTMLElement).getByText('+127')).toBeInTheDocument();
        expect(within(standingsPanel as HTMLElement).getAllByText('+73')).toHaveLength(3);
        expect(screen.getByRole('button', { name: 'Payment' })).toBeDisabled();

        await user.click(screen.getByRole('button', { name: 'Clear Results' }));
        expect(screen.getByText('No games recorded yet.')).toBeInTheDocument();

        await waitFor(() => {
            const stored = readStoredState();
            expect(stored).not.toBeNull();
            expect(stored?.gameEnded).toBe(true);
            expect(stored?.results).toEqual([]);
        });
    });

    it('applies round and payment workflows and returns to scoreboard with updated state', async () => {
        const user = userEvent.setup();
        renderApp();

        await user.click(screen.getByRole('button', { name: 'East Round 1' }));
        expect(
            await screen.findByRole('heading', { name: 'Round Setup' }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Set Round' }));
        expect(
            await screen.findByRole('button', { name: 'East Round 2' }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Payment' }));
        expect(
            await screen.findByRole('heading', { name: 'Payment' }),
        ).toBeInTheDocument();

        const fanInput = screen.getByLabelText(/fan \(hand value\)/i);
        await user.clear(fanInput);
        await user.type(fanInput, '2{Enter}');

        expect(
            await screen.findByRole('button', { name: 'East Round 2' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '512' })).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: '496' })).toHaveLength(3);

        await waitFor(() => {
            const stored = readStoredState();
            expect(stored).not.toBeNull();
            expect(stored?.view).toBe('scoreboard');
            expect(stored?.round).toBe(2);
            expect(stored?.prevailingWind).toBe('E');
            expect(stored?.players[0]?.score).toBe(512);
            expect(stored?.players[1]?.score).toBe(496);
        });
    });
});
