export type Wind = 'E' | 'S' | 'W' | 'N';

export type Player = {
    id: number;
    name: string;
    score: number;
    seatWind: Wind;
    startingSeatWind: Wind;
};

export const winds: Wind[] = ['E', 'S', 'W', 'N'];
export const defaultRound = 1;
export const defaultPrevailingWind: Wind = 'E';
export const defaultGameEnded = false;

export const windNames: Record<Wind, string> = {
    E: 'East',
    S: 'South',
    W: 'West',
    N: 'North',
};

export const windSymbols: Record<Wind, string> = {
    E: '東',
    S: '南',
    W: '西',
    N: '北',
};

export const startingPlayers: Player[] = winds.map((wind, index) => ({
    id: index + 1,
    name: `Player ${index + 1}`,
    score: 500,
    seatWind: wind,
    startingSeatWind: wind,
}));

const pointsTable = [2, 4, 8, 15, 25, 35, 50, 65, 95, 125, 200, 275];

export const fanToPoints = (fanInput: number) => {
    const fan = Number.isFinite(fanInput) ? Math.floor(fanInput) : 0;
    if (fan >= 13) {
        return 400;
    }
    if (fan <= 1) {
        return pointsTable[0];
    }
    return pointsTable[fan - 1];
};

export const rotateSeatWinds = (players: Player[]) => {
    const seatWinds = players.map((player) => player.seatWind);
    const rotated = seatWinds.slice(-1).concat(seatWinds.slice(0, -1));
    return players.map((player, index) => ({
        ...player,
        seatWind: rotated[index],
    }));
};

const roundsPerWind = 4;

const normalizeRound = (round: number) => {
    if (!Number.isFinite(round)) {
        return 1;
    }
    return Math.min(roundsPerWind, Math.max(1, Math.floor(round)));
};

export const getRoundProgress = (round: number, prevailingWind: Wind) => {
    const windIndex = winds.indexOf(prevailingWind);
    const roundIndex = normalizeRound(round) - 1;
    return (windIndex === -1 ? 0 : windIndex * roundsPerWind) + roundIndex;
};

export const rotateSeatWindsBy = (players: Player[], roundDelta: number) => {
    const normalizedDelta =
        ((Math.floor(roundDelta) % winds.length) + winds.length) %
        winds.length;

    let rotatedPlayers = players;
    for (let step = 0; step < normalizedDelta; step += 1) {
        rotatedPlayers = rotateSeatWinds(rotatedPlayers);
    }
    return rotatedPlayers;
};

export const setDealerWind = (players: Player[], dealerId: number) => {
    const dealerIndex = players.findIndex((player) => player.id === dealerId);
    if (dealerIndex === -1) {
        return players;
    }

    return players.map((player, index) => {
        const windIndex =
            (index - dealerIndex + winds.length) % winds.length;
        return {
            ...player,
            seatWind: winds[windIndex],
        };
    });
};

export const getNextRoundState = (round: number, prevailingWind: Wind) => {
    const nextRound = round + 1;
    const advancingWind = nextRound > 4;
    const nextPrevailing = advancingWind
        ? winds[(winds.indexOf(prevailingWind) + 1) % winds.length]
        : prevailingWind;

    return {
        nextRound: advancingWind ? 1 : nextRound,
        nextPrevailing,
    };
};

export const applyEndGameBonuses = (players: Player[]) => {
    const bonuses: Record<number, number> = {
        1: 500,
        2: 350,
        3: 250,
        4: 100,
    };

    const scoreGroups = new Map<number, Player[]>();
    players.forEach((player) => {
        const group = scoreGroups.get(player.score);
        if (group) {
            group.push(player);
            return;
        }
        scoreGroups.set(player.score, [player]);
    });

    const sortedScores = Array.from(scoreGroups.keys()).sort((a, b) => b - a);
    const bonusByPlayerId = new Map<number, number>();
    let nextRank = 1;

    sortedScores.forEach((score) => {
        const group = scoreGroups.get(score) ?? [];
        const groupSize = group.length;
        const pooledBonus = Array.from({ length: groupSize }, (_, index) => {
            const rank = nextRank + index;
            return bonuses[rank] ?? 0;
        }).reduce((sum, value) => sum + value, 0);
        const splitBonus = Math.floor(pooledBonus / groupSize);

        group.forEach((player) => {
            bonusByPlayerId.set(player.id, splitBonus);
        });
        nextRank += groupSize;
    });

    return players.map((player) => {
        const normalizedScore = Math.max(0, player.score);
        const bonus = bonusByPlayerId.get(player.id) ?? 0;
        return {
            ...player,
            score: Math.floor((normalizedScore + bonus) / 10),
        };
    });
};
