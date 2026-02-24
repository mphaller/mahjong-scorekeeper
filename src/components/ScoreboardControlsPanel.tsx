import { memo } from 'react';

type ScoreboardControlsPanelProps = {
    gameEnded: boolean;
    onReset: () => void;
    onPay: () => void;
    onEnd: () => void;
};

function ScoreboardControlsPanel({
    gameEnded,
    onReset,
    onPay,
    onEnd,
}: ScoreboardControlsPanelProps) {
    return (
        <section className="panel controls-panel">
            <div className="toolbar">
                <button
                    className="button primary"
                    onClick={onPay}
                    disabled={gameEnded}
                    type="button"
                >
                    Payment
                </button>
                <button
                    className="button"
                    onClick={onEnd}
                    disabled={gameEnded}
                    type="button"
                >
                    End Game
                </button>
                <button className="button ghost" onClick={onReset} type="button">
                    New Game
                </button>
            </div>
        </section>
    );
}

export default memo(ScoreboardControlsPanel);
