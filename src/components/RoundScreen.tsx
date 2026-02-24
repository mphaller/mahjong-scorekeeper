import { type FormEvent, type KeyboardEvent, useState } from 'react';
import CustomSelect, { type SelectOption } from './CustomSelect';
import {
    getNextRoundState,
    type Wind,
    windNames,
    windSymbols,
    winds,
} from '../mahjong.utils';

type RoundScreenProps = {
    round: number;
    prevailingWind: Wind;
    gameEnded: boolean;
    onCancel: () => void;
    onApply: (round: number, prevailingWind: Wind) => void;
};

function RoundScreen({
    round,
    prevailingWind,
    gameEnded,
    onCancel,
    onApply,
}: RoundScreenProps) {
    const roundOptions: SelectOption[] = [
        { value: '1', label: 'Round 1', background: 'var(--wind-bg)' },
        { value: '2', label: 'Round 2', background: 'var(--wind-bg)' },
        { value: '3', label: 'Round 3', background: 'var(--wind-bg)' },
        { value: '4', label: 'Round 4', background: 'var(--wind-bg)' },
    ];
    const windOptions: SelectOption[] = winds.map((wind) => ({
        value: wind,
        label: `${windNames[wind]} (${windSymbols[wind]})`,
        background: 'var(--wind-bg)',
    }));

    const [draftRound, setDraftRound] = useState(() =>
        getNextRoundState(round, prevailingWind).nextRound.toString()
    );
    const [draftWind, setDraftWind] = useState<Wind>(
        () => getNextRoundState(round, prevailingWind).nextPrevailing
    );

    const handleSetRound = () => {
        const selectedRound = Number(draftRound);
        if (!Number.isFinite(selectedRound)) {
            return;
        }
        onApply(selectedRound, draftWind);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (gameEnded) {
            return;
        }
        handleSetRound();
    };

    const handleFormKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
        if (event.key !== 'Escape') {
            return;
        }
        event.preventDefault();
        onCancel();
    };

    return (
        <main className="panel round-panel">
            <h2>Round Setup</h2>
            <form
                className="round-form"
                onSubmit={handleSubmit}
                onKeyDown={handleFormKeyDown}
            >
                <label className="field">
                    <span>Prevailing Wind</span>
                    <CustomSelect
                        value={draftWind}
                        options={windOptions}
                        onChange={(value) => setDraftWind(value as Wind)}
                        disabled={gameEnded}
                        ariaLabel="Prevailing wind"
                    />
                </label>

                <label className="field">
                    <span>Round</span>
                    <CustomSelect
                        value={draftRound}
                        options={roundOptions}
                        onChange={setDraftRound}
                        disabled={gameEnded}
                        ariaLabel="Round"
                    />
                </label>

                <div className="summary">
                    <div>
                        <span className="label">Current</span>
                        <strong>{`${windNames[prevailingWind]} Round ${round}`}</strong>
                    </div>
                    <div>
                        <span className="label">Selected</span>
                        <strong>{`${windNames[draftWind]} Round ${draftRound}`}</strong>
                    </div>
                </div>

                <div className="toolbar">
                    <button
                        className="button ghost"
                        onClick={onCancel}
                        type="button"
                    >
                        Cancel
                    </button>
                    <button
                        className="button primary"
                        disabled={gameEnded}
                        type="submit"
                    >
                        Set Round
                    </button>
                </div>
            </form>
        </main>
    );
}

export default RoundScreen;
