import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import CustomSelect, { type SelectOption } from './CustomSelect';

const options: SelectOption[] = [
    { value: 'alpha', label: 'Alpha', background: 'white' },
    { value: 'beta', label: 'Beta', background: 'white' },
    { value: 'gamma', label: 'Gamma', background: 'white' },
];

describe('CustomSelect', () => {
    it('opens/closes and exposes listbox semantics', async () => {
        const user = userEvent.setup();
        render(
            <CustomSelect
                value="beta"
                options={options}
                onChange={() => {}}
                ariaLabel="Example select"
            />,
        );

        const trigger = screen.getByRole('button', { name: 'Example select' });
        expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        await user.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('listbox')).toBeInTheDocument();
        expect(screen.getAllByRole('option')).toHaveLength(3);

        await user.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('supports keyboard navigation and selection', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        render(
            <CustomSelect
                value="beta"
                options={options}
                onChange={onChange}
                ariaLabel="Keyboard select"
            />,
        );

        const trigger = screen.getByRole('button', { name: 'Keyboard select' });
        trigger.focus();

        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('listbox')).toBeInTheDocument();
        await user.keyboard('{ArrowDown}');
        await user.keyboard('{Enter}');

        expect(onChange).toHaveBeenCalledWith('gamma');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('supports escape and tab close behavior', async () => {
        const user = userEvent.setup();
        render(
            <div>
                <CustomSelect
                    value="alpha"
                    options={options}
                    onChange={() => {}}
                    ariaLabel="Closeable select"
                />
                <button type="button">After</button>
            </div>,
        );

        const trigger = screen.getByRole('button', { name: 'Closeable select' });

        await user.click(trigger);
        const firstOption = screen.getByRole('option', { name: 'Alpha' });
        await waitFor(() => expect(firstOption).toHaveFocus());

        await user.keyboard('{Escape}');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(trigger).toHaveFocus();

        await user.click(trigger);
        expect(screen.getByRole('listbox')).toBeInTheDocument();
        await user.tab();
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('stays closed when disabled', async () => {
        const user = userEvent.setup();
        render(
            <CustomSelect
                value="alpha"
                options={options}
                onChange={() => {}}
                disabled
                ariaLabel="Disabled select"
            />,
        );

        const trigger = screen.getByRole('button', { name: 'Disabled select' });
        await user.click(trigger);
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
});
