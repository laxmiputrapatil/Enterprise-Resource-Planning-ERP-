/**
 * Function to convert a given number into words.
 * @param {number} n - The number to be converted into words.
 * @returns {string} - The word representation of the given number.
 */
export function numberToWord(n) {
    if (n < 0) return 'Negative numbers not supported';

    const single_digit = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const double_digit = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const below_hundred = ['Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    if (n === 0) return 'Zero.';

    function translate(n) {
        let word = '';

        if (n < 10) {
            word = single_digit[n];
        } else if (n < 20) {
            word = double_digit[n - 10];
        } else if (n < 100) {
            word = below_hundred[Math.floor(n / 10) - 2];
            if (n % 10 !== 0) word += ' ' + single_digit[n % 10];
        } else if (n < 1000) {
            word = single_digit[Math.floor(n / 100)] + ' Hundred';
            if (n % 100 !== 0) word += ' ' + translate(n % 100);
        } else if (n < 1000000) {
            word = translate(Math.floor(n / 1000)) + ' Thousand';
            if (n % 1000 !== 0) word += ' ' + translate(n % 1000);
        } else if (n < 1000000000) {
            word = translate(Math.floor(n / 1000000)) + ' Million';
            if (n % 1000000 !== 0) word += ' ' + translate(n % 1000000);
        } else {
            word = translate(Math.floor(n / 1000000000)) + ' Billion';
            if (n % 1000000000 !== 0) word += ' ' + translate(n % 1000000000);
        }

        return word;
    }

    return translate(n)?.trim();
}
