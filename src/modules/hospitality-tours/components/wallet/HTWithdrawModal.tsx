import React, { useMemo, useState } from 'react';
import Modal from '@shared/components/Modal/Modal';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import PinCodeInput from '@shared/components/Forms/PinCodeInput';
import {
    useGetBanksQuery,
    useResolveAccountQuery,
    type Bank,
} from '@shared/api/payment.api';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import { useGetMyBusinessBankAccountQuery } from '../../api/business.api';
import {
    ACCOUNT_NUMBER_PATTERN,
    extractResolvedAccountName,
} from '../../utils/businessValidation';

export interface HTWithdrawModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentBalance?: number;
    onSuccessWithdraw?: (amount: number) => void;
}

type WithdrawStep = 'form' | 'pin';

const FALLBACK_BANKS: Array<{ label: string; value: string }> = [
    { label: 'Access Bank', value: '044' },
    { label: 'First Bank of Nigeria', value: '011' },
    { label: 'Guaranty Trust Bank (GTBank)', value: '058' },
    { label: 'Kuda Microfinance Bank', value: '50211' },
    { label: 'OPay Digital Services', value: '999992' },
    { label: 'United Bank for Africa (UBA)', value: '033' },
    { label: 'WEMA BANK', value: '035' },
    { label: 'Zenith Bank', value: '057' },
];

export default function HTWithdrawModal({
    isOpen,
    onClose,
    currentBalance = 98370.8,
    onSuccessWithdraw,
}: HTWithdrawModalProps) {
    const [step, setStep] = useState<WithdrawStep>('form');
    const [amount, setAmount] = useState('');
    const [selectedBankCode, setSelectedBankCode] = useState<string | null>(null);
    const [accountNumberInput, setAccountNumberInput] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch live banks & saved business payout account when modal opens
    const { data: banksResponse, isLoading: isLoadingBanks } = useGetBanksQuery(undefined, {
        skip: !isOpen,
    });
    const { data: savedAccountResponse } = useGetMyBusinessBankAccountQuery(undefined, {
        skip: !isOpen,
    });

    const bankOptions = useMemo(() => {
        const rawBanks: Bank[] = Array.isArray(banksResponse?.data) ? banksResponse.data : [];
        if (rawBanks.length === 0) return FALLBACK_BANKS;

        const seen = new Set<string>();
        return rawBanks
            .filter((b) => {
                if (!b?.code || !b?.name || seen.has(b.code)) return false;
                seen.add(b.code);
                return true;
            })
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((b) => ({ label: b.name, value: b.code }));
    }, [banksResponse]);

    const savedAccount = savedAccountResponse?.data;

    // Resolve default bank code & account number from saved payout account when untouched
    const effectiveBankCode = useMemo(() => {
        if (selectedBankCode !== null) return selectedBankCode;
        if (savedAccount?.bankCode) return savedAccount.bankCode;
        if (savedAccount?.bankName) {
            const matched = bankOptions.find(
                (opt) => opt.label.toLowerCase() === savedAccount.bankName.toLowerCase(),
            );
            if (matched) return matched.value;
        }
        return '035'; // WEMA BANK default
    }, [selectedBankCode, savedAccount, bankOptions]);

    const effectiveBankName = useMemo(() => {
        const matched = bankOptions.find((opt) => opt.value === effectiveBankCode);
        return matched?.label || savedAccount?.bankName || 'WEMA BANK';
    }, [bankOptions, effectiveBankCode, savedAccount?.bankName]);

    const effectiveAccountNumber =
        accountNumberInput !== null ? accountNumberInput : (savedAccount?.accountNumber ?? '');

    const cleanAccountNumber = effectiveAccountNumber.replace(/\D/g, '');
    const canResolve =
        isOpen && Boolean(effectiveBankCode) && ACCOUNT_NUMBER_PATTERN.test(cleanAccountNumber);

    const { data: resolvedResponse, isFetching: isResolvingAccount } = useResolveAccountQuery(
        { accountNumber: cleanAccountNumber, bankCode: effectiveBankCode },
        { skip: !canResolve },
    );

    const resolvedAccountName = useMemo(() => {
        const liveName = extractResolvedAccountName(resolvedResponse);
        if (liveName) return liveName;
        if (
            savedAccount?.accountName &&
            cleanAccountNumber === savedAccount.accountNumber
        ) {
            return savedAccount.accountName;
        }
        return '';
    }, [resolvedResponse, savedAccount, cleanAccountNumber]);

    const resetAndClose = () => {
        if (isSubmitting) return;
        setStep('form');
        setAmount('');
        setSelectedBankCode(null);
        setAccountNumberInput(null);
        setFormError(null);
        onClose();
    };

    const numericAmount = Number(amount.replace(/,/g, ''));

    const handleProceedToPin = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            setFormError('Please enter a valid withdrawal amount.');
            return;
        }
        if (numericAmount > currentBalance) {
            setFormError(
                `Insufficient balance. Available balance is NGN ${currentBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}.`,
            );
            return;
        }
        if (!effectiveBankCode) {
            setFormError('Please select a destination bank.');
            return;
        }
        if (!ACCOUNT_NUMBER_PATTERN.test(cleanAccountNumber)) {
            setFormError('Please enter a valid 10-digit account number.');
            return;
        }

        setStep('pin');
    };

    const handlePinComplete = () => {
        setIsSubmitting(true);
        window.setTimeout(() => {
            setIsSubmitting(false);
            onSuccessWithdraw?.(numericAmount);
            showSuccessToast(
                'Withdrawal Initiated',
                `NGN ${numericAmount.toLocaleString('en-US')} is on its way to ${effectiveBankName}.`,
            );
            setStep('form');
            setAmount('');
            setFormError(null);
            onClose();
        }, 600);
    };

    const modalTitle = step === 'form' ? 'Withdraw from Wallet' : 'Enter Transaction Pin';

    return (
        <Modal
            isOpen={isOpen}
            onClose={resetAndClose}
            title={modalTitle}
            maxWidth="max-w-[480px]"
            closeOnBackdropClick={!isSubmitting}
            closeOnEscape={!isSubmitting}
            className="p-6 sm:p-7"
        >
            {step === 'form' ? (
                <form onSubmit={handleProceedToPin} className="space-y-4 animate-fade-in">
                    {formError && (
                        <div
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
                        >
                            {formError}
                        </div>
                    )}

                    <Input
                        id="withdraw-amount"
                        name="amount"
                        type="number"
                        min="1"
                        step="any"
                        title="Withdrawal Amount"
                        placeholder="Enter Amount to Withdraw"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                    />

                    <Select
                        id="withdraw-bank"
                        name="bank"
                        title="Select Bank"
                        placeholder={isLoadingBanks ? 'Loading banks...' : 'Select your bank'}
                        options={bankOptions}
                        value={effectiveBankCode}
                        onChange={(code) => setSelectedBankCode(code)}
                        disabled={isLoadingBanks}
                        searchable
                        searchPlaceholder="Search bank..."
                        required
                    />

                    <div>
                        <Input
                            id="withdraw-account-number"
                            name="accountNumber"
                            title="Account Number"
                            placeholder="Enter 10-digit account number"
                            inputMode="numeric"
                            maxLength={10}
                            value={effectiveAccountNumber}
                            onChange={(e) =>
                                setAccountNumberInput(e.target.value.replace(/\D/g, '').slice(0, 10))
                            }
                            required
                        />

                        {/* Right-aligned resolved account holder name directly below input */}
                        <div className="mt-1.5 min-h-[18px] text-right">
                            {isResolvingAccount ? (
                                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                                    <span className="h-3 w-3 rounded-full border-2 border-slate-300 border-t-[#002E62] animate-spin" />
                                    Verifying account...
                                </span>
                            ) : resolvedAccountName ? (
                                <p className="text-xs font-medium text-[#52525B]">
                                    {resolvedAccountName}
                                </p>
                            ) : null}
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isResolvingAccount || !amount}
                            className="px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
                        >
                            Withdraw Fund
                        </button>
                    </div>
                </form>
            ) : (
                <div className="py-4 sm:py-6 text-center space-y-5 animate-fade-in">
                    <p className="text-xs sm:text-sm text-[#3F3F46] leading-relaxed max-w-sm mx-auto">
                        You are about to withdraw{' '}
                        <span className="font-bold text-[#1F9D55]">
                            NGN{numericAmount.toLocaleString('en-US')}
                        </span>{' '}
                        from your Kadamora wallet to{' '}
                        <span className="font-bold text-[#0F172A]">
                            {cleanAccountNumber} (
                            {resolvedAccountName ? `${resolvedAccountName} | ` : ''}
                            {effectiveBankName.toUpperCase()}).
                        </span>
                    </p>

                    <p className="text-xs sm:text-sm text-[#3F3F46] font-medium">
                        Enter your transaction Pin
                    </p>

                    <PinCodeInput
                        key={`withdraw-pin-${String(isOpen)}`}
                        length={4}
                        disabled={isSubmitting}
                        ariaLabelPrefix="Transaction PIN digit"
                        onComplete={handlePinComplete}
                    />

                    {isSubmitting ? (
                        <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-1">
                            <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 border-t-[#16A34A] animate-spin" />
                            <span>Processing withdrawal...</span>
                        </div>
                    ) : (
                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={() => setStep('form')}
                                className="text-xs font-semibold text-[#002E62] hover:underline cursor-pointer"
                            >
                                Edit withdrawal details
                            </button>
                        </div>
                    )}
                </div>
            )}
        </Modal>
    );
}
