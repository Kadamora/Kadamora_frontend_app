import { useEffect, useMemo, useRef, useState } from 'react';

export interface PinCodeInputProps {
    length?: number;
    disabled?: boolean;
    autoFocus?: boolean;
    /** Visual style: circular green dots (default) or rounded-square boxes for PIN setup modals. */
    variant?: 'circle' | 'box';
    /** Masks entered digits as dots (default: true). Set false to show visible OTP digits. */
    masked?: boolean;
    /** Highlights cells in red (used when PIN confirmation fails). */
    error?: boolean;
    /** Optional controlled value (string of digits up to `length`). */
    value?: string;
    ariaLabelPrefix?: string;
    onChange?: (code: string) => void;
    onComplete?: (code: string) => void;
    onSubmit?: () => void;
}

/**
 * Reusable PIN / verification code input.
 * Supports typing, Backspace, arrow-key navigation, multi-digit paste,
 * circular green dots (`variant="circle"`) and rounded-square boxes (`variant="box"`).
 */
export default function PinCodeInput({
    length = 4,
    disabled = false,
    autoFocus = true,
    variant = 'circle',
    masked = true,
    error = false,
    value,
    ariaLabelPrefix = 'PIN digit',
    onChange,
    onComplete,
    onSubmit,
}: PinCodeInputProps) {
    const [internalDigits, setInternalDigits] = useState<string[]>(() => Array(length).fill(''));
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const completeTimerRef = useRef<number | null>(null);

    const digits = useMemo(() => {
        if (value === undefined) return internalDigits;
        const clean = value.replace(/\D/g, '').slice(0, length);
        return Array.from({ length }, (_, idx) => clean[idx] ?? '');
    }, [value, internalDigits, length]);

    useEffect(() => {
        if (!autoFocus) return;
        const focusTimer = window.setTimeout(() => {
            inputRefs.current[0]?.focus();
        }, 60);
        return () => window.clearTimeout(focusTimer);
    }, [autoFocus]);

    useEffect(() => {
        return () => {
            if (completeTimerRef.current) {
                window.clearTimeout(completeTimerRef.current);
            }
        };
    }, []);

    const commitDigits = (nextDigits: string[]) => {
        if (value === undefined) {
            setInternalDigits(nextDigits);
        }

        const joined = nextDigits.join('');
        onChange?.(joined);

        if (onComplete && nextDigits.every((d) => /^\d$/.test(d))) {
            if (completeTimerRef.current) {
                window.clearTimeout(completeTimerRef.current);
            }
            completeTimerRef.current = window.setTimeout(() => {
                onComplete(joined);
            }, 220);
        }
    };

    const handleChange = (index: number, rawValue: string) => {
        if (disabled) return;
        const clean = rawValue.replace(/\D/g, '');

        if (!clean) {
            const next = [...digits];
            next[index] = '';
            commitDigits(next);
            return;
        }

        if (clean.length > 1) {
            const next = [...digits];
            for (let i = 0; i < clean.length && index + i < length; i += 1) {
                next[index + i] = clean[i];
            }
            const nextFocus = Math.min(index + clean.length, length - 1);
            inputRefs.current[nextFocus]?.focus();
            commitDigits(next);
            return;
        }

        const next = [...digits];
        next[index] = clean;

        if (index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
        commitDigits(next);
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace') {
            if (digits[index]) {
                const next = [...digits];
                next[index] = '';
                commitDigits(next);
                e.preventDefault();
            } else if (index > 0) {
                const next = [...digits];
                next[index - 1] = '';
                commitDigits(next);
                inputRefs.current[index - 1]?.focus();
                e.preventDefault();
            }
        } else if (e.key === 'ArrowLeft' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === 'ArrowRight' && index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        } else if (e.key === 'Enter' && digits.every((d) => /^\d$/.test(d))) {
            e.preventDefault();
            onSubmit?.();
        }
    };

    if (variant === 'box') {
        return (
            <div className="flex items-center justify-center gap-3.5 pt-1">
                {digits.map((digit, idx) => {
                    const isFilled = Boolean(digit);
                    const isFocused = focusedIndex === idx;

                    const borderClasses = error
                        ? 'border-[#DC2626] bg-white focus-within:ring-2 focus-within:ring-red-500/20'
                        : isFocused
                            ? 'border-[#16A34A] bg-white ring-2 ring-emerald-500/15'
                            : 'border-[#E0DEF7] bg-white hover:border-[#C7C5E8]';

                    return (
                        <div
                            key={idx}
                            onClick={() => inputRefs.current[idx]?.focus()}
                            className={`relative h-14 w-14 rounded-xl border-[1.5px] flex items-center justify-center transition-all cursor-text ${borderClasses}`}
                        >
                            {isFilled ? (
                                masked ? (
                                    <span
                                        aria-hidden="true"
                                        className={`pointer-events-none h-3 w-3 rounded-full animate-[fadeScale_.15s_ease-out] ${
                                            error ? 'bg-[#DC2626]' : 'bg-[#002E62]'
                                        }`}
                                    />
                                ) : (
                                    <span
                                        aria-hidden="true"
                                        className={`pointer-events-none text-lg font-bold leading-none animate-[fadeScale_.15s_ease-out] ${
                                            error ? 'text-[#DC2626]' : 'text-[#002E62]'
                                        }`}
                                    >
                                        {digit}
                                    </span>
                                )
                            ) : isFocused ? (
                                <span
                                    aria-hidden="true"
                                    className={`pointer-events-none w-[1.5px] h-5 rounded-full animate-pulse ${
                                        error ? 'bg-[#DC2626]' : 'bg-[#002E62]'
                                    }`}
                                />
                            ) : null}

                            <input
                                ref={(el) => {
                                    inputRefs.current[idx] = el;
                                }}
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={length}
                                value={digit}
                                disabled={disabled}
                                onFocus={() => setFocusedIndex(idx)}
                                onBlur={() => setFocusedIndex((prev) => (prev === idx ? null : prev))}
                                onChange={(e) => handleChange(idx, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(idx, e)}
                                aria-label={`${ariaLabelPrefix} ${idx + 1}`}
                                aria-invalid={error || undefined}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-text"
                            />
                        </div>
                    );
                })}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center gap-3.5 pt-1">
            {digits.map((digit, idx) => {
                const isFilled = Boolean(digit);
                return (
                    <div
                        key={idx}
                        onClick={() => inputRefs.current[idx]?.focus()}
                        className={`relative h-9 w-9 rounded-full border-2 flex items-center justify-center transition-all cursor-text ${
                            error
                                ? 'border-[#DC2626] bg-red-50'
                                : isFilled
                                    ? 'border-[#22C55E] bg-emerald-50'
                                    : 'border-[#86EFAC] bg-white focus-within:border-[#16A34A] focus-within:ring-2 focus-within:ring-emerald-500/20'
                        }`}
                    >
                        {isFilled && (
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none h-5 w-5 rounded-full animate-[fadeScale_.15s_ease-out] ${
                                    error ? 'bg-[#DC2626]' : 'bg-[#16A34A]'
                                }`}
                            />
                        )}
                        <input
                            ref={(el) => {
                                inputRefs.current[idx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={length}
                            value={digit}
                            disabled={disabled}
                            onFocus={() => setFocusedIndex(idx)}
                            onBlur={() => setFocusedIndex((prev) => (prev === idx ? null : prev))}
                            onChange={(e) => handleChange(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            aria-label={`${ariaLabelPrefix} ${idx + 1}`}
                            aria-invalid={error || undefined}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                    </div>
                );
            })}
        </div>
    );
}
