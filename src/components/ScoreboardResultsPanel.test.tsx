import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ScoreboardResultsPanel from './ScoreboardResultsPanel';

describe('ScoreboardResultsPanel', () => {
    it('renders empty state and clear action', async () => {
        const user = userEvent.setup();
        const onClearResults = vi.fn();

        render(
            <ScoreboardResultsPanel
                results={[]}
                onClearResults={onClearResults}
            />,
        );

        expect(screen.getByText('No games recorded yet.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Clear Results' }));
        expect(onClearResults).toHaveBeenCalledTimes(1);
    });

    it('renders standings rows with score formatting', () => {
        render(
            <ScoreboardResultsPanel
                results={[
                    { name: 'Tony', total: 25 },
                    { name: 'Jordan', total: -10 },
                ]}
                onClearResults={() => {}}
            />,
        );

        expect(screen.getByText('Tony')).toBeInTheDocument();
        expect(screen.getByText('+25')).toBeInTheDocument();
        expect(screen.getByText('Jordan')).toBeInTheDocument();
        expect(screen.getByText('-10')).toBeInTheDocument();
    });
});
