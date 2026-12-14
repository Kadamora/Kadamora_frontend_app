import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import Label from './Label';

interface SelectOption {
    label: string;
    value: string;
}

interface SelectProps {
    title?: string;
    containerClassName?: string;
    className?: string;
    placeholder?: string;
    options?: SelectOption[];
    value?: string;
    onChange?: (value: string) => void;
    required?: boolean;
    disabled?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    /** Enables keyboard/keypad type-ahead jumping & scrolling without a search bar (default: true). */
    typeahead?: boolean;
    id?: string;
    name?: string;
}

const TYPEAHEAD_RESET_MS = 700;

export default function Select({
    title,
    containerClassName = '',
    className = '',
    placeholder = 'Select an option',
    options = [],
    value,
    onChange,
    required,
    disabled,
    searchable = false,
    searchPlaceholder = 'Search...',
    typeahead = true,
    id,
    name,
}: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
    const [internalOption, setInternalOption] = useState<SelectOption | null>(null);

    const selectRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const listboxRef = useRef<HTMLDivElement>(null);
    const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
    const typeaheadBufferRef = useRef('');
    const typeaheadTimerRef = useRef<number | null>(null);

    const selectedOption = useMemo<SelectOption | null>(() => {
        if (value !== undefined) {
            return value ? options.find((opt) => opt.value === value) || null : null;
        }
        return internalOption;
    }, [value, options, internalOption]);

    const filteredOptions = useMemo(() => {
        if (searchable && searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            return options.filter((opt) => opt.label.toLowerCase().includes(q));
        }
        return options;
    }, [options, searchable, searchQuery]);

    const resetTypeahead = useCallback(() => {
        typeaheadBufferRef.current = '';
        if (typeaheadTimerRef.current !== null) {
            window.clearTimeout(typeaheadTimerRef.current);
            typeaheadTimerRef.current = null;
        }
    }, []);

    const closeDropdown = useCallback(
        (restoreFocus = false) => {
            setIsOpen(false);
            setSearchQuery('');
            setHighlightedIndex(-1);
            resetTypeahead();
            if (restoreFocus) {
                triggerRef.current?.focus();
            }
        },
        [resetTypeahead],
    );

    const scrollOptionIntoView = useCallback((index: number) => {
        const optionEl = optionRefs.current[index];
        if (optionEl) {
            optionEl.scrollIntoView({ block: 'nearest' });
        }
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
                closeDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [closeDropdown]);

    useEffect(() => {
        return () => {
            if (typeaheadTimerRef.current !== null) {
                window.clearTimeout(typeaheadTimerRef.current);
            }
        };
    }, []);

    // Focus the listbox container when opened (for non-searchable type-ahead) and scroll selected item into view
    useEffect(() => {
        if (!isOpen) return;

        if (!searchable && listboxRef.current) {
            listboxRef.current.focus({ preventScroll: true });
        }

        const initialIndex = selectedOption
            ? filteredOptions.findIndex((opt) => opt.value === selectedOption.value)
            : 0;
        if (initialIndex >= 0) {
            const frame = window.requestAnimationFrame(() => {
                scrollOptionIntoView(initialIndex);
            });
            return () => window.cancelAnimationFrame(frame);
        }
        // Intentionally run only when the dropdown opens so mouse hover never forces scroll jumps
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, searchable]);

    const openDropdown = () => {
        if (disabled) return;
        const selectedIdx = selectedOption
            ? options.findIndex((opt) => opt.value === selectedOption.value)
            : -1;
        setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : options.length > 0 ? 0 : -1);
        setIsOpen(true);
    };

    const handleSelect = (option: SelectOption) => {
        if (value === undefined) {
            setInternalOption(option);
        }
        closeDropdown(true);
        onChange?.(option.value);
    };

    const toggleDropdown = () => {
        if (disabled) return;
        if (isOpen) {
            closeDropdown(false);
        } else {
            openDropdown();
        }
    };

    const handleTypeaheadChar = (char: string) => {
        if (filteredOptions.length === 0) return;

        const lowerChar = char.toLowerCase();
        const prevBuffer = typeaheadBufferRef.current;

        if (typeaheadTimerRef.current !== null) {
            window.clearTimeout(typeaheadTimerRef.current);
        }
        typeaheadTimerRef.current = window.setTimeout(() => {
            typeaheadBufferRef.current = '';
            typeaheadTimerRef.current = null;
        }, TYPEAHEAD_RESET_MS);

        // If the same single letter is pressed repeatedly (e.g. "O" -> Ogun, "O" -> Ondo, "O" -> Osun), cycle matches
        const isRepeatedSingleChar = prevBuffer.length === 1 && prevBuffer === lowerChar;
        const query = isRepeatedSingleChar ? lowerChar : `${prevBuffer}${lowerChar}`;
        typeaheadBufferRef.current = query;

        const total = filteredOptions.length;
        const startIndex = isRepeatedSingleChar
            ? (highlightedIndex + 1 + total) % total
            : 0;

        // 1. Prefer startsWith match
        let matchIndex = -1;
        for (let offset = 0; offset < total; offset += 1) {
            const idx = (startIndex + offset) % total;
            if (filteredOptions[idx].label.toLowerCase().startsWith(query)) {
                matchIndex = idx;
                break;
            }
        }

        // 2. Fallback: if multi-char buffer didn't match, try startsWith on just the newly typed letter
        if (matchIndex === -1 && query.length > 1) {
            const singleStart = (highlightedIndex + 1 + total) % total;
            for (let offset = 0; offset < total; offset += 1) {
                const idx = (singleStart + offset) % total;
                if (filteredOptions[idx].label.toLowerCase().startsWith(lowerChar)) {
                    matchIndex = idx;
                    typeaheadBufferRef.current = lowerChar;
                    break;
                }
            }
        }

        // 3. Final fallback: substring match for partial word typing
        if (matchIndex === -1) {
            matchIndex = filteredOptions.findIndex((opt) =>
                opt.label.toLowerCase().includes(query),
            );
        }

        if (matchIndex !== -1) {
            setHighlightedIndex(matchIndex);
            scrollOptionIntoView(matchIndex);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (disabled) return;

        if (!isOpen) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openDropdown();
            } else if (
                typeahead &&
                !searchable &&
                e.key.length === 1 &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey
            ) {
                e.preventDefault();
                openDropdown();
                handleTypeaheadChar(e.key);
            }
            return;
        }

        switch (e.key) {
            case 'Escape':
                e.preventDefault();
                closeDropdown(true);
                return;
            case 'Tab':
                closeDropdown(false);
                return;
            case 'ArrowDown':
                e.preventDefault();
                if (filteredOptions.length > 0) {
                    const next = highlightedIndex < filteredOptions.length - 1 ? highlightedIndex + 1 : 0;
                    setHighlightedIndex(next);
                    scrollOptionIntoView(next);
                }
                return;
            case 'ArrowUp':
                e.preventDefault();
                if (filteredOptions.length > 0) {
                    const next = highlightedIndex > 0 ? highlightedIndex - 1 : filteredOptions.length - 1;
                    setHighlightedIndex(next);
                    scrollOptionIntoView(next);
                }
                return;
            case 'Home':
            case 'PageUp':
                e.preventDefault();
                if (filteredOptions.length > 0) {
                    setHighlightedIndex(0);
                    scrollOptionIntoView(0);
                }
                return;
            case 'End':
            case 'PageDown':
                e.preventDefault();
                if (filteredOptions.length > 0) {
                    const last = filteredOptions.length - 1;
                    setHighlightedIndex(last);
                    scrollOptionIntoView(last);
                }
                return;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
                    handleSelect(filteredOptions[highlightedIndex]);
                }
                return;
            case ' ':
                if (!searchable && typeaheadBufferRef.current.length > 0) {
                    e.preventDefault();
                    handleTypeaheadChar(' ');
                } else if (!searchable) {
                    e.preventDefault();
                    if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
                        handleSelect(filteredOptions[highlightedIndex]);
                    }
                }
                return;
            default:
                if (
                    typeahead &&
                    !searchable &&
                    e.key.length === 1 &&
                    !e.ctrlKey &&
                    !e.metaKey &&
                    !e.altKey
                ) {
                    e.preventDefault();
                    handleTypeaheadChar(e.key);
                }
        }
    };

    return (
        <div className={containerClassName}>
            {title && (
                <Label htmlFor={id} required={required}>
                    {title}
                </Label>
            )}
            <div className="relative" ref={selectRef}>
                {/* Hidden input for form submission */}
                <input type="hidden" name={name} value={selectedOption?.value || ''} />

                {/* Custom select trigger */}
                <button
                    ref={triggerRef}
                    id={id}
                    type="button"
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-haspopup="listbox"
                    onClick={toggleDropdown}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    className={`w-full px-4 py-3 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-[#F7F7FD] focus:bg-white text-[14px] flex items-center justify-between ${
                        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${className}`}
                >
                    <span
                        className={`flex-1 text-left truncate ${selectedOption ? 'text-[#1a1a1a]' : 'text-[#52525B]'}`}
                    >
                        {selectedOption?.label || placeholder}
                    </span>
                    <svg
                        className={`h-4 w-4 text-[#64748B] transition-transform duration-200 shrink-0 ml-2 ${
                            isOpen ? 'rotate-180' : ''
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                    </svg>
                </button>

                {/* Dropdown options */}
                {isOpen && (
                    <div
                        ref={listboxRef}
                        role="listbox"
                        tabIndex={-1}
                        onKeyDown={handleKeyDown}
                        className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E0DEF7] rounded-lg shadow-lg z-[60] max-h-60 overflow-y-auto outline-none"
                    >
                        {searchable && (
                            <div className="sticky top-0 bg-white p-2 border-b border-[#F1F5F9] z-10">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setHighlightedIndex(0);
                                    }}
                                    placeholder={searchPlaceholder}
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-full px-3 py-2 text-[13px] border border-[#E0DEF7] rounded-md bg-[#F7F7FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002E62]/40"
                                    autoFocus
                                />
                            </div>
                        )}
                        {filteredOptions.map((option, idx) => {
                            const isSelected = selectedOption?.value === option.value;
                            const isHighlighted = idx === highlightedIndex;
                            return (
                                <div
                                    key={option.value}
                                    ref={(el) => {
                                        optionRefs.current[idx] = el;
                                    }}
                                    role="option"
                                    aria-selected={isSelected}
                                    onMouseEnter={() => setHighlightedIndex(idx)}
                                    onClick={() => handleSelect(option)}
                                    className={`w-full px-4 py-3 cursor-pointer text-left text-[14px] transition-colors border-b border-[#F1F5F9] last:border-b-0 flex items-center justify-start ${
                                        isHighlighted
                                            ? 'bg-[#EBF3FF] text-[#002E62] font-semibold'
                                            : isSelected
                                                ? 'bg-[#F7F7FD] font-semibold text-[#002E62]'
                                                : 'text-[#374151] hover:bg-[#F7F7FD]'
                                    }`}
                                >
                                    <span className="text-left truncate">{option.label}</span>
                                </div>
                            );
                        })}
                        {filteredOptions.length === 0 && (
                            <div className="px-4 py-3 text-left text-[14px] text-[#64748B]">
                                {searchable && searchQuery.trim() ? 'No matching options' : 'No options available'}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
