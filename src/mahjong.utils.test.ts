import { describe, expect, it } from 'vitest';
import {
    applyEndGameBonuses,
    fanToPoints,
    rotateSeatWindsBy,
    setDealerWind,
    startingPlayers,
} from './mahjong.utils';

describe('mahjong.utils', () => {
    it('maps fan values to points with limit handling', () => {
        expect(fanToPoints(1)).toBe(2);
        expect(fanToPoints(4)).toBe(15);
        expect(fanToPoints(13)).toBe(400);
        expect(fanToPoints(99)).toBe(400);
        expect(fanToPoints(Number.NaN)).toBe(2);
    });

    it('rotates seat winds by normalized round delta', () => {
        const rotated = rotateSeatWindsBy(startingPlayers, 1);
        expect(rotated.map((player) => player.seatWind)).toEqual([
            'N',
            'E',
            'S',
            'W',
        ]);

        const wrapped = rotateSeatWindsBy(startingPlayers, 5);
        expect(wrapped.map((player) => player.seatWind)).toEqual([
            'N',
            'E',
            'S',
            'W',
        ]);
    });

    it('sets selected player as east dealer and reorders table winds', () => {
        const withDealer = setDealerWind(startingPlayers, 2);
        expect(withDealer.map((player) => player.seatWind)).toEqual([
            'N',
            'E',
            'S',
            'W',
        ]);
    });

    it('applies end-game bonuses and floors to league points', () => {
        const input = [
            { ...startingPlayers[0], score: 800 },
            { ...startingPlayers[1], score: 600 },
            { ...startingPlayers[2], score: 400 },
            { ...startingPlayers[3], score: -50 },
        ];

        const output = applyEndGameBonuses(input);
        expect(output.map((player) => player.score)).toEqual([130, 95, 65, 10]);
    });

    it('keeps rank ordering from raw scores even when negative values normalize to zero', () => {
        const input = [
            { ...startingPlayers[0], score: 100 },
            { ...startingPlayers[1], score: -1 },
            { ...startingPlayers[2], score: -2 },
            { ...startingPlayers[3], score: -3 },
        ];

        const output = applyEndGameBonuses(input);
        expect(output.map((player) => player.score)).toEqual([60, 35, 25, 10]);
    });

    it('splits pooled tie bonuses evenly and rounds split bonus down', () => {
        const input = [
            { ...startingPlayers[0], score: 900 },
            { ...startingPlayers[1], score: 500 },
            { ...startingPlayers[2], score: 500 },
            { ...startingPlayers[3], score: 500 },
        ];

        const output = applyEndGameBonuses(input);
        expect(output.map((player) => player.score)).toEqual([140, 73, 73, 73]);
    });
});
