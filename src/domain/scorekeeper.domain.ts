import { fanToPoints, type Player } from '../mahjong.utils';

export type ResultsEntry = {
    name: string;
    total: number;
};

export const ensureUniquePlayerName = (
    desiredName: string,
    playerId: number,
    players: Player[],
) => {
    const takenNames = new Set(
        players
            .filter((player) => player.id !== playerId)
            .map((player) => player.name),
    );
    if (!takenNames.has(desiredName)) {
        return desiredName;
    }

    let suffix = 2;
    while (takenNames.has(`${desiredName} ${suffix}`)) {
        suffix += 1;
    }
    return `${desiredName} ${suffix}`;
};

export const coerceUniqueNames = (players: Player[]) => {
    const takenNames = new Set<string>();
    return players.map((player) => {
        const baseName = player.name.trim().length
            ? player.name.trim()
            : `Player ${player.id}`;
        let uniqueName = baseName;
        let suffix = 2;

        while (takenNames.has(uniqueName)) {
            uniqueName = `${baseName} ${suffix}`;
            suffix += 1;
        }

        takenNames.add(uniqueName);
        return {
            ...player,
            name: uniqueName,
        };
    });
};

const sortResults = (results: ResultsEntry[]) =>
    [...results].sort((a, b) => {
        if (b.total !== a.total) {
            return b.total - a.total;
        }
        return a.name.localeCompare(b.name);
    });

export const aggregateResults = (
    currentResults: ResultsEntry[],
    endedPlayers: Player[],
) => {
    const next = [...currentResults];

    endedPlayers.forEach((player) => {
        const name = player.name.trim();
        const existingIndex = next.findIndex((entry) => entry.name === name);
        if (existingIndex === -1) {
            next.push({ name, total: player.score });
            return;
        }
        const entry = next[existingIndex];
        next[existingIndex] = {
            ...entry,
            total: entry.total + player.score,
        };
    });

    return sortResults(next);
};

type PaymentInput = {
    fan: number;
    payer: number | 'everyone';
    payee: number;
};

export const applyPayment = (players: Player[], input: PaymentInput) => {
    const basePoints = fanToPoints(input.fan);

    if (input.payer === 'everyone') {
        return players.map((player) => {
            if (player.id === input.payee) {
                return {
                    ...player,
                    score: player.score + basePoints * 3,
                };
            }
            return { ...player, score: player.score - basePoints };
        });
    }

    if (input.payer === input.payee) {
        return players;
    }

    return players.map((player) => {
        if (player.id === input.payee) {
            return { ...player, score: player.score + basePoints * 2 };
        }
        if (player.id === input.payer) {
            return { ...player, score: player.score - basePoints * 2 };
        }
        return player;
    });
};
