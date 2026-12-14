import { useEffect, useState } from 'react';
import Modal from '@shared/components/Modal/Modal';
import PinCodeInput from '@shared/components/Forms/PinCodeInput';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import {
    PinSetShieldIllustration,
    ResetCodeEmailIllustration,
} from './TransactionPinIllustrations';

export type TransactionPinModalMode = 'create' | 'change' | 'reset';

export interface CreateTransactionPinModalProps {
    isOpen: boolean;
    mode?: TransactionPinModalMode;
    /** Currently configured PIN (used to validate Step 1 of the Change PIN flow). */
    currentPin?: string | null;
    /** Account email displayed during the Forgot / Reset PIN verification flow. */
    userEmail?: string;
    onClose: () => void;
    onPinSaved?: (pin: string) => void;
}

type FlowStep =
    | 'reset-intro'
    | 'verify-otp'
    | 'verify-current'
    | 'new-pin'
    | 'confirm-pin'
    | 'success';

const PIN_LENGTH = 4;
const MAX_CURRENT_PIN_ATTEMPTS = 3;
const RESEND_COOLDOWN_SECONDS = 45;

function getInitialStep(mode: TransactionPinModalMode): FlowStep {
    if (mode === 'change') return 'verify-current';
    if (mode === 'reset') return 'reset-intro';
    return 'new-pin';
}

function formatCountdown(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface PinStepProgressProps {
    total: 2 | 3;
    completedCount: number;
}

function PinStepProgress({ total, completedCount }: PinStepProgressProps) {
    return (
        <div
            className="flex items-center justify-center gap-2"
            aria-label={`Step ${completedCount} of ${total}`}
        >
            {Array.from({ length: total }, (_, idx) => {
                const isActive = idx < completedCount;
                return (
                    <span
                        key={idx}
                        className={`h-[3.5px] w-11 rounded-full transition-colors ${
                            isActive ? 'bg-[#16A34A]' : 'bg-[#E0DEF7]'
                        }`}
                    />
                );
            })}
        </div>
    );
}

/**
 * Unified multi-step modal supporting:
 * 1. Create Transaction PIN (2 steps: Enter PIN -> Confirm PIN -> Success)
 * 2. Change Transaction PIN (3 steps: Current PIN -> New PIN -> Confirm new PIN -> Success)
 * 3. Reset / Forgot Transaction PIN (Intro -> Email OTP -> New PIN -> Confirm new PIN -> Success)
 */
export default function CreateTransactionPinModal({
    isOpen,
    mode = 'create',
    currentPin = null,
    userEmail = 'charlesjohn@gmail.com',
    onClose,
    onPinSaved,
}: CreateTransactionPinModalProps) {
    const [activeMode, setActiveMode] = useState<TransactionPinModalMode>(mode);
    const [step, setStep] = useState<FlowStep>(() => getInitialStep(mode));

    // Change flow: Current PIN verification state
    const [currentPinInput, setCurrentPinInput] = useState('');
    const [attemptsLeft, setAttemptsLeft] = useState(MAX_CURRENT_PIN_ATTEMPTS);
    const [currentPinError, setCurrentPinError] = useState<string | null>(null);

    // Reset flow: Email OTP state + resend timer
    const [otpCode, setOtpCode] = useState('');
    const [otpError, setOtpError] = useState<string | null>(null);
    const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN_SECONDS);

    // Shared New PIN + Confirm PIN state
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [hasMismatchError, setHasMismatchError] = useState(false);

    // Countdown timer while on Email OTP verification step
    useEffect(() => {
        if (!isOpen || step !== 'verify-otp' || resendSeconds <= 0) return;

        const timer = window.setInterval(() => {
            setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [isOpen, step, resendSeconds]);

    const handleClose = () => {
        onClose();
    };

    const switchToResetFlow = () => {
        setActiveMode('reset');
        setStep('reset-intro');
        setCurrentPinInput('');
        setCurrentPinError(null);
        setOtpCode('');
        setOtpError(null);
    };

    // --- Flow B: Reset Intro -> Verify OTP ---
    const handleSendResetCode = () => {
        setOtpCode('');
        setOtpError(null);
        setResendSeconds(RESEND_COOLDOWN_SECONDS);
        setStep('verify-otp');
        showSuccessToast(`Verification code sent to ${userEmail}.`);
    };

    const handleResendCode = () => {
        if (resendSeconds > 0) return;
        setOtpCode('');
        setOtpError(null);
        setResendSeconds(RESEND_COOLDOWN_SECONDS);
        showSuccessToast(`A new verification code has been sent to ${userEmail}.`);
    };

    const handleOtpChange = (val: string) => {
        setOtpCode(val);
        if (otpError) setOtpError(null);
    };

    const handleVerifyOtp = () => {
        if (otpCode.length !== PIN_LENGTH) return;
        setNewPin('');
        setConfirmPin('');
        setHasMismatchError(false);
        setStep('new-pin');
    };

    // --- Flow A: Verify Current PIN ---
    const handleCurrentPinChange = (val: string) => {
        setCurrentPinInput(val);
        if (currentPinError) setCurrentPinError(null);
    };

    const handleVerifyCurrentPin = () => {
        if (currentPinInput.length !== PIN_LENGTH || attemptsLeft <= 0) return;

        if (currentPin && currentPinInput !== currentPin) {
            const nextAttempts = Math.max(0, attemptsLeft - 1);
            setAttemptsLeft(nextAttempts);
            if (nextAttempts === 0) {
                setCurrentPinError('Too many incorrect attempts. Please reset your PIN.');
            } else {
                setCurrentPinError(
                    `Incorrect PIN. You have ${nextAttempts} ${nextAttempts === 1 ? 'attempt' : 'attempts'} left.`,
                );
            }
            return;
        }

        setNewPin('');
        setConfirmPin('');
        setHasMismatchError(false);
        setStep('new-pin');
    };

    // --- Shared: New PIN -> Confirm PIN -> Save ---
    const handleContinueNewPin = () => {
        if (newPin.length !== PIN_LENGTH) return;
        setConfirmPin('');
        setHasMismatchError(false);
        setStep('confirm-pin');
    };

    const handleConfirmChange = (value: string) => {
        setConfirmPin(value);
        if (hasMismatchError) {
            setHasMismatchError(false);
        }
    };

    const handleSavePin = () => {
        if (confirmPin.length !== PIN_LENGTH) return;

        if (confirmPin !== newPin) {
            setHasMismatchError(true);
            return;
        }

        onPinSaved?.(confirmPin);
        setStep('success');
    };

    const isHeaderless = step === 'reset-intro' || step === 'success';
    const isThreeStepFlow = activeMode === 'change' || activeMode === 'reset';

    const modalTitle = (() => {
        if (isHeaderless) return undefined;
        if (step === 'verify-otp') return 'Enter Verification Code';
        if (activeMode === 'change') return 'Change Transaction PIN';
        if (activeMode === 'reset') {
            return step === 'confirm-pin' ? 'Confirm Transaction PIN' : 'Reset Transaction PIN';
        }
        return step === 'confirm-pin' ? 'Confirm Transaction PIN' : 'Create Transaction PIN';
    })();

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={modalTitle}
            showCloseButton={!isHeaderless}
            maxWidth={isHeaderless ? 'max-w-[440px]' : 'max-w-[480px]'}
        >
            {/* STEP: Reset PIN Intro (Image 3) */}
            {step === 'reset-intro' && (
                <div className="flex flex-col items-center text-center py-4 px-2 space-y-5 animate-fade-in">
                    <ResetCodeEmailIllustration />

                    <div className="space-y-2">
                        <h3 className="text-xl font-bold text-[#002E62]">Reset Your Transaction PIN</h3>
                        <p className="text-sm text-[#52525B] max-w-[330px] leading-relaxed">
                            We&apos;ll send a 4-digit code to{' '}
                            <span className="font-medium text-[#18181B]">{userEmail}</span> to confirm it&apos;s you.
                            Then you can choose a new PIN.
                        </p>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-1">
                        <button
                            type="button"
                            onClick={handleSendResetCode}
                            className="px-7 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
                        >
                            Send Code
                        </button>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-7 py-2.5 rounded-lg bg-white hover:bg-[#F0F5FF] text-[#002E62] border border-[#002E62]/30 text-sm font-semibold transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* STEP 1/3 (Reset): Enter Email Verification Code (Image 4) */}
            {step === 'verify-otp' && (
                <div className="flex flex-col items-center text-center space-y-5 pt-1 animate-fade-in">
                    <PinStepProgress total={3} completedCount={1} />

                    <p className="text-sm text-[#52525B] max-w-[330px] leading-relaxed">
                        Enter the 4-digit code we sent to{' '}
                        <span className="font-medium text-[#18181B]">{userEmail}</span>.
                    </p>

                    <div className="space-y-3.5 w-full pt-1">
                        {otpError ? (
                            <p role="alert" className="text-sm font-semibold text-[#DC2626]">
                                {otpError}
                            </p>
                        ) : resendSeconds > 0 ? (
                            <p className="text-sm font-bold text-[#002E62]">
                                Didn&apos;t get it? Resend code in {formatCountdown(resendSeconds)}
                            </p>
                        ) : (
                            <p className="text-sm font-semibold text-[#52525B]">
                                Didn&apos;t get it?{' '}
                                <button
                                    type="button"
                                    onClick={handleResendCode}
                                    className="text-[#16A34A] font-bold hover:underline cursor-pointer"
                                >
                                    Resend code
                                </button>
                            </p>
                        )}

                        <PinCodeInput
                            key="pin-verify-otp-step"
                            variant="box"
                            masked={false}
                            length={PIN_LENGTH}
                            value={otpCode}
                            error={Boolean(otpError)}
                            onChange={handleOtpChange}
                            onSubmit={handleVerifyOtp}
                            ariaLabelPrefix="Verification code digit"
                        />
                    </div>

                    <div className="w-full pt-3">
                        <button
                            type="button"
                            onClick={handleVerifyOtp}
                            disabled={otpCode.length !== PIN_LENGTH}
                            className="w-full py-3 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
                        >
                            Verify
                        </button>
                    </div>
                </div>
            )}

            {/* STEP 1/3 (Change): Verify Current PIN (Image 1 top row) */}
            {step === 'verify-current' && (
                <div className="flex flex-col items-center text-center space-y-5 pt-1 animate-fade-in">
                    <PinStepProgress total={3} completedCount={1} />

                    <p className="text-sm text-[#52525B] max-w-[340px] leading-relaxed">
                        For your security, enter your current PIN first.
                    </p>

                    <div className="space-y-3.5 w-full pt-1">
                        {currentPinError ? (
                            <p role="alert" className="text-sm font-semibold text-[#DC2626]">
                                {currentPinError}
                            </p>
                        ) : (
                            <p className="text-sm font-bold text-[#002E62]">Current PIN</p>
                        )}

                        <PinCodeInput
                            key="pin-verify-current-step"
                            variant="box"
                            length={PIN_LENGTH}
                            value={currentPinInput}
                            disabled={attemptsLeft <= 0}
                            error={Boolean(currentPinError)}
                            onChange={handleCurrentPinChange}
                            onSubmit={handleVerifyCurrentPin}
                            ariaLabelPrefix="Current transaction PIN digit"
                        />
                    </div>

                    <div className="w-full pt-2 space-y-3.5">
                        <button
                            type="button"
                            onClick={handleVerifyCurrentPin}
                            disabled={currentPinInput.length !== PIN_LENGTH || attemptsLeft <= 0}
                            className="w-full py-3 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
                        >
                            Continue
                        </button>

                        <button
                            type="button"
                            onClick={switchToResetFlow}
                            className="text-xs sm:text-sm font-semibold text-[#16A34A] hover:underline cursor-pointer"
                        >
                            Forgot PIN?
                        </button>
                    </div>
                </div>
            )}

            {/* STEP: Enter New PIN (1/2 for Create, 2/3 for Change & Reset) */}
            {step === 'new-pin' && (
                <div className="flex flex-col items-center text-center space-y-5 pt-1 animate-fade-in">
                    <PinStepProgress
                        total={isThreeStepFlow ? 3 : 2}
                        completedCount={isThreeStepFlow ? 2 : 1}
                    />

                    <p className="text-sm text-[#52525B] max-w-[340px] leading-relaxed">
                        {isThreeStepFlow
                            ? 'Choose a new 4-digit PIN. Avoid easy sequences like 1234 or 0000.'
                            : "Choose a 4-digit PIN. You'll use it to approve withdrawals and other wallet actions."}
                    </p>

                    <div className="space-y-3.5 w-full pt-1">
                        <p className="text-sm font-bold text-[#002E62]">
                            {isThreeStepFlow ? 'New PIN' : 'Enter a new PIN'}
                        </p>
                        <PinCodeInput
                            key={`pin-new-step-${activeMode}`}
                            variant="box"
                            length={PIN_LENGTH}
                            value={newPin}
                            onChange={setNewPin}
                            onSubmit={handleContinueNewPin}
                            ariaLabelPrefix="New transaction PIN digit"
                        />
                    </div>

                    <div className="w-full pt-3">
                        <button
                            type="button"
                            onClick={handleContinueNewPin}
                            disabled={newPin.length !== PIN_LENGTH}
                            className="w-full py-3 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}

            {/* STEP: Confirm New PIN (2/2 for Create, 3/3 for Change & Reset) */}
            {step === 'confirm-pin' && (
                <div className="flex flex-col items-center text-center space-y-5 pt-1 animate-fade-in">
                    <PinStepProgress
                        total={isThreeStepFlow ? 3 : 2}
                        completedCount={isThreeStepFlow ? 3 : 2}
                    />

                    <p className="text-sm text-[#52525B] max-w-[340px] leading-relaxed">
                        {isThreeStepFlow
                            ? 'Re-enter your new PIN to confirm the change.'
                            : "Re-enter your 4-digit PIN to make sure it's correct."}
                    </p>

                    <div className="space-y-3.5 w-full pt-1">
                        {hasMismatchError ? (
                            <p role="alert" className="text-sm font-semibold text-[#DC2626]">
                                PINs don&apos;t match. Please try again.
                            </p>
                        ) : (
                            <p className="text-sm font-bold text-[#002E62]">
                                {isThreeStepFlow ? 'Confirm new PIN' : 'Confirm your PIN'}
                            </p>
                        )}

                        <PinCodeInput
                            key={`pin-confirm-step-${activeMode}`}
                            variant="box"
                            length={PIN_LENGTH}
                            value={confirmPin}
                            error={hasMismatchError}
                            onChange={handleConfirmChange}
                            onSubmit={handleSavePin}
                            ariaLabelPrefix="Confirm transaction PIN digit"
                        />
                    </div>

                    <div className="w-full pt-3">
                        <button
                            type="button"
                            onClick={handleSavePin}
                            disabled={confirmPin.length !== PIN_LENGTH}
                            className="w-full py-3 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
                        >
                            {isThreeStepFlow ? 'Update PIN' : 'Set PIN'}
                        </button>
                    </div>
                </div>
            )}

            {/* STEP: Success (Image 2 for Change/Reset, Shield illustration for Create) */}
            {step === 'success' && (
                <div className="flex flex-col items-center text-center py-4 px-2 space-y-4 animate-fade-in">
                    <PinSetShieldIllustration />

                    <div className="space-y-2">
                        <h3 className="text-xl font-bold text-[#002E62]">
                            {activeMode === 'create'
                                ? 'Transaction PIN Set'
                                : 'PIN Changed Successfully'}
                        </h3>
                        <p className="text-sm text-[#52525B] max-w-[320px] leading-relaxed">
                            {activeMode === 'create'
                                ? "Your wallet is now protected. You'll use this PIN to approve withdrawals and bank account changes."
                                : 'Your new PIN is active. Use it the next time you withdraw or update your bank account.'}
                        </p>
                    </div>

                    <div className="pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-10 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    );
}
