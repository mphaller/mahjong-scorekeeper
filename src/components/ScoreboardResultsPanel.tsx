import { memo } from 'react';
import type { ResultsEntry } from '../state/persistence';

type ScoreboardResultsPanelProps = {
    results: ResultsEntry[];
    onClearResults: () => void;
};

function ScoreboardResultsPanel({
    results,
    onClearResults,
}: ScoreboardResultsPanelProps) {
    const formatTotal = (total: number) =>
        total >= 0 ? `+${total}` : `${total}`;

    return (
        <section className="panel results-panel">
            <h2 className="eyebrow">Standings</h2>
            {results.length === 0 ? (
                <p className="results-empty">No games recorded yet.</p>
            ) : (
                <div className="results-list">
                    {results.map((entry) => (
                        <div className="results-row" key={entry.name}>
                            <span className="results-name">{entry.name}</span>
                            <span className="results-score">
                                {formatTotal(entry.total)}
                            </span>
                        </div>
                    ))}
                </div>
            )}
            <div className="results-actions">
                <button
                    className="button ghost"
                    onClick={onClearResults}
                    type="button"
                >
                    Clear Results
                </button>
            </div>
        </section>
    );
}

export default memo(ScoreboardResultsPanel);
