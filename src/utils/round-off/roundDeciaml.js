export function roundDecimal(percentage, decimalPlaces = 2) {
    const multiplier = Math.pow(10, decimalPlaces);
    return Math.round(percentage * multiplier) / multiplier;
}