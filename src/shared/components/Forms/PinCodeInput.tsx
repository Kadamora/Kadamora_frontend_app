import { useEffect, useRef, useState } from 'react';

export interface PinCodeInputProps {
    length?: number;
    disabled?: boolean;
    autoFocus?: boolean;
    ariaLabelPrefix?: string;
    onChange?: (code: string) => void;
    onComplete?: (code: string) => void;
}

/**
 * Reusable circular green PIN / ticket code input.
 * Supports typing, Backspace, arrow-key navigation, and multi-digit paste.
 */
export default function PinCodeInput({
    length = 4,
    disabled = false,
    autoFocus = true,
    ariaLabelPrefix = 'PIN digit',
    onChange,
    onComplete,
}: PinCodeInputProps) {
    const [digits, setDigits] = useState<string[]>(() => Array(length).fill(''));
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const completeTimerRef = useRef<number | null>(null);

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

    const notify = (nextDigits: string[]) => {
        const joined = nextDigits.join('');
        onChange?.(joined);

        if (nextDigits.every((d) => /^\d$/.test(d))) {
            if (completeTimerRef.current) {
                window.clearTimeout(completeTimerRef.current);
            }
            completeTimerRef.current = window.setTimeout(() => {
                onComplete?.(joined);
            }, 220);
        }
    };

    const handleChange = (index: number, rawValue: string) => {
        if (disabled) return;
        const clean = rawValue.replace(/\D/g, '');

        if (!clean) {
            const next = [...digits];
            next[index] = '';
            setDigits(next);
            notify(next);
            return;
        }

        if (clean.length > 1) {
            const next = [...digits];
            for (let i = 0; i < clean.length && index + i < length; i += 1) {
                next[index + i] = clean[i];
            }
            setDigits(next);
            const nextFocus = Math.min(index + clean.length, length - 1);
            inputRefs.current[nextFocus]?.focus();
            notify(next);
            return;
        }

        const next = [...digits];
        next[index] = clean;
        setDigits(next);

        if (index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
        notify(next);
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !digits[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === 'ArrowLeft' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === 'ArrowRight' && index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    return (
        <div className="flex items-center justify-center gap-3.5 pt-1">
            {digits.map((digit, idx) => {
                const isFilled = Boolean(digit);
                return (
                    <div
                        key={idx}
                        onClick={() => inputRefs.current[idx]?.focus()}
                        className={`relative h-9 w-9 rounded-full border-2 flex items-center justify-center transition-all cursor-text ${
                            isFilled
                                ? 'border-[#22C55E] bg-emerald-50'
                                : 'border-[#86EFAC] bg-white focus-within:border-[#16A34A] focus-within:ring-2 focus-within:ring-emerald-500/20'
                        }`}
                    >
                        {isFilled && (
                            <span
                                aria-hidden="true"
                                className="pointer-events-none h-5 w-5 rounded-full bg-[#16A34A] animate-[fadeScale_.15s_ease-out]"
                            />
                        )}
                        <input
                            ref={(el) => {
                                inputRefs.current[idx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            maxLength={length}
                            value={digit}
                            disabled={disabled}
                            onChange={(e) => handleChange(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            aria-label={`${ariaLabelPrefix} ${idx + 1}`}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                    </div>
                );
            })}
        </div>
    );
}
