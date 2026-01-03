import Decimal from 'decimal.js';

/**
 * Configure Decimal.js for financial calculations
 * Using 18 decimal places for crypto precision
 */
Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

/**
 * Calculate expected annualized yield
 * Formula: (1 - price) / price * (365 * 24 / hoursRemaining) * 100
 *
 * @param price - Current price (0-1)
 * @param hoursRemaining - Hours until market expires
 * @returns Annualized yield percentage
 */
export function calculateAnnualizedYield(
  price: Decimal | string | number,
  hoursRemaining: number
): Decimal {
  const p = new Decimal(price);

  if (p.lte(0) || p.gte(1)) {
    return new Decimal(0);
  }

  if (hoursRemaining <= 0) {
    return new Decimal(0);
  }

  // (1 - price) / price
  const rawReturn = new Decimal(1).minus(p).div(p);

  // Annualize: multiply by (365 * 24 / hoursRemaining)
  const annualizationFactor = new Decimal(365 * 24).div(hoursRemaining);

  // Convert to percentage
  return rawReturn.mul(annualizationFactor).mul(100);
}

/**
 * Calculate hours remaining until a date
 *
 * @param endDate - Target date
 * @returns Hours remaining (can be negative if past)
 */
export function calculateHoursRemaining(endDate: Date): number {
  const now = new Date();
  const diff = endDate.getTime() - now.getTime();
  return diff / (1000 * 60 * 60);
}

/**
 * Format yield for display
 *
 * @param yield - Yield as Decimal
 * @returns Formatted string with % sign
 */
export function formatYield(yieldValue: Decimal | string | number): string {
  const y = new Decimal(yieldValue);
  if (y.gte(1000)) {
    return `${y.toFixed(0)}%`;
  }
  if (y.gte(100)) {
    return `${y.toFixed(1)}%`;
  }
  return `${y.toFixed(2)}%`;
}

/**
 * Format price for display
 *
 * @param price - Price as Decimal (0-1)
 * @returns Formatted string (e.g., "$0.95")
 */
export function formatPrice(price: Decimal | string | number): string {
  const p = new Decimal(price);
  return `$${p.toFixed(2)}`;
}

/**
 * Safe Decimal conversion
 *
 * @param value - Value to convert
 * @param fallback - Fallback value if conversion fails
 * @returns Decimal instance
 */
export function toDecimal(
  value: unknown,
  fallback: Decimal | string | number = 0
): Decimal {
  try {
    if (value instanceof Decimal) {
      return value;
    }
    if (typeof value === 'string' || typeof value === 'number') {
      return new Decimal(value);
    }
    return new Decimal(fallback);
  } catch {
    return new Decimal(fallback);
  }
}
