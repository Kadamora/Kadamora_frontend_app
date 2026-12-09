export const BUSINESS_PHONE_PATTERN = /^\+?[0-9]{7,15}$/;
export const BANK_CODE_PATTERN = /^[0-9A-Za-z]{1,10}$/;
export const ACCOUNT_NUMBER_PATTERN = /^[0-9]{10}$/;

/** Strips formatting characters (spaces, hyphens, parentheses) so phone matches `^\+?[0-9]{7,15}$`. */
export function normalizeBusinessPhone(raw: string): string {
    return raw.replace(/[^\d+]/g, '');
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

/** Extracts an account holder name from camelCase, snake_case, or nested resolve-account responses. */
export function extractResolvedAccountName(response: unknown): string {
    if (!isRecord(response)) return '';

    const level1 = isRecord(response.data) ? response.data : response;
    const level2 = isRecord(level1.data) ? level1.data : level1;

    const candidates = [
        level2.accountName,
        level2.account_name,
        level1.accountName,
        level1.account_name,
        response.accountName,
        response.account_name,
    ];

    for (const candidate of candidates) {
        if (typeof candidate === 'string' && candidate.trim().length > 0) {
            return candidate.trim();
        }
    }

    return '';
}

/** Extracts a readable error message from RTK Query / NestJS API error payloads. */
export function extractApiErrorMessage(
    error: unknown,
    fallback = 'Something went wrong. Please try again.',
): string {
    if (!isRecord(error)) return fallback;

    const data = isRecord(error.data) ? error.data : undefined;
    const fieldErrors = data?.errors;

    if (isRecord(fieldErrors)) {
        const flattened = Object.values(fieldErrors)
            .flatMap((v) => (Array.isArray(v) ? v : [v]))
            .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
        if (flattened.length > 0) return flattened.join(' ');
    } else if (Array.isArray(fieldErrors)) {
        const messages = fieldErrors.filter(
            (v): v is string => typeof v === 'string' && v.trim().length > 0,
        );
        if (messages.length > 0) return messages.join(' ');
    }

    if (typeof data?.message === 'string' && data.message.trim().length > 0) {
        return data.message;
    }

    if (typeof error.message === 'string' && error.message.trim().length > 0) {
        return error.message;
    }

    return fallback;
}
