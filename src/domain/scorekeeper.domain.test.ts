import { describe, expect, it } from 'vitest';
import { startingPlayers } from '../mahjong.utils';
import {
    aggregateResults,
    applyPayment,
    coerceUniqueNames,
    ensureUniquePlayerName,
} from './scorekeeper.domain';

describe('scorekeeper.domain', () => {
    it('ensures unique name by suffixing duplicates', () => {
        const players = [
            { ...startingPlayers[0], name: 'Tony' },
            { ...startingPlayers[1], name: 'Tony 2' },
            { ...startingPlayers[2], name: 'Jordan' },
            { ...startingPlayers[3], name: 'Tony 3' },
        ];

        expect(ensureUniquePlayerName('Jordan', 1, players)).toBe('Jordan 2');
        expect(ensureUniquePlayerName('Unique', 1, players)).toBe('Unique');
    });

    it('coerces duplicate player names to deterministic unique values', () => {
        const players = startingPlayers.map((player) => ({
            ...player,
            name: 'Tony',
        }));

        expect(coerceUniqueNames(players).map((player) => player.name)).toEqual([
            'Tony',
            'Tony 2',
            'Tony 3',
            'Tony 4',
        ]);
    });

    it('aggregates and sorts standings totals', () => {
        const endedPlayers = [
            { ...startingPlayers[0], name: 'Alex', score: 100 },
            { ...startingPlayers[1], name: 'Bri', score: 80 },
            { ...startingPlayers[2], name: 'Alex', score: 20 },
            { ...startingPlayers[3], name: 'Casey', score: 120 },
        ];
        const current = [
            { name: 'Bri', total: 25 },
            { name: 'Drew', total: 200 },
        ];

        expect(aggregateResults(current, endedPlayers)).toEqual([
            { name: 'Drew', total: 200 },
            { name: 'Alex', total: 120 },
            { name: 'Casey', total: 120 },
            { name: 'Bri', total: 105 },
        ]);
    });

    it('applies payment for everyone and single payer modes', () => {
        const everyonePayment = applyPayment(startingPlayers, {
            fan: 1,
            payer: 'everyone',
            payee: 1,
        });
        expect(everyonePayment.map((player) => player.score)).toEqual([
            506,
            498,
            498,
            498,
        ]);

        const singlePayer = applyPayment(startingPlayers, {
            fan: 2,
            payer: 2,
            payee: 4,
        });
        expect(singlePayer.map((player) => player.score)).toEqual([
            500,
            492,
            500,
            508,
        ]);
    });
});
