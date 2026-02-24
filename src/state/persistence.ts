import {
    defaultGameEnded,
    defaultPrevailingWind,
    defaultRound,
    startingPlayers,
    type Player,
    type Wind,
} from '../mahjong.utils';
import { coerceUniqueNames, type ResultsEntry } from '../domain/scorekeeper.domain';

export type ViewMode = 'scoreboard' | 'payment' | 'round';

export type { ResultsEntry } from '../domain/scorekeeper.domain';

export type PersistedState = {
    players: Player[];
    round: number;
    prevailingWind: Wind;
    view: ViewMode;
    gameEnded: boolean;
    results: ResultsEntry[];
};

const storageKey = 'mahjong-scorekeeper-state';
const maxNameLength = 40;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

const isWind = (value: unknown): value is Wind =>
    value === 'E' || value === 'S' || value === 'W' || value === 'N';

const sanitizePlayerName = (value: unknown, fallback: string) => {
    if (typeof value !== 'string') {
        return fallback;
    }
    const trimmed = value.trim();
    if (!trimmed.length) {
        return fallback;
    }
    return trimmed.slice(0, maxNameLength);
};

const sanitizePlayers = (value: unknown): Player[] => {
    const storedPlayers = Array.isArray(value) ? value : [];

    const sanitized = startingPlayers.map((baseline, index) => {
        const byId = storedPlayers.find(
            (candidate) =>
                isRecord(candidate) && candidate.id === baseline.id,
        );
        const byIndex = storedPlayers[index];
        const source = isRecord(byId)
            ? byId
            : isRecord(byIndex)
              ? byIndex
              : null;

        const score =
            source &&
            typeof source.score === 'number' &&
            Number.isFinite(source.score)
                ? Math.floor(source.score)
                : baseline.score;
        const seatWind =
            source && isWind(source.seatWind)
                ? source.seatWind
                : baseline.seatWind;
        const startingSeatWind =
            source && isWind(source.startingSeatWind)
                ? source.startingSeatWind
                : baseline.startingSeatWind;

        return {
            id: baseline.id,
            name: sanitizePlayerName(source?.name, baseline.name),
            score,
            seatWind,
            startingSeatWind,
        };
    });

    return coerceUniqueNames(sanitized);
};

const sanitizeRound = (value: unknown) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return defaultRound;
    }
    return Math.min(4, Math.max(1, Math.floor(value)));
};

const sanitizeView = (value: unknown): ViewMode =>
    value === 'scoreboard' || value === 'payment' || value === 'round'
        ? value
        : 'scoreboard';

const sanitizeResults = (value: unknown): ResultsEntry[] => {
    if (!Array.isArray(value)) {
        return [];
    }

    const totalsByName = new Map<string, number>();

    value.forEach((entry) => {
        if (!isRecord(entry)) {
            return;
        }

        const name = sanitizePlayerName(entry.name, '');
        if (!name.length) {
            return;
        }

        if (typeof entry.total !== 'number' || !Number.isFinite(entry.total)) {
            return;
        }

        const total = Math.floor(entry.total);
        totalsByName.set(name, (totalsByName.get(name) ?? 0) + total);
    });

    return Array.from(totalsByName.entries())
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => {
            if (b.total !== a.total) {
                return b.total - a.total;
            }
            return a.name.localeCompare(b.name);
        });
};

export const readStoredState = (): PersistedState | null => {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) {
            return null;
        }
        const parsed = JSON.parse(raw);
        if (!isRecord(parsed)) {
            return null;
        }

        return {
            players: sanitizePlayers(parsed.players),
            round: sanitizeRound(parsed.round),
            prevailingWind: isWind(parsed.prevailingWind)
                ? parsed.prevailingWind
                : defaultPrevailingWind,
            view: sanitizeView(parsed.view),
            gameEnded:
                typeof parsed.gameEnded === 'boolean'
                    ? parsed.gameEnded
                    : defaultGameEnded,
            results: sanitizeResults(parsed.results),
        };
    } catch (e) {
        console.error(e);
        return null;
    }
};

export const writeStoredState = (state: PersistedState) => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (e) {
        console.error(e);
    }
};
