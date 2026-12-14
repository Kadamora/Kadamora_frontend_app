import { useState } from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import CreateTransactionPinModal, {
    type TransactionPinModalMode,
} from './CreateTransactionPinModal';
import {
    PadlockPinIllustration,
    ShieldCheckIcon,
    WalletPinIllustration,
} from './TransactionPinIllustrations';

const PIN_BENEFITS = [
    'Approve withdrawals',
    'Protect your earnings',
    'Change it anytime',
] as const;

const KEEP_PIN_SAFE_TIPS = [
    'Avoid easy sequences like 1234, 0000 or your birth year.',
    'Kadamora will never ask for your PIN by phone, email or chat.',
    'Change your PIN straight away if you think someone else knows it.',
] as const;

const PIN_REQUIRED_ACTIONS = [
    'Withdrawing money from your wallet to your bank.',
    'Adding or changing your payout bank account.',
    'Changing your transaction PIN.',
] as const;

function formatChangedDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-GB', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
}

export default function TransactionPinTabView() {
    const userEmail = useAppSelector((s) => s.auth.user?.email) || 'charlesjohn@gmail.com';

    const [configuredPin, setConfiguredPin] = useState<string | null>(null);
    const [lastChangedLabel, setLastChangedLabel] = useState<string>('');
    const [isPinModalOpen, setIsPinModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<TransactionPinModalMode>('create');
    const [modalSessionKey, setModalSessionKey] = useState(0);

    const hasPinConfigured = configuredPin !== null;

    const openPinModal = (mode: TransactionPinModalMode) => {
        setModalMode(mode);
        setModalSessionKey((prev) => prev + 1);
        setIsPinModalOpen(true);
    };

    const handlePinSaved = (pin: string) => {
        const wasConfigured = hasPinConfigured;
        setConfiguredPin(pin);
        setLastChangedLabel(formatChangedDate(new Date()));
        showSuccessToast(
            wasConfigured
                ? 'Transaction PIN updated successfully.'
                : 'Transaction PIN set successfully.',
        );
    };

    return (
        <>
            {!hasPinConfigured ? (
                <div className="bg-white border border-[#E4E4E7] rounded-2xl px-6 py-12 sm:py-16 shadow-2xs flex flex-col items-center justify-center text-center min-h-[420px]">
                    <div className="flex flex-col items-center max-w-xl animate-fade-in">
                        <WalletPinIllustration className="mb-5" />

                        <h2 className="text-lg sm:text-xl font-bold text-[#002E62]">
                            Secure your wallet with a transaction PIN
                        </h2>

                        <p className="text-xs sm:text-sm text-[#52525B] mt-2.5 max-w-md leading-relaxed">
                            Set a 4-digit PIN to approve withdrawals and other wallet actions. Only you will know it,
                            and Kadamora will never ask you to share it.
                        </p>

                        {/* Feature highlights row */}
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 mt-5 mb-7">
                            {PIN_BENEFITS.map((benefit) => (
                                <span
                                    key={benefit}
                                    className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#52525B]"
                                >
                                    <FiCheckCircle className="h-4 w-4 text-[#16A34A] shrink-0" />
                                    {benefit}
                                </span>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => openPinModal('create')}
                            className="px-7 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
                        >
                            Set Transaction PIN
                        </button>

                        <p className="text-[11px] text-[#71717A] mt-3">
                            It takes less than a minute.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-7 shadow-2xs space-y-6 animate-fade-in">
                    {/* Active PIN Status Banner */}
                    <div className="bg-[#EDF9F1] border border-[#D1F0DC] rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="flex items-start sm:items-center gap-4">
                            <PadlockPinIllustration className="shrink-0" />

                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h2 className="text-base sm:text-lg font-bold text-[#002E62]">
                                        Transaction PIN
                                    </h2>
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#D1F0DC] text-[#16A34A] text-xs font-semibold">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                                        Active
                                    </span>
                                </div>

                                <p className="text-xs sm:text-sm text-[#52525B]">
                                    Your PIN is required to approve withdrawals and changes to your bank account.
                                </p>

                                {lastChangedLabel && (
                                    <p className="text-[11px] sm:text-xs text-[#71717A] pt-0.5">
                                        Last changed on {lastChangedLabel}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={() => openPinModal('change')}
                                className="px-5 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
                            >
                                Change PIN
                            </button>
                            <button
                                type="button"
                                onClick={() => openPinModal('reset')}
                                className="px-5 py-2.5 rounded-lg bg-white hover:bg-[#F0F5FF] text-[#002E62] border border-[#002E62]/30 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                                Forgot PIN?
                            </button>
                        </div>
                    </div>

                    {/* Two-Column Guidance Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Keep your PIN safe */}
                        <div className="bg-white border border-[#E4E4E7] rounded-xl p-5 sm:p-6 space-y-4">
                            <h3 className="text-sm font-bold text-[#002E62]">
                                Keep your PIN safe
                            </h3>
                            <ul className="space-y-3">
                                {KEEP_PIN_SAFE_TIPS.map((tip) => (
                                    <li
                                        key={tip}
                                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#52525B] leading-relaxed"
                                    >
                                        <ShieldCheckIcon className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                                        <span>{tip}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Your PIN is required for */}
                        <div className="bg-white border border-[#E4E4E7] rounded-xl p-5 sm:p-6 space-y-4">
                            <h3 className="text-sm font-bold text-[#002E62]">
                                Your PIN is required for
                            </h3>
                            <ul className="space-y-3">
                                {PIN_REQUIRED_ACTIONS.map((action) => (
                                    <li
                                        key={action}
                                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#52525B] leading-relaxed"
                                    >
                                        <FiCheckCircle className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                                        <span>{action}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            <CreateTransactionPinModal
                key={modalSessionKey}
                isOpen={isPinModalOpen}
                mode={modalMode}
                currentPin={configuredPin}
                userEmail={userEmail}
                onClose={() => setIsPinModalOpen(false)}
                onPinSaved={handlePinSaved}
            />
        </>
    );
}
