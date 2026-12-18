import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import {
    FiArrowLeft,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiCopy,
    FiCreditCard,
    FiInfo,
    FiMapPin,
    FiShield,
    FiUsers,
} from 'react-icons/fi';
import { ChevronRight } from 'lucide-react';
import { useAppSelector } from '@store/hooks';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import ErrorState from '@shared/components/Feedback/ErrorState';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import { useGetExploreListingByIdQuery } from '../api/explore.api';
import {
    mapExploreListingDetail,
    type MappedPublicListingDetail,
    type SelectableBookingOption,
} from '../utils/exploreDetailMapper';

interface BookingLocationState {
    listing?: MappedPublicListingDetail;
    selectedOption?: SelectableBookingOption;
}

const SERVICE_FEE_AMOUNT = 750;
const TRANSFER_BANK_NAME = 'Wema Bank';
const TRANSFER_ACCOUNT_NUMBER = '015119521001';

const RESORT_TICKET_OPTIONS: Array<{ id: string; label: string; price: number }> = [
    { id: 'none', label: 'Room Stay Only (No Entry Pass)', price: 0 },
    { id: 'day-pass', label: 'Day Pass / Entry Fee - ₦5,000', price: 5000 },
];

function getTodayYmd(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseYmd(dateStr: string): Date | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function formatSingleDate(dateStr: string): string {
    const d = parseYmd(dateStr);
    if (!d) return dateStr;
    return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
}

function formatBookingDateRange(startStr: string, endStr: string): string {
    const start = parseYmd(startStr);
    const end = parseYmd(endStr);
    if (!start) return '';
    if (!end) return formatSingleDate(startStr);

    const sMonth = start.toLocaleString('en-US', { month: 'long' });
    const sDay = start.getDate();
    const sYear = start.getFullYear();

    const eMonth = end.toLocaleString('en-US', { month: 'long' });
    const eDay = end.getDate();
    const eYear = end.getFullYear();

    if (sYear === eYear && sMonth === eMonth && sDay === eDay) {
        return `${sMonth} ${sDay}, ${sYear}`;
    }
    if (sYear === eYear && sMonth === eMonth) {
        return `${sMonth} ${sDay}-${eDay}, ${sYear}`;
    }
    if (sYear === eYear) {
        return `${sMonth} ${sDay} - ${eMonth} ${eDay}, ${sYear}`;
    }
    return `${sMonth} ${sDay}, ${sYear} - ${eMonth} ${eDay}, ${eYear}`;
}

function calculateNights(checkIn: string, checkOut: string): number {
    const start = parseYmd(checkIn);
    const end = parseYmd(checkOut);
    if (!start || !end) return 1;
    const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
}

function formatCardNumber(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function HTBookingPage() {
    const { listingId = '' } = useParams<{ listingId: string }>();
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const user = useAppSelector((s) => s.auth.user);

    const routeState = (location.state as BookingLocationState | null) ?? null;
    const tierParam = searchParams.get('tier');
    const todayYmd = useMemo(() => getTodayYmd(), []);

    // Fallback fetch if user refreshed or navigated directly via URL
    const {
        data: fetchedListingResponse,
        isLoading: isLoadingListing,
        isError: isListingError,
        refetch: refetchListing,
    } = useGetExploreListingByIdQuery(listingId, {
        skip: !listingId || Boolean(routeState?.listing),
    });

    const listing: MappedPublicListingDetail | null = useMemo(() => {
        if (routeState?.listing) return routeState.listing;
        if (!fetchedListingResponse?.data) return null;
        return mapExploreListingDetail(fetchedListingResponse.data);
    }, [routeState, fetchedListingResponse]);

    const listingType = listing?.listingType ?? 'city_destination';
    const isFestival = listingType === 'event_festival';
    const isPark = listingType === 'park_nature';
    const isResort = listingType === 'hotel_resort';

    // Selectable tier/room ID (initialized from router state or ?tier= param)
    const initialOptionId = useMemo(() => {
        if (routeState?.selectedOption?.id) return routeState.selectedOption.id;
        if (listing && tierParam) {
            const match = listing.bookingOptions.find((opt) => opt.id === tierParam);
            if (match) return match.id;
        }
        return listing?.bookingOptions[0]?.id ?? '';
    }, [routeState, listing, tierParam]);

    const [selectedOptionId, setSelectedOptionId] = useState<string>(initialOptionId);

    useEffect(() => {
        if (initialOptionId && !selectedOptionId) {
            setSelectedOptionId(initialOptionId);
        }
    }, [initialOptionId, selectedOptionId]);

    const selectedOption: SelectableBookingOption | null = useMemo(() => {
        if (!listing) return routeState?.selectedOption ?? null;
        return (
            listing.bookingOptions.find((opt) => opt.id === selectedOptionId) ??
            routeState?.selectedOption ??
            listing.bookingOptions[0] ??
            null
        );
    }, [listing, selectedOptionId, routeState]);

    // Step state: 'details' -> 'payment' -> 'confirmed'
    const [step, setStep] = useState<'details' | 'payment' | 'confirmed'>('details');
    const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer'>('card');

    // Step 1 shared & category-specific fields
    const [quantity, setQuantity] = useState(1);
    const [visitDate, setVisitDate] = useState(''); // Park single date
    const [resortTicketId, setResortTicketId] = useState<string>('none'); // Resort optional entry ticket
    const [guestCount, setGuestCount] = useState(1); // Resort Number of Guest
    const [checkInDate, setCheckInDate] = useState(''); // Resort Date Range start
    const [checkOutDate, setCheckOutDate] = useState(''); // Resort Date Range end
    const [remarks, setRemarks] = useState('');

    // Contact Info (pre-filled from signed-in user)
    const [fullName, setFullName] = useState(() =>
        [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim(),
    );
    const [email, setEmail] = useState(() => user?.email || '');
    const [phone, setPhone] = useState(() => user?.phoneNumber || '');
    const [formError, setFormError] = useState<string | null>(null);

    // Step 2 Card form fields
    const [cardHolderName, setCardHolderName] = useState(() =>
        [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim(),
    );
    const [cardNumber, setCardNumber] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');
    const [bookingRef, setBookingRef] = useState<string>('');

    const maxQuantity = useMemo(() => {
        if (
            selectedOption?.availableQuantity &&
            selectedOption.availableQuantity > 0 &&
            selectedOption.availableQuantity < 10
        ) {
            return selectedOption.availableQuantity;
        }
        return 10;
    }, [selectedOption]);

    const maxGuests = useMemo(() => {
        if (selectedOption?.maxGuests && selectedOption.maxGuests > 0) {
            return Math.min(selectedOption.maxGuests, 20);
        }
        return 10;
    }, [selectedOption]);

    // Clamp quantity / guests if user switches ticket/room type
    useEffect(() => {
        if (quantity > maxQuantity) setQuantity(maxQuantity);
    }, [quantity, maxQuantity]);

    useEffect(() => {
        if (guestCount > maxGuests) setGuestCount(maxGuests);
    }, [guestCount, maxGuests]);

    // Pricing calculations
    const nightsCount = isResort ? calculateNights(checkInDate, checkOutDate) : 1;
    const activeResortTicket = useMemo(
        () => RESORT_TICKET_OPTIONS.find((t) => t.id === resortTicketId) ?? RESORT_TICKET_OPTIONS[0],
        [resortTicketId],
    );

    const primaryUnitPrice = selectedOption?.priceNumeric ?? 0;
    const primarySubtotal = isResort
        ? primaryUnitPrice * nightsCount
        : primaryUnitPrice * quantity;
    const resortTicketSubtotal =
        isResort && activeResortTicket.price > 0 ? activeResortTicket.price * quantity : 0;

    const combinedSubtotal = primarySubtotal + resortTicketSubtotal;
    const serviceFee = combinedSubtotal > 0 ? SERVICE_FEE_AMOUNT : 0;
    const totalAmount = combinedSubtotal + serviceFee;

    // Order Summary displayed date
    const summaryDateLabel = useMemo(() => {
        if (isPark && visitDate) return formatSingleDate(visitDate);
        if (isResort && checkInDate) {
            return formatBookingDateRange(checkInDate, checkOutDate);
        }
        return listing?.dateLabel || 'Always Available';
    }, [isPark, visitDate, isResort, checkInDate, checkOutDate, listing]);

    const handleContinueFromDetails = () => {
        if (isPark && !visitDate) {
            setFormError('Please select a visit date to proceed.');
            return;
        }
        if (isResort) {
            if (!selectedOption) {
                setFormError('Please select a room type to proceed.');
                return;
            }
            if (!checkInDate || !checkOutDate) {
                setFormError('Please select both check-in and check-out dates for your stay.');
                return;
            }
            if (checkOutDate < checkInDate) {
                setFormError('Check-out date cannot be before check-in date.');
                return;
            }
        }
        if (!fullName.trim() || !email.trim() || !phone.trim()) {
            setFormError('Please fill in your full name, email address, and phone number.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setFormError('Please enter a valid email address.');
            return;
        }
        setFormError(null);

        if (totalAmount <= 0) {
            const ref = `KDM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
            setBookingRef(ref);
            setStep('confirmed');
            showSuccessToast('Booking Confirmed', `Reference ${ref} has been reserved.`);
            return;
        }

        if (!cardHolderName.trim()) {
            setCardHolderName(fullName.trim());
        }
        setStep('payment');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCompletePayment = () => {
        if (paymentMethod === 'card') {
            const cleanDigits = cardNumber.replace(/\D/g, '');
            if (!cardHolderName.trim()) {
                setFormError('Please enter the card holder name.');
                return;
            }
            if (cleanDigits.length < 13) {
                setFormError('Please enter a valid card number.');
                return;
            }
            if (!/^\d{2}\/\d{2}$/.test(expiryDate.trim())) {
                setFormError('Please enter a valid expiry date (MM/YY).');
                return;
            }
            if (cvv.replace(/\D/g, '').length < 3) {
                setFormError('Please enter a valid 3 or 4 digit CVV.');
                return;
            }
        }

        setFormError(null);
        const ref = `KDM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        setBookingRef(ref);
        setStep('confirmed');
        showSuccessToast(
            paymentMethod === 'transfer' ? 'Transfer Submitted' : 'Booking Confirmed',
            `Your booking reference is ${ref}.`,
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCopyAccountNumber = async () => {
        try {
            await navigator.clipboard.writeText(TRANSFER_ACCOUNT_NUMBER);
            showSuccessToast('Copied', 'Account number copied to clipboard.');
        } catch {
            showErrorToast('Copy Failed', 'Could not copy account number.');
        }
    };

    const ctaLabel =
        step === 'details'
            ? totalAmount > 0
                ? 'Continue to Payment'
                : 'Confirm Booking'
            : paymentMethod === 'transfer'
              ? "I've Made Payment"
              : 'Continue to Payment';

    const inputClassName =
        'w-full h-11 rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] px-3.5 text-xs sm:text-sm text-[#091E42] placeholder:text-[#94A3B8] outline-none focus:border-[#00A63E] focus:bg-white transition-colors';

    const selectClassName =
        'w-full h-11 rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] px-3.5 text-xs sm:text-sm text-[#091E42] outline-none focus:border-[#00A63E] focus:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

    return (
        <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
            <SEO
                title={
                    listing
                        ? `Complete Your Booking - ${listing.title} | Kadamora`
                        : 'Complete Your Booking - Kadamora'
                }
                description="Complete your ticket or stay booking securely on Kadamora Hospitality & Tours."
            />

            <div className="bg-[#FAFCFB] pt-6 sm:pt-10 pb-20 min-h-[75vh]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    {/* Header & Breadcrumb */}
                    <div className="space-y-1.5">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#002E62] tracking-tight">
                            Complete Your Booking
                        </h1>
                        <nav className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                            <Link
                                to="/hospitality-tours"
                                className="hover:text-[#002E62] transition-colors"
                            >
                                Home
                            </Link>
                            <ChevronRight className="h-3.5 w-3.5" />
                            {listing && (
                                <>
                                    <Link
                                        to={`/hospitality-tours/explore/${listing.id}`}
                                        className="hover:text-[#002E62] transition-colors max-w-[180px] truncate"
                                    >
                                        {listing.title}
                                    </Link>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </>
                            )}
                            <span className="text-[#00A63E] font-medium">Booking</span>
                        </nav>
                    </div>

                    {isLoadingListing && !listing ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
                            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-8 h-[460px]" />
                            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 h-[460px]" />
                        </div>
                    ) : (isListingError || !listing || !selectedOption) && !isLoadingListing ? (
                        <div className="max-w-xl mx-auto py-12">
                            <ErrorState
                                title="Unable to load booking details"
                                message="Please return to the listing page and select a ticket or room option to continue."
                                onRetry={() => refetchListing()}
                            />
                        </div>
                    ) : step === 'confirmed' ? (
                        <div className="max-w-2xl mx-auto bg-white border border-[#E4E4E7] rounded-2xl p-8 sm:p-10 shadow-2xs text-center space-y-6">
                            <div className="mx-auto h-14 w-14 rounded-full bg-[#DCFCE7] text-[#00A63E] flex items-center justify-center">
                                <FiCheckCircle className="h-7 w-7" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-xl sm:text-2xl font-extrabold text-[#002E62]">
                                    {paymentMethod === 'transfer' && totalAmount > 0
                                        ? 'Payment Confirmation Received'
                                        : 'Booking Confirmed!'}
                                </h2>
                                <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
                                    {paymentMethod === 'transfer' && totalAmount > 0
                                        ? `We've recorded your bank transfer notification for ${listing!.title}. Confirmation details will be sent to ${email}.`
                                        : `Your reservation for ${listing!.title} has been confirmed. A copy of your booking receipt has been prepared for ${email}.`}
                                </p>
                            </div>

                            <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-5 text-left space-y-2.5 text-xs sm:text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Booking Reference</span>
                                    <span className="font-bold text-[#002E62]">{bookingRef}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Experience</span>
                                    <span className="font-semibold text-[#091E42]">
                                        {listing!.title}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Selection</span>
                                    <span className="font-semibold text-[#091E42]">
                                        {isResort
                                            ? `${selectedOption!.title} × ${nightsCount} night${nightsCount > 1 ? 's' : ''} (${guestCount} guest${guestCount > 1 ? 's' : ''})`
                                            : `${selectedOption!.title} × ${quantity}`}
                                    </span>
                                </div>
                                {(visitDate || checkInDate) && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-500">Date</span>
                                        <span className="font-semibold text-[#091E42]">
                                            {summaryDateLabel}
                                        </span>
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Guest</span>
                                    <span className="font-semibold text-[#091E42]">{fullName}</span>
                                </div>
                                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                                    <span className="font-bold text-[#002E62]">Total</span>
                                    <span className="font-extrabold text-[#00A63E]">
                                        {totalAmount > 0
                                            ? `₦${totalAmount.toLocaleString('en-NG')}`
                                            : 'Free Entry'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => navigate('/hospitality-tours/explore')}
                                    className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#00A63E] hover:bg-[#008F35] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                                >
                                    Explore More Listings
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate(`/hospitality-tours/explore/${listing!.id}`)
                                    }
                                    className="w-full sm:w-auto px-6 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#002E62] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                                >
                                    Back to Listing
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Left Column: Category-specific Booking Details or Payment Information */}
                            <div className="lg:col-span-7 bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6">
                                {formError && (
                                    <div
                                        role="alert"
                                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700"
                                    >
                                        {formError}
                                    </div>
                                )}

                                {step === 'details' ? (
                                    <>
                                        {/* Booking Details Section (tailored per listing category) */}
                                        <div className="space-y-4">
                                            <h2 className="text-base sm:text-lg font-bold text-[#002E62]">
                                                Booking Details
                                            </h2>

                                            {/* 1. FESTIVAL (event_festival): Select Ticket Type + Number of Tickets | Remarks */}
                                            {isFestival && (
                                                <>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="festival-ticket-type"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Select Ticket Type
                                                            </label>
                                                            <select
                                                                id="festival-ticket-type"
                                                                value={selectedOption!.id}
                                                                onChange={(e) =>
                                                                    setSelectedOptionId(
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {listing!.bookingOptions.map(
                                                                    (opt) => (
                                                                        <option
                                                                            key={opt.id}
                                                                            value={opt.id}
                                                                        >
                                                                            {opt.title} -{' '}
                                                                            {opt.priceLabel}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="festival-quantity"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Number of Tickets
                                                            </label>
                                                            <select
                                                                id="festival-quantity"
                                                                value={quantity}
                                                                onChange={(e) =>
                                                                    setQuantity(
                                                                        Number(e.target.value),
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {Array.from(
                                                                    { length: maxQuantity },
                                                                    (_, i) => i + 1,
                                                                ).map((num) => (
                                                                    <option key={num} value={num}>
                                                                        {num}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="booking-remarks"
                                                            className="block text-xs font-semibold text-[#002E62]"
                                                        >
                                                            Remarks
                                                        </label>
                                                        <textarea
                                                            id="booking-remarks"
                                                            rows={3}
                                                            value={remarks}
                                                            onChange={(e) =>
                                                                setRemarks(e.target.value)
                                                            }
                                                            placeholder="Enter your booking remarks"
                                                            className="w-full rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-3.5 text-xs sm:text-sm text-[#091E42] placeholder:text-[#94A3B8] outline-none focus:border-[#00A63E] focus:bg-white transition-colors resize-none"
                                                        />
                                                    </div>
                                                </>
                                            )}

                                            {/* 2. PARK (park_nature): Ticket Type + Number of Tickets | Date + Remarks */}
                                            {isPark && (
                                                <>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="park-ticket-type"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Ticket Type
                                                            </label>
                                                            <select
                                                                id="park-ticket-type"
                                                                value={selectedOption!.id}
                                                                onChange={(e) =>
                                                                    setSelectedOptionId(
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {listing!.bookingOptions.map(
                                                                    (opt) => (
                                                                        <option
                                                                            key={opt.id}
                                                                            value={opt.id}
                                                                        >
                                                                            {opt.title} -{' '}
                                                                            {opt.priceLabel}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="park-quantity"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Number of Tickets
                                                            </label>
                                                            <select
                                                                id="park-quantity"
                                                                value={quantity}
                                                                onChange={(e) =>
                                                                    setQuantity(
                                                                        Number(e.target.value),
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {Array.from(
                                                                    { length: maxQuantity },
                                                                    (_, i) => i + 1,
                                                                ).map((num) => (
                                                                    <option key={num} value={num}>
                                                                        {num}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="park-date"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Date
                                                            </label>
                                                            <input
                                                                id="park-date"
                                                                type="date"
                                                                min={todayYmd}
                                                                value={visitDate}
                                                                onChange={(e) =>
                                                                    setVisitDate(e.target.value)
                                                                }
                                                                className={inputClassName}
                                                            />
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="park-remarks"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Remarks
                                                            </label>
                                                            <input
                                                                id="park-remarks"
                                                                type="text"
                                                                value={remarks}
                                                                onChange={(e) =>
                                                                    setRemarks(e.target.value)
                                                                }
                                                                placeholder="Enter your booking remark"
                                                                className={inputClassName}
                                                            />
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* 3. RESORTS & HOTELS (hotel_resort): Ticket Type + Number of Tickets | Room Type + Number Of Guest | Date Range | Remarks */}
                                            {isResort && (
                                                <>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="resort-ticket-type"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Ticket Type
                                                            </label>
                                                            <select
                                                                id="resort-ticket-type"
                                                                value={resortTicketId}
                                                                onChange={(e) =>
                                                                    setResortTicketId(
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {RESORT_TICKET_OPTIONS.map(
                                                                    (opt) => (
                                                                        <option
                                                                            key={opt.id}
                                                                            value={opt.id}
                                                                        >
                                                                            {opt.label}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="resort-ticket-qty"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Number of Tickets
                                                            </label>
                                                            <select
                                                                id="resort-ticket-qty"
                                                                value={quantity}
                                                                disabled={resortTicketId === 'none'}
                                                                onChange={(e) =>
                                                                    setQuantity(
                                                                        Number(e.target.value),
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {Array.from(
                                                                    { length: 10 },
                                                                    (_, i) => i + 1,
                                                                ).map((num) => (
                                                                    <option key={num} value={num}>
                                                                        {num}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="resort-room-type"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Room Type
                                                            </label>
                                                            <select
                                                                id="resort-room-type"
                                                                value={selectedOption!.id}
                                                                onChange={(e) =>
                                                                    setSelectedOptionId(
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {listing!.bookingOptions.map(
                                                                    (room) => (
                                                                        <option
                                                                            key={room.id}
                                                                            value={room.id}
                                                                        >
                                                                            {room.title} -{' '}
                                                                            {room.priceLabel}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <label
                                                                htmlFor="resort-guests"
                                                                className="block text-xs font-semibold text-[#002E62]"
                                                            >
                                                                Number Of Guest
                                                            </label>
                                                            <select
                                                                id="resort-guests"
                                                                value={guestCount}
                                                                onChange={(e) =>
                                                                    setGuestCount(
                                                                        Number(e.target.value),
                                                                    )
                                                                }
                                                                className={selectClassName}
                                                            >
                                                                {Array.from(
                                                                    { length: maxGuests },
                                                                    (_, i) => i + 1,
                                                                ).map((num) => (
                                                                    <option key={num} value={num}>
                                                                        {num}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <span className="block text-xs font-semibold text-[#002E62]">
                                                            Date Range
                                                        </span>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            <div>
                                                                <label
                                                                    htmlFor="resort-checkin"
                                                                    className="sr-only"
                                                                >
                                                                    Check-in Date
                                                                </label>
                                                                <input
                                                                    id="resort-checkin"
                                                                    type="date"
                                                                    min={todayYmd}
                                                                    value={checkInDate}
                                                                    onChange={(e) => {
                                                                        const nextIn =
                                                                            e.target.value;
                                                                        setCheckInDate(nextIn);
                                                                        if (
                                                                            checkOutDate &&
                                                                            checkOutDate < nextIn
                                                                        ) {
                                                                            setCheckOutDate(nextIn);
                                                                        }
                                                                    }}
                                                                    className={inputClassName}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label
                                                                    htmlFor="resort-checkout"
                                                                    className="sr-only"
                                                                >
                                                                    Check-out Date
                                                                </label>
                                                                <input
                                                                    id="resort-checkout"
                                                                    type="date"
                                                                    min={checkInDate || todayYmd}
                                                                    value={checkOutDate}
                                                                    onChange={(e) =>
                                                                        setCheckOutDate(
                                                                            e.target.value,
                                                                        )
                                                                    }
                                                                    className={inputClassName}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="booking-remarks"
                                                            className="block text-xs font-semibold text-[#002E62]"
                                                        >
                                                            Remarks
                                                        </label>
                                                        <textarea
                                                            id="booking-remarks"
                                                            rows={3}
                                                            value={remarks}
                                                            onChange={(e) =>
                                                                setRemarks(e.target.value)
                                                            }
                                                            placeholder="Enter your booking remarks"
                                                            className="w-full rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-3.5 text-xs sm:text-sm text-[#091E42] placeholder:text-[#94A3B8] outline-none focus:border-[#00A63E] focus:bg-white transition-colors resize-none"
                                                        />
                                                    </div>
                                                </>
                                            )}

                                            {/* 4 & 5. ARTS & CULTURE (arts_culture) & DESTINATION (city_destination): Number of Tickets + Remarks */}
                                            {!isFestival && !isPark && !isResort && (
                                                <>
                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="booking-quantity"
                                                            className="block text-xs font-semibold text-[#002E62]"
                                                        >
                                                            Number of Tickets
                                                        </label>
                                                        <select
                                                            id="booking-quantity"
                                                            value={quantity}
                                                            onChange={(e) =>
                                                                setQuantity(Number(e.target.value))
                                                            }
                                                            className={selectClassName}
                                                        >
                                                            {Array.from(
                                                                { length: maxQuantity },
                                                                (_, i) => i + 1,
                                                            ).map((num) => (
                                                                <option key={num} value={num}>
                                                                    {num}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="booking-remarks"
                                                            className="block text-xs font-semibold text-[#002E62]"
                                                        >
                                                            Remarks
                                                        </label>
                                                        <textarea
                                                            id="booking-remarks"
                                                            rows={3}
                                                            value={remarks}
                                                            onChange={(e) =>
                                                                setRemarks(e.target.value)
                                                            }
                                                            placeholder="Enter your booking remarks"
                                                            className="w-full rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-3.5 text-xs sm:text-sm text-[#091E42] placeholder:text-[#94A3B8] outline-none focus:border-[#00A63E] focus:bg-white transition-colors resize-none"
                                                        />
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <hr className="border-slate-100" />

                                        {/* Contact Information Section */}
                                        <div className="space-y-4">
                                            <h2 className="text-base sm:text-lg font-bold text-[#002E62]">
                                                Contact Information
                                            </h2>

                                            <div className="space-y-1.5">
                                                <label
                                                    htmlFor="booking-fullname"
                                                    className="block text-xs font-semibold text-[#002E62]"
                                                >
                                                    Full Name *
                                                </label>
                                                <input
                                                    id="booking-fullname"
                                                    type="text"
                                                    required
                                                    value={fullName}
                                                    onChange={(e) => setFullName(e.target.value)}
                                                    placeholder="John Doe"
                                                    className={inputClassName}
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label
                                                        htmlFor="booking-email"
                                                        className="block text-xs font-semibold text-[#002E62]"
                                                    >
                                                        Email *
                                                    </label>
                                                    <input
                                                        id="booking-email"
                                                        type="email"
                                                        required
                                                        value={email}
                                                        onChange={(e) => setEmail(e.target.value)}
                                                        placeholder="john@example.com"
                                                        className={inputClassName}
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label
                                                        htmlFor="booking-phone"
                                                        className="block text-xs font-semibold text-[#002E62]"
                                                    >
                                                        Phone *
                                                    </label>
                                                    <input
                                                        id="booking-phone"
                                                        type="tel"
                                                        required
                                                        value={phone}
                                                        onChange={(e) => setPhone(e.target.value)}
                                                        placeholder="+234 800 000 0000"
                                                        className={inputClassName}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    /* Step 2: Payment Information (Card / Transfer) */
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between gap-4">
                                            <h2 className="text-base sm:text-lg font-bold text-[#002E62]">
                                                Payment Information
                                            </h2>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setFormError(null);
                                                    setStep('details');
                                                }}
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#002E62] hover:underline cursor-pointer"
                                            >
                                                <FiArrowLeft className="h-3.5 w-3.5" />
                                                <span>Edit Details</span>
                                            </button>
                                        </div>

                                        {/* Card / Transfer Segmented Switcher */}
                                        <div className="inline-flex items-center p-1 rounded-lg bg-[#F1F5F9]">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setFormError(null);
                                                    setPaymentMethod('card');
                                                }}
                                                className={`px-5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                                                    paymentMethod === 'card'
                                                        ? 'bg-white text-[#091E42] shadow-xs'
                                                        : 'text-[#64748B] hover:text-[#091E42]'
                                                }`}
                                            >
                                                Card
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setFormError(null);
                                                    setPaymentMethod('transfer');
                                                }}
                                                className={`px-5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                                                    paymentMethod === 'transfer'
                                                        ? 'bg-white text-[#091E42] shadow-xs'
                                                        : 'text-[#64748B] hover:text-[#091E42]'
                                                }`}
                                            >
                                                Transfer
                                            </button>
                                        </div>

                                        {paymentMethod === 'card' ? (
                                            <div className="space-y-4">
                                                <div className="space-y-1.5">
                                                    <label
                                                        htmlFor="card-holder"
                                                        className="block text-xs font-semibold text-[#002E62]"
                                                    >
                                                        Card Holder Name *
                                                    </label>
                                                    <input
                                                        id="card-holder"
                                                        type="text"
                                                        value={cardHolderName}
                                                        onChange={(e) =>
                                                            setCardHolderName(e.target.value)
                                                        }
                                                        placeholder="John Doe"
                                                        className={inputClassName}
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label
                                                        htmlFor="card-number"
                                                        className="block text-xs font-semibold text-[#002E62]"
                                                    >
                                                        Card Number *
                                                    </label>
                                                    <input
                                                        id="card-number"
                                                        type="text"
                                                        inputMode="numeric"
                                                        value={cardNumber}
                                                        onChange={(e) =>
                                                            setCardNumber(
                                                                formatCardNumber(e.target.value),
                                                            )
                                                        }
                                                        placeholder="5465 6766 5665 6600"
                                                        className={inputClassName}
                                                    />
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="card-expiry"
                                                            className="block text-xs font-semibold text-[#002E62]"
                                                        >
                                                            Expiry Date
                                                        </label>
                                                        <input
                                                            id="card-expiry"
                                                            type="text"
                                                            inputMode="numeric"
                                                            value={expiryDate}
                                                            onChange={(e) =>
                                                                setExpiryDate(
                                                                    formatExpiry(e.target.value),
                                                                )
                                                            }
                                                            placeholder="MM/YY"
                                                            className={inputClassName}
                                                        />
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="card-cvv"
                                                            className="block text-xs font-semibold text-[#002E62]"
                                                        >
                                                            CVV
                                                        </label>
                                                        <input
                                                            id="card-cvv"
                                                            type="password"
                                                            inputMode="numeric"
                                                            maxLength={4}
                                                            value={cvv}
                                                            onChange={(e) =>
                                                                setCvv(
                                                                    e.target.value.replace(
                                                                        /\D/g,
                                                                        '',
                                                                    ),
                                                                )
                                                            }
                                                            placeholder="781"
                                                            className={inputClassName}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Secure Payment Notice */}
                                                <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] p-4 flex items-center justify-between gap-4">
                                                    <div className="flex items-start gap-3">
                                                        <FiCreditCard className="h-4 w-4 text-[#002E62] shrink-0 mt-0.5" />
                                                        <div className="space-y-0.5">
                                                            <p className="text-xs font-bold text-[#002E62]">
                                                                Secure Payment
                                                            </p>
                                                            <p className="text-[11px] text-[#475569] leading-relaxed">
                                                                Your payment information is
                                                                encrypted and secure. We accept all
                                                                major credit cards.
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="h-10 w-10 rounded-full bg-[#3B82F6]/15 text-[#2563EB] flex items-center justify-center shrink-0">
                                                        <FiShield className="h-5 w-5" />
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-5">
                                                <div className="divide-y divide-slate-100">
                                                    <div className="pb-4 space-y-1">
                                                        <p className="text-xs text-[#64748B]">
                                                            Payment Amount
                                                        </p>
                                                        <p className="text-lg sm:text-xl font-extrabold text-[#002E62]">
                                                            NGN {totalAmount.toLocaleString('en-NG')}
                                                        </p>
                                                    </div>

                                                    <div className="py-4 space-y-0.5">
                                                        <p className="text-sm font-bold text-[#002E62]">
                                                            Bank Name
                                                        </p>
                                                        <p className="text-xs text-[#64748B]">
                                                            {TRANSFER_BANK_NAME}
                                                        </p>
                                                    </div>

                                                    <div className="py-4 flex items-center justify-between gap-3">
                                                        <div className="space-y-0.5">
                                                            <p className="text-sm font-bold text-[#002E62]">
                                                                {TRANSFER_ACCOUNT_NUMBER}
                                                            </p>
                                                            <p className="text-xs text-[#64748B]">
                                                                Account Number
                                                            </p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={handleCopyAccountNumber}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#002E62] transition-colors cursor-pointer"
                                                        >
                                                            <FiCopy className="h-3.5 w-3.5" />
                                                            <span>Copy</span>
                                                        </button>
                                                    </div>

                                                    <div className="py-4 space-y-0.5">
                                                        <p className="text-sm font-bold text-[#002E62]">
                                                            {listing!.hostName || 'Smart Event'}
                                                        </p>
                                                        <p className="text-xs text-[#64748B]">
                                                            Account Name
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] p-4 flex items-start gap-2.5 text-xs text-[#475569] leading-relaxed">
                                                    <FiInfo className="h-4 w-4 text-[#002E62] shrink-0 mt-0.5" />
                                                    <p>
                                                        Please ensure you transfer the exact amount
                                                        above; sending anything more or less could
                                                        cause the transaction to be rejected and
                                                        ultimately fail.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Order Summary */}
                            <aside className="lg:col-span-5 lg:sticky lg:top-24">
                                <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 shadow-2xs space-y-5">
                                    <h2 className="text-lg font-bold text-[#002E62]">
                                        Order Summary
                                    </h2>

                                    <div className="w-full h-48 rounded-xl overflow-hidden bg-slate-100">
                                        <img
                                            src={listing!.coverImage}
                                            alt={listing!.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <div className="space-y-2 text-xs text-[#64748B]">
                                        <div className="flex items-center gap-2">
                                            <FiMapPin className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                                            <span>{listing!.locationLabel}</span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                                            <div className="flex items-center gap-2">
                                                <FiCalendar className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                                                <span>{summaryDateLabel}</span>
                                            </div>
                                            {listing!.timeLabel && (
                                                <div className="flex items-center gap-2">
                                                    <FiClock className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                                                    <span>{listing!.timeLabel}</span>
                                                </div>
                                            )}
                                        </div>

                                        {isResort ? (
                                            <div className="flex items-center gap-2">
                                                <FiUsers className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                                                <span>
                                                    {guestCount} Guest{guestCount > 1 ? 's' : ''}
                                                </span>
                                            </div>
                                        ) : (
                                            listing!.expectedLabel && (
                                                <div className="flex items-center gap-2">
                                                    <FiUsers className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                                                    <span>{listing!.expectedLabel}</span>
                                                </div>
                                            )
                                        )}
                                    </div>

                                    <hr className="border-slate-100" />

                                    <div className="space-y-2.5 text-xs sm:text-sm">
                                        <div className="flex items-center justify-between text-[#475569]">
                                            <span>
                                                {isResort
                                                    ? `${selectedOption!.title} × ${nightsCount} night${nightsCount > 1 ? 's' : ''}`
                                                    : `${selectedOption!.title} × ${quantity}`}
                                            </span>
                                            <span className="font-semibold text-[#091E42]">
                                                {primarySubtotal > 0
                                                    ? `₦${primarySubtotal.toLocaleString('en-NG')}`
                                                    : 'Free'}
                                            </span>
                                        </div>

                                        {resortTicketSubtotal > 0 && (
                                            <div className="flex items-center justify-between text-[#475569]">
                                                <span>Entry Pass × {quantity}</span>
                                                <span className="font-semibold text-[#091E42]">
                                                    ₦{resortTicketSubtotal.toLocaleString('en-NG')}
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between text-[#475569]">
                                            <span>Service Fee</span>
                                            <span className="font-semibold text-[#091E42]">
                                                ₦{serviceFee.toLocaleString('en-NG')}
                                            </span>
                                        </div>
                                    </div>

                                    <hr className="border-slate-100" />

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm sm:text-base font-bold text-[#002E62]">
                                            Total
                                        </span>
                                        <span className="text-base sm:text-lg font-extrabold text-[#00A63E]">
                                            {totalAmount > 0
                                                ? `₦${totalAmount.toLocaleString('en-NG')}`
                                                : 'Free Entry'}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={
                                            step === 'details'
                                                ? handleContinueFromDetails
                                                : handleCompletePayment
                                        }
                                        className="w-full py-3 px-4 rounded-lg bg-[#00A63E] hover:bg-[#008F35] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer"
                                    >
                                        {ctaLabel}
                                    </button>
                                </div>
                            </aside>
                        </div>
                    )}
                </div>
            </div>
        </LandingPageContainer>
    );
}
