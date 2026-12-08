export const formatPrice = (amount: number): string =>
    `₹${amount.toLocaleString('en-IN')}`;

export const discountPercent = (price: number, mrp?: number | null): number =>
    mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

/** 1200 -> "1.2K" */
export const formatCompact = (n: number): string =>
    new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

/** "356938035643809" -> "XXXXXXXXXXX3809" (only the last 4 digits stay visible) */
export const maskImei = (imei: string): string => {
    const digits = imei.replace(/[\s-]/g, '');
    if (digits.length <= 4) return digits;
    return 'X'.repeat(digits.length - 4) + digits.slice(-4);
};