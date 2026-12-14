interface IllustrationProps {
    className?: string;
}

/**
 * Green wallet with receipt, sprout leaf, and sparkle — shown on the Transaction PIN setup card.
 */
export function WalletPinIllustration({ className = '' }: IllustrationProps) {
    return (
        <svg
            width="96"
            height="92"
            viewBox="0 0 96 92"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            {/* Ground shadow */}
            <path
                d="M17 78.5L26 74H75L80 79.5L23 82L17 78.5Z"
                fill="#111827"
            />

            {/* Sprout leaf behind top-left of wallet */}
            <path
                d="M36 42C30 39 24 31 24 23C31 23 38 28 39 36"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M27.5 26.5C31 30 34 34 36 39"
                stroke="#111827"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <path
                d="M37 40C38 33 43 27 49 26C48 33 44 38 39 41"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Receipt / paper sticking out from wallet */}
            <path
                d="M44 42V22C44 18.5 47 16 51 16H64C67.5 16 70 18.5 70 22V27H57V42"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M52 22.5H62"
                stroke="#111827"
                strokeWidth="2"
                strokeLinecap="round"
            />

            {/* Back top flap of wallet */}
            <path
                d="M25 43C25 38 29 35 35 35H64C69 35 73 38 73 43V46H25V43Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2.4"
                strokeLinejoin="round"
            />

            {/* Main green wallet body */}
            <rect
                x="25"
                y="41"
                width="49"
                height="34"
                rx="6"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="2.5"
                strokeLinejoin="round"
            />

            {/* Subtle inner stitch / highlight lines */}
            <path
                d="M31 48V68"
                stroke="#111827"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <path
                d="M36 69H58"
                stroke="#111827"
                strokeWidth="2"
                strokeLinecap="round"
            />

            {/* Right wallet clasp */}
            <path
                d="M61 52H76C77.6569 52 79 53.3431 79 55V61C79 62.6569 77.6569 64 76 64H61C58.7909 64 57 62.2091 57 60V56C57 53.7909 58.7909 52 61 52Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2.4"
                strokeLinejoin="round"
            />
            <circle cx="64.5" cy="58" r="2.2" fill="#111827" />

            {/* Top-right 4-point sparkle */}
            <path
                d="M79 20L80.9 25.1L86 27L80.9 28.9L79 34L77.1 28.9L72 27L77.1 25.1L79 20Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * Green shield with bold checkmark, leaf, and sparkles — shown when Transaction PIN is saved.
 */
export function PinSetShieldIllustration({ className = '' }: IllustrationProps) {
    return (
        <svg
            width="104"
            height="100"
            viewBox="0 0 104 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            {/* Bottom shadow bar */}
            <path
                d="M27 86L34 80.5H70L77 86H27Z"
                fill="#111827"
            />

            {/* Small leaf on bottom-left */}
            <path
                d="M28 69C23 64 21 56 23 49C29 52 33 59 31 67L28 69Z"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="2.4"
                strokeLinejoin="round"
            />
            <path
                d="M25.5 55C26.5 59 27.5 63 28.5 67"
                stroke="#111827"
                strokeWidth="1.8"
                strokeLinecap="round"
            />

            {/* Shield body */}
            <path
                d="M52 14L75 23V47C75 63.5 64.5 74.5 52 80C39.5 74.5 29 63.5 29 47V23L52 14Z"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="3"
                strokeLinejoin="round"
            />

            {/* Inner left shield accent arc */}
            <path
                d="M35.5 28V47C35.5 57.5 41 65.5 48.5 70.5"
                stroke="#111827"
                strokeWidth="2.2"
                strokeLinecap="round"
            />

            {/* Bold checkmark */}
            <path
                d="M42.5 47.5L49.5 54.5L63 39"
                stroke="#111827"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Left small sparkle */}
            <path
                d="M22 28L23.3 31.7L27 33L23.3 34.3L22 38L20.7 34.3L17 33L20.7 31.7L22 28Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2"
                strokeLinejoin="round"
            />

            {/* Right sparkle */}
            <path
                d="M80 18L81.9 23.1L87 25L81.9 26.9L80 32L78.1 26.9L73 25L78.1 23.1L80 18Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * Green padlock with check badge and sparkle — shown on the Active Transaction PIN banner.
 */
export function PadlockPinIllustration({ className = '' }: IllustrationProps) {
    return (
        <svg
            width="68"
            height="68"
            viewBox="0 0 68 68"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            {/* Base ground shadow */}
            <path
                d="M12 58.5L18 54.5H49L55 58.5H12Z"
                fill="#111827"
            />

            {/* Top-left 4-point sparkle */}
            <path
                d="M14 14L15.4 17.6L19 19L15.4 20.4L14 24L12.6 20.4L9 19L12.6 17.6L14 14Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2"
                strokeLinejoin="round"
            />

            {/* Outer shackle arch */}
            <path
                d="M23 28V20.5C23 14.7 27.7 10 33.5 10C39.3 10 44 14.7 44 20.5V28"
                stroke="#111827"
                strokeWidth="3.2"
                strokeLinecap="round"
            />
            {/* Inner shackle arch */}
            <path
                d="M27.5 28V21C27.5 17.7 30.2 15 33.5 15C36.8 15 39.5 17.7 39.5 21V28"
                stroke="#111827"
                strokeWidth="2.2"
                strokeLinecap="round"
            />

            {/* Green padlock body */}
            <rect
                x="18"
                y="27"
                width="31"
                height="27"
                rx="6"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="2.8"
                strokeLinejoin="round"
            />

            {/* Subtle left inner accent line */}
            <path
                d="M23.5 33.5V48"
                stroke="#111827"
                strokeWidth="2"
                strokeLinecap="round"
            />

            {/* Keyhole */}
            <circle cx="33.5" cy="39" r="3" fill="#111827" />
            <path
                d="M33.5 41V46.5"
                stroke="#111827"
                strokeWidth="2.8"
                strokeLinecap="round"
            />

            {/* Checkmark badge on top-right corner of lock */}
            <circle
                cx="48.5"
                cy="25.5"
                r="7.5"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2.4"
            />
            <path
                d="M45.2 25.6L47.5 27.9L51.8 23.3"
                stroke="#111827"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * Open green envelope with a 4-dot passcode card and sparkle — shown on the Reset PIN intro modal.
 */
export function ResetCodeEmailIllustration({ className = '' }: IllustrationProps) {
    return (
        <svg
            width="104"
            height="92"
            viewBox="0 0 104 92"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            {/* Base ground shadow */}
            <path
                d="M17 82L24 76.5H77L84 82H17Z"
                fill="#111827"
            />

            {/* Top-right 4-point sparkle */}
            <path
                d="M84 15L86 20.1L91 22L86 23.9L84 29L82 23.9L77 22L82 20.1L84 15Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />

            {/* Open envelope back flap */}
            <path
                d="M21 37L50.5 18L80 37V71C80 73.2091 78.2091 75 76 75H25C22.7909 75 21 73.2091 21 71V37Z"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="3"
                strokeLinejoin="round"
            />

            {/* White code card rising out of the envelope */}
            <rect
                x="31"
                y="21"
                width="39"
                height="38"
                rx="6"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="3"
                strokeLinejoin="round"
            />

            {/* Four passcode dots on the card */}
            <circle cx="40.5" cy="35" r="2.6" fill="#111827" />
            <circle cx="47.2" cy="35" r="2.6" fill="#111827" />
            <circle cx="53.8" cy="35" r="2.6" fill="#111827" />
            <circle cx="60.5" cy="35" r="2.6" fill="#111827" />

            {/* Subtle horizontal bar under dots */}
            <path
                d="M40 44H61"
                stroke="#111827"
                strokeWidth="2.5"
                strokeLinecap="round"
            />

            {/* Envelope front left/right folded pockets */}
            <path
                d="M21 37L50.5 57L80 37V71C80 73.2091 78.2091 75 76 75H25C22.7909 75 21 73.2091 21 71V37Z"
                fill="#5CE667"
                stroke="#111827"
                strokeWidth="3"
                strokeLinejoin="round"
            />

            {/* Bottom diagonal fold lines */}
            <path
                d="M22.5 73.5L43.5 52.5"
                stroke="#111827"
                strokeWidth="2.8"
                strokeLinecap="round"
            />
            <path
                d="M78.5 73.5L57.5 52.5"
                stroke="#111827"
                strokeWidth="2.8"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Small outline shield-with-check icon for "Keep your PIN safe" tips.
 */
export function ShieldCheckIcon({ className = '' }: IllustrationProps) {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            <path
                d="M10 2.5L16 5V9.8C16 13.5 13.4 16.5 10 17.8C6.6 16.5 4 13.5 4 9.8V5L10 2.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
            <path
                d="M7.5 10.2L9.2 11.9L12.7 8.4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
