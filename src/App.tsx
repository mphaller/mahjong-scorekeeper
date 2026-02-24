import { useEffect, useRef, useState } from 'react';
import { atom, useAtom } from 'jotai';
import './App.css';
import {
    applyEndGameBonuses,
    defaultGameEnded,
    defaultPrevailingWind,
    defaultRound,
    getRoundProgress,
    rotateSeatWindsBy,
    setDealerWind,
    startingPlayers,
    type Player,
    type Wind,
} from './mahjong.utils';
import PaymentScreen from './components/PaymentScreen';
import RoundScreen from './components/RoundScreen';
import ScoreboardView from './components/ScoreboardView';
import {
    aggregateResults,
    ensureUniquePlayerName,
} from './domain/scorekeeper.domain';
import {
    readStoredState,
    writeStoredState,
    type ResultsEntry,
    type ViewMode,
} from './state/persistence';

const playersAtom = atom<Player[]>(startingPlayers);
const roundAtom = atom(defaultRound);
const prevailingWindAtom = atom<Wind>(defaultPrevailingWind);
const viewAtom = atom<ViewMode>('scoreboard');
const gameEndedAtom = atom(defaultGameEnded);

function App() {
    const [players, setPlayers] = useAtom(playersAtom);
    const [round, setRound] = useAtom(roundAtom);
    const [prevailingWind, setPrevailingWind] = useAtom(prevailingWindAtom);
    const [view, setView] = useAtom(viewAtom);
    const [gameEnded, setGameEnded] = useAtom(gameEndedAtom);
    const [results, setResults] = useState<ResultsEntry[]>(
        () => readStoredState()?.results ?? [],
    );
    const hydratedRef = useRef(false);

    const handleReset = () => {
        setPlayers((current) =>
            current.map((player, index) => {
                const baseline = startingPlayers[index];
                if (!baseline) {
                    return player;
                }
                return {
                    ...player,
                    id: baseline.id,
                    score: baseline.score,
                    seatWind: baseline.seatWind,
                    startingSeatWind: baseline.startingSeatWind,
                    name: player.name,
                };
            }),
        );
        setRound(defaultRound);
        setPrevailingWind(defaultPrevailingWind);
        setGameEnded(defaultGameEnded);
    };

    const handleSetDealer = (playerId: number) => {
        if (gameEnded) {
            return;
        }
        setPlayers((current) => setDealerWind(current, playerId));
    };

    const handleSetRoundState = (selectedRound: number, selectedWind: Wind) => {
        if (gameEnded) {
            return;
        }
        const currentProgress = getRoundProgress(round, prevailingWind);
        const targetProgress = getRoundProgress(selectedRound, selectedWind);
        const roundDelta = targetProgress - currentProgress;

        setPlayers((current) => rotateSeatWindsBy(current, roundDelta));
        setRound(Math.min(4, Math.max(1, Math.floor(selectedRound))));
        setPrevailingWind(selectedWind);
    };

    const handleEndGame = () => {
        const endedPlayers = applyEndGameBonuses(players);
        setPlayers(endedPlayers);
        setResults((current) => aggregateResults(current, endedPlayers));
        setGameEnded(true);
    };

    const handleClearResults = () => {
        setResults([]);
    };

    useEffect(() => {
        const stored = readStoredState();
        if (stored) {
            setPlayers(stored.players);
            setRound(stored.round);
            setPrevailingWind(stored.prevailingWind);
            setView(stored.view);
            setGameEnded(stored.gameEnded);
        }
        hydratedRef.current = true;
    }, [setPlayers, setRound, setPrevailingWind, setView, setGameEnded]);

    useEffect(() => {
        if (!hydratedRef.current) {
            return;
        }
        writeStoredState({
            players,
            round,
            prevailingWind,
            view,
            gameEnded,
            results,
        });
    }, [players, round, prevailingWind, view, gameEnded, results]);

    const handleRenamePlayer = (playerId: number, nextNameInput: string) => {
        if (gameEnded) {
            return;
        }

        const trimmed = nextNameInput.trim();
        setPlayers((current) =>
            current.map((player) => {
                if (player.id !== playerId) {
                    return player;
                }
                const nextNameBase = trimmed.length ? trimmed : player.name;
                const nextName = ensureUniquePlayerName(
                    nextNameBase,
                    playerId,
                    current,
                );
                return {
                    ...player,
                    name: nextName,
                };
            }),
        );
    };

    const handleUpdatePlayerScore = (playerId: number, nextScore: number) => {
        if (gameEnded) {
            return;
        }

        setPlayers((current) =>
            current.map((player) =>
                player.id === playerId
                    ? { ...player, score: Math.floor(nextScore) }
                    : player,
            ),
        );
    };

    return (
        <div className="app">
            <header className="header">
                <div>
                    <h1 className="eyebrow">Empire Mahjong Club Scorekeeper</h1>
                </div>
            </header>

            {view === 'scoreboard' ? (
                <ScoreboardView
                    players={players}
                    gameEnded={gameEnded}
                    results={results}
                    prevailingWind={prevailingWind}
                    round={round}
                    onOpenRoundScreen={() => setView('round')}
                    onSetDealer={handleSetDealer}
                    onRenamePlayer={handleRenamePlayer}
                    onUpdatePlayerScore={handleUpdatePlayerScore}
                    onReset={handleReset}
                    onClearResults={handleClearResults}
                    onPay={() => setView('payment')}
                    onEnd={handleEndGame}
                />
            ) : view === 'payment' ? (
                <PaymentScreen
                    players={players}
                    gameEnded={gameEnded}
                    onCancel={() => setView('scoreboard')}
                    onPay={(updated) => {
                        setPlayers(updated);
                        setView('scoreboard');
                    }}
                />
            ) : (
                <RoundScreen
                    round={round}
                    prevailingWind={prevailingWind}
                    gameEnded={gameEnded}
                    onCancel={() => setView('scoreboard')}
                    onApply={(selectedRound, selectedWind) => {
                        handleSetRoundState(selectedRound, selectedWind);
                        setView('scoreboard');
                    }}
                />
            )}
        </div>
    );
}

export default App;
