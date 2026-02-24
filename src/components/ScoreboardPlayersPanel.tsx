import { useEffect, useRef, useState } from 'react';
import { windSymbols, type Player } from '../mahjong.utils';

type ScoreboardPlayersPanelProps = {
    players: Player[];
    gameEnded: boolean;
    onSetDealer: (playerId: number) => void;
    onRenamePlayer: (playerId: number, nextName: string) => void;
    onUpdatePlayerScore: (playerId: number, nextScore: number) => void;
};

function ScoreboardPlayersPanel({
    players,
    gameEnded,
    onSetDealer,
    onRenamePlayer,
    onUpdatePlayerScore,
}: ScoreboardPlayersPanelProps) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [draftName, setDraftName] = useState('');
    const [editingScoreId, setEditingScoreId] = useState<number | null>(null);
    const [draftScore, setDraftScore] = useState('');
    const nameInputRef = useRef<HTMLInputElement | null>(null);
    const scoreInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (editingId !== null && nameInputRef.current) {
            nameInputRef.current.select();
        }
    }, [editingId]);

    useEffect(() => {
        if (editingScoreId !== null && scoreInputRef.current) {
            scoreInputRef.current.select();
        }
    }, [editingScoreId]);

    const startEditingName = (player: Player) => {
        if (gameEnded) {
            return;
        }
        setEditingId(player.id);
        setDraftName(player.name);
    };

    const commitName = (player: Player) => {
        const trimmed = draftName.trim();
        onRenamePlayer(player.id, trimmed.length ? trimmed : player.name);
        setEditingId(null);
        setDraftName('');
    };

    const cancelEditingName = () => {
        setEditingId(null);
        setDraftName('');
    };

    const startEditingScore = (player: Player) => {
        if (gameEnded) {
            return;
        }
        setEditingScoreId(player.id);
        setDraftScore(player.score.toString());
    };

    const commitScore = (player: Player) => {
        const parsed = Number(draftScore.trim());
        if (Number.isFinite(parsed)) {
            onUpdatePlayerScore(player.id, parsed);
        }
        setEditingScoreId(null);
        setDraftScore('');
    };

    const cancelEditingScore = () => {
        setEditingScoreId(null);
        setDraftScore('');
    };

    const formatScore = (score: number) =>
        gameEnded ? (score >= 0 ? `+${score}` : `\u25B2${score}`) : `${score}`;

    return (
        <section className="panel">
            <div className="players-grid">
                {players.map((player) => (
                    <article
                        key={player.id}
                        className={`player-row ${
                            gameEnded ? 'player-row-ended' : ''
                        }`}
                    >
                        {!gameEnded ? (
                            <button
                                type="button"
                                className={`player-cell wind-cell wind-button ${
                                    player.seatWind === 'E'
                                        ? 'wind-cell-east'
                                        : ''
                                }`}
                                onClick={() => onSetDealer(player.id)}
                            >
                                {windSymbols[player.seatWind]}
                            </button>
                        ) : null}
                        <div
                            className={`player-cell player-cell-main player-${player.id}`}
                        >
                            {editingId === player.id ? (
                                <input
                                    className="player-name-input"
                                    ref={nameInputRef}
                                    value={draftName}
                                    onChange={(event) => setDraftName(event.target.value)}
                                    maxLength={40}
                                    onBlur={() => commitName(player)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            commitName(player);
                                        }
                                        if (event.key === 'Escape') {
                                            cancelEditingName();
                                        }
                                    }}
                                    aria-label={`${player.name} name`}
                                />
                            ) : gameEnded ? (
                                <span className="player-name-text" title={player.name}>
                                    {player.name}
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    className="player-name-button"
                                    onClick={() => startEditingName(player)}
                                    aria-label={`${player.name} name`}
                                >
                                    <span className="player-name-text" title={player.name}>
                                        {player.name}
                                    </span>
                                </button>
                            )}
                        </div>
                        <div
                            className={`player-cell player-cell player-${player.id}`}
                        >
                            {editingScoreId === player.id ? (
                                <input
                                    className="player-score-input"
                                    ref={scoreInputRef}
                                    value={draftScore}
                                    onChange={(event) => setDraftScore(event.target.value)}
                                    onFocus={(event) => event.target.select()}
                                    onBlur={() => commitScore(player)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            commitScore(player);
                                        }
                                        if (event.key === 'Escape') {
                                            cancelEditingScore();
                                        }
                                    }}
                                    type="number"
                                    inputMode="numeric"
                                    disabled={gameEnded}
                                    autoFocus
                                />
                            ) : (
                                <button
                                    type="button"
                                    className="player-score-button"
                                    onClick={() => startEditingScore(player)}
                                >
                                    <span className="player-score">
                                        {formatScore(player.score)}
                                    </span>
                                </button>
                            )}
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default ScoreboardPlayersPanel;
