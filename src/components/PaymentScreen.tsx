import { type FormEvent, type KeyboardEvent, useMemo, useState } from 'react';
import { fanToPoints, type Player } from '../mahjong.utils';
import { applyPayment } from '../domain/scorekeeper.domain';
import CustomSelect, { type SelectOption } from './CustomSelect';

type PaymentProps = {
    players: Player[];
    gameEnded: boolean;
    onCancel: () => void;
    onPay: (players: Player[]) => void;
};

function PaymentScreen({ players, gameEnded, onCancel, onPay }: PaymentProps) {
    const [fan, setFan] = useState('1');
    const [payer, setPayer] = useState('everyone');
    const [payee, setPayee] = useState(players[0]?.id.toString() ?? '1');

    const basePoints = useMemo(() => fanToPoints(Number(fan)), [fan]);
    const playerColor = (playerId: number) => `var(--player-${playerId})`;
    const playerOptions = players.map((player) => ({
        value: player.id.toString(),
        label: player.name,
        background: playerColor(player.id),
    }));
    const payerOptions: SelectOption[] = [
        { value: 'everyone', label: 'Everyone', background: 'var(--wind-bg)' },
        ...playerOptions,
    ];
    const isSelfPay = payer !== 'everyone' && payer === payee;

    const handlePay = () => {
        if (isSelfPay) {
            return;
        }

        onPay(
            applyPayment(players, {
                fan: Number(fan),
                payer: payer === 'everyone' ? 'everyone' : Number(payer),
                payee: Number(payee),
            }),
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (gameEnded || isSelfPay) {
            return;
        }
        handlePay();
    };

    const handleFormKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
        if (event.key !== 'Escape') {
            return;
        }
        event.preventDefault();
        onCancel();
    };

    return (
        <main className="panel payment-panel">
            <h2>Payment</h2>
            <form
                className="payment-form"
                onSubmit={handleSubmit}
                onKeyDown={handleFormKeyDown}
            >
                <label className="field">
                    <span>Fan (hand value)</span>
                    <input
                        type="number"
                        min="1"
                        className="fan-input"
                        value={fan}
                        onChange={(event) => setFan(event.target.value)}
                        disabled={gameEnded}
                    />
                </label>

                <div className="field-row">
                    <label className="field">
                        <CustomSelect
                            value={payer}
                            options={payerOptions}
                            onChange={setPayer}
                            disabled={gameEnded}
                            ariaLabel="Payer"
                        />
                    </label>

                    <span className="field-divider">pays</span>

                    <label className="field">
                        <CustomSelect
                            value={payee}
                            options={playerOptions}
                            onChange={setPayee}
                            disabled={gameEnded}
                            ariaLabel="Payee"
                        />
                    </label>
                </div>

                <div className="summary">
                    <div>
                        <span className="label">Base Points</span>
                        <strong>{basePoints}</strong>
                    </div>
                    <div>
                        <span className="label">Payment Rule</span>
                        <strong>
                            {payer === 'everyone' ? '1x total' : '2x total'}
                        </strong>
                    </div>
                </div>

                {isSelfPay ? (
                    <p className="error">
                        Payor and payee must be different players.
                    </p>
                ) : null}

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
                        disabled={gameEnded || isSelfPay}
                        type="submit"
                    >
                        Pay
                    </button>
                </div>
            </form>
        </main>
    );
}

export default PaymentScreen;
