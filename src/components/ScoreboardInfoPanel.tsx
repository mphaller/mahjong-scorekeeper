import { memo } from 'react';
import type { Wind } from '../mahjong.utils';
import { windNames } from '../mahjong.utils';

type ScoreboardInfoPanelProps = {
    gameEnded: boolean;
    prevailingWind: Wind;
    round: number;
    onOpenRoundScreen: () => void;
};

function ScoreboardInfoPanel({
    gameEnded,
    prevailingWind,
    round,
    onOpenRoundScreen,
}: ScoreboardInfoPanelProps) {
    return (
        <section className="panel info-panel">
            {gameEnded ? (
                <p className="game-state">Final</p>
            ) : (
                <button
                    type="button"
                    className="game-state game-state-button"
                    onClick={onOpenRoundScreen}
                >
                    {`${windNames[prevailingWind]} Round ${round}`}
                </button>
            )}
        </section>
    );
}

export default memo(ScoreboardInfoPanel);
