export function formatCurrency(amount, currencyCode = 'INR', locale = 'en-IN') {
  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      currencyDisplay: 'symbol', // Make sure it is set to symbol
    });
    return formatter.format(amount);
  } catch (error) {
    console.error('Error formatting currency:', error);
    return 'Invalid currency or locale'; // Or handle the error as needed
  }
}

// // Examples:
// const amount = 1234.56;

// // US Dollars (en-US)
// console.log(formatCurrency(amount, 'USD')); // Output: $1,234.56 (or similar)

// // Euros (de-DE)
// console.log(formatCurrency(amount, 'EUR', 'de-DE')); // Output: 1.234,56 € (or similar)

// // British Pounds (en-GB)
// console.log(formatCurrency(amount, 'GBP', 'en-GB')); // Output: £1,234.56 (or similar)

// // Japanese Yen (ja-JP)
// console.log(formatCurrency(amount, 'JPY', 'ja-JP')); // Output: ¥1,235 (or similar, no decimals)

// //Indian Rupees (en-IN)
// console.log(formatCurrency(amount, 'INR', 'en-IN')); // Output: ₹1,234.56 (or similar)

// //Using default locale:
// console.log(formatCurrency(amount, 'USD')); //uses the browser's default locale.

// //Handling invalid currency or locale
// console.log(formatCurrency(amount, 'XXX', 'invalid locale')); //Output: Error formatting currency: RangeError: invalid language tag: invalid locale, and returns "Invalid currency or locale"

//Customizing the formatting
function formatCurrencyCustom(amount, currencyCode, locale, options) {
  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      ...options, // merge custom options
    });
    return formatter.format(amount);
  } catch (error) {
    console.error('Error formatting currency:', error);
    return 'Invalid currency or locale';
  }
}

// console.log(formatCurrencyCustom(amount, 'USD', 'en-US', { minimumFractionDigits: 0 })); // Output: $1,235

// console.log(formatCurrencyCustom(1000000, 'INR', 'en-IN', { maximumSignificantDigits: 3 })); //output: ₹10.0L
