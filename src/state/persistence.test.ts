import { beforeEach, describe, expect, it } from 'vitest';
import {
    readStoredState,
    writeStoredState,
    type PersistedState,
} from './persistence';
import { startingPlayers } from '../mahjong.utils';

const storageKey = 'mahjong-scorekeeper-state';

describe('state/persistence', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('returns null when no state is stored', () => {
        expect(readStoredState()).toBeNull();
    });

    it('sanitizes malformed stored values before hydration', () => {
        localStorage.setItem(
            storageKey,
            JSON.stringify({
                players: [
                    {
                        id: 1,
                        name: 'Tony',
                        score: 900.7,
                        seatWind: 'E',
                        startingSeatWind: 'E',
                    },
                    {
                        id: 2,
                        name: 'Tony',
                        score: 'bad',
                        seatWind: 'Q',
                        startingSeatWind: 'Z',
                    },
                ],
                round: 99,
                prevailingWind: 'Q',
                view: 'unknown',
                gameEnded: 'nope',
                results: [
                    { name: 'Tony', total: 100.9 },
                    { name: 'Tony', total: 49.2 },
                    { name: '', total: 200 },
                ],
            }),
        );

        const stored = readStoredState();
        expect(stored).not.toBeNull();
        expect(stored?.round).toBe(4);
        expect(stored?.prevailingWind).toBe('E');
        expect(stored?.view).toBe('scoreboard');
        expect(stored?.gameEnded).toBe(false);
        expect(stored?.players).toHaveLength(4);
        expect(stored?.players.map((player) => player.name)).toEqual([
            'Tony',
            'Tony 2',
            'Player 3',
            'Player 4',
        ]);
        expect(stored?.players[0].score).toBe(900);
        expect(stored?.players[1].score).toBe(startingPlayers[1].score);
        expect(stored?.results).toEqual([{ name: 'Tony', total: 149 }]);
    });

    it('writes and reads back a valid state', () => {
        const state: PersistedState = {
            players: startingPlayers,
            round: 2,
            prevailingWind: 'S',
            view: 'payment',
            gameEnded: false,
            results: [{ name: 'Player 1', total: 50 }],
        };

        writeStoredState(state);
        expect(readStoredState()).toEqual(state);
    });
});
