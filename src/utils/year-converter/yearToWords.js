export function yearToWords(year) {
    const ones = [
        "", "One", "Two", "Three", "Four", "Five",
        "Six", "Seven", "Eight", "Nine"
    ];
    const teens = [
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen",
        "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    ];
    const tens = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty",
        "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    if (year < 1000 || year > 9999) return "Invalid year";

    const thousands = Math.floor(year / 1000);      // 2
    const hundreds = Math.floor((year % 1000) / 100); // 0
    const lastTwo = year % 100;                    // 25

    let result = `${ones[thousands]} Thousand`;

    if (hundreds > 0) {
        result += ` ${ones[hundreds]} Hundred`;
    }

    if (lastTwo > 0) {
        result += " ";
        if (lastTwo < 10) {
            result += ones[lastTwo];
        } else if (lastTwo < 20) {
            result += teens[lastTwo - 10];
        } else {
            const ten = Math.floor(lastTwo / 10);
            const one = lastTwo % 10;
            result += `${tens[ten]}${one ? ` ${ones[one]}` : ""}`;
        }
    }

    return result.trim();
}
