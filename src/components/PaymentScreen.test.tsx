import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { startingPlayers } from '../mahjong.utils';
import PaymentScreen from './PaymentScreen';

describe('PaymentScreen', () => {
    it('submits payment from keyboard Enter via form submit', async () => {
        const user = userEvent.setup();
        const onCancel = vi.fn();
        const onPay = vi.fn();

        render(
            <PaymentScreen
                players={startingPlayers}
                gameEnded={false}
                onCancel={onCancel}
                onPay={onPay}
            />,
        );

        const fanInput = screen.getByLabelText(/fan \(hand value\)/i);
        await user.clear(fanInput);
        await user.type(fanInput, '1{Enter}');

        expect(onCancel).not.toHaveBeenCalled();
        expect(onPay).toHaveBeenCalledTimes(1);
        expect(onPay).toHaveBeenCalledWith([
            { ...startingPlayers[0], score: 506 },
            { ...startingPlayers[1], score: 498 },
            { ...startingPlayers[2], score: 498 },
            { ...startingPlayers[3], score: 498 },
        ]);
    });
});
