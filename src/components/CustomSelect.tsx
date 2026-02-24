import { useEffect, useId, useMemo, useRef, useState } from 'react';

export type SelectOption = {
    value: string;
    label: string;
    background: string;
};

type CustomSelectProps = {
    value: string;
    options: SelectOption[];
    onChange: (value: string) => void;
    disabled?: boolean;
    ariaLabel?: string;
};

function CustomSelect({
    value,
    options,
    onChange,
    disabled = false,
    ariaLabel,
}: CustomSelectProps) {
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const selectRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const listboxId = useId();

    const selectedIndex = useMemo(() => {
        const index = options.findIndex((option) => option.value === value);
        return index >= 0 ? index : 0;
    }, [options, value]);
    const selectedOption = options[selectedIndex];

    const closeMenu = (focusTrigger: boolean) => {
        setOpen(false);
        if (focusTrigger) {
            triggerRef.current?.focus();
        }
    };

    const focusOption = (index: number) => {
        if (!options.length) {
            return;
        }
        const nextIndex = Math.min(Math.max(index, 0), options.length - 1);
        setActiveIndex(nextIndex);
        optionRefs.current[nextIndex]?.focus();
    };

    const openMenu = (initialIndex: number) => {
        if (disabled || !options.length) {
            return;
        }
        const nextIndex = Math.min(Math.max(initialIndex, 0), options.length - 1);
        setActiveIndex(nextIndex);
        setOpen(true);
    };

    const selectAtIndex = (index: number) => {
        const option = options[index];
        if (!option) {
            return;
        }
        onChange(option.value);
        closeMenu(true);
    };

    useEffect(() => {
        if (!open) {
            return;
        }
        const handleClick = (event: MouseEvent) => {
            if (
                selectRef.current &&
                event.target instanceof Node &&
                !selectRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => {
            document.removeEventListener('mousedown', handleClick);
        };
    }, [open]);

    useEffect(() => {
        setActiveIndex(selectedIndex);
    }, [selectedIndex]);

    useEffect(() => {
        if (!open) {
            return;
        }
        optionRefs.current[activeIndex]?.focus();
    }, [activeIndex, open]);

    return (
        <div className="select" ref={selectRef}>
            <button
                type="button"
                className="select-trigger"
                ref={triggerRef}
                style={{ background: selectedOption?.background }}
                onClick={() => {
                    if (disabled) {
                        return;
                    }
                    if (open) {
                        closeMenu(false);
                        return;
                    }
                    openMenu(selectedIndex);
                }}
                onKeyDown={(event) => {
                    if (disabled) {
                        return;
                    }

                    if (event.key === 'ArrowDown') {
                        event.preventDefault();
                        if (!open) {
                            openMenu(selectedIndex);
                            return;
                        }
                        focusOption(activeIndex + 1);
                    }

                    if (event.key === 'ArrowUp') {
                        event.preventDefault();
                        if (!open) {
                            openMenu(selectedIndex);
                            return;
                        }
                        focusOption(activeIndex - 1);
                    }

                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        if (!open) {
                            openMenu(selectedIndex);
                            return;
                        }
                        selectAtIndex(activeIndex);
                    }

                    if (event.key === 'Escape' && open) {
                        event.preventDefault();
                        event.stopPropagation();
                        closeMenu(false);
                    }

                    if (event.key === 'Tab' && open) {
                        closeMenu(false);
                    }
                }}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-label={ariaLabel}
            >
                <span className="select-value">{selectedOption?.label}</span>
                <span className="select-chevron" aria-hidden="true" />
            </button>
            {open ? (
                <div className="select-menu" role="listbox" id={listboxId}>
                    {options.map((option, index) => (
                        <button
                            type="button"
                            key={option.value}
                            id={`${listboxId}-option-${index}`}
                            ref={(element) => {
                                optionRefs.current[index] = element;
                            }}
                            className={`select-option ${
                                option.value === value ? 'is-selected' : ''
                            }`}
                            style={{ background: option.background }}
                            role="option"
                            aria-selected={option.value === value}
                            tabIndex={index === activeIndex ? 0 : -1}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => {
                                selectAtIndex(index);
                            }}
                            onKeyDown={(event) => {
                                if (event.key === 'ArrowDown') {
                                    event.preventDefault();
                                    focusOption(activeIndex + 1);
                                }

                                if (event.key === 'ArrowUp') {
                                    event.preventDefault();
                                    focusOption(activeIndex - 1);
                                }

                                if (event.key === 'Home') {
                                    event.preventDefault();
                                    focusOption(0);
                                }

                                if (event.key === 'End') {
                                    event.preventDefault();
                                    focusOption(options.length - 1);
                                }

                                if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    selectAtIndex(activeIndex);
                                }

                                if (event.key === 'Escape') {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    closeMenu(true);
                                }

                                if (event.key === 'Tab') {
                                    closeMenu(false);
                                }
                            }}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            ) : null}
        </div>
    );
}

export default CustomSelect;
