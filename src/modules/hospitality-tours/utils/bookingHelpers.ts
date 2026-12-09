export function formatBookingDate(dateStr: string): string {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
    });
}

export function formatBookingCurrency(amount: number, prefix: 'NGN' | '₦' = 'NGN'): string {
    const formatted = Number(amount || 0).toLocaleString('en-US');
    return prefix === 'NGN' ? `NGN ${formatted}` : `₦${formatted}`;
}
