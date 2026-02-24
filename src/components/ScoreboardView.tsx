import type { Player, Wind } from '../mahjong.utils';
import type { ResultsEntry } from '../state/persistence';
import ScoreboardControlsPanel from './ScoreboardControlsPanel';
import ScoreboardInfoPanel from './ScoreboardInfoPanel';
import ScoreboardPlayersPanel from './ScoreboardPlayersPanel';
import ScoreboardResultsPanel from './ScoreboardResultsPanel';

type ScoreboardViewProps = {
    players: Player[];
    gameEnded: boolean;
    results: ResultsEntry[];
    prevailingWind: Wind;
    round: number;
    onOpenRoundScreen: () => void;
    onSetDealer: (playerId: number) => void;
    onRenamePlayer: (playerId: number, nextName: string) => void;
    onUpdatePlayerScore: (playerId: number, nextScore: number) => void;
    onReset: () => void;
    onClearResults: () => void;
    onPay: () => void;
    onEnd: () => void;
};

function ScoreboardView({
    players,
    gameEnded,
    results,
    prevailingWind,
    round,
    onOpenRoundScreen,
    onSetDealer,
    onRenamePlayer,
    onUpdatePlayerScore,
    onReset,
    onClearResults,
    onPay,
    onEnd,
}: ScoreboardViewProps) {
    return (
        <main className={`board ${gameEnded ? 'board-ended' : ''}`}>
            <ScoreboardPlayersPanel
                players={players}
                gameEnded={gameEnded}
                onSetDealer={onSetDealer}
                onRenamePlayer={onRenamePlayer}
                onUpdatePlayerScore={onUpdatePlayerScore}
            />
            <ScoreboardInfoPanel
                gameEnded={gameEnded}
                prevailingWind={prevailingWind}
                round={round}
                onOpenRoundScreen={onOpenRoundScreen}
            />
            <ScoreboardControlsPanel
                gameEnded={gameEnded}
                onReset={onReset}
                onPay={onPay}
                onEnd={onEnd}
            />
            <ScoreboardResultsPanel
                results={results}
                onClearResults={onClearResults}
            />
        </main>
    );
}

export default ScoreboardView;
