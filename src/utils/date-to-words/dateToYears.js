export function dateToWords(dateStr) {
    const [dd, mm, yyyy] = dateStr.split('-').map(Number);

    const dayWords = [
        '', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh',
        'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth', 'Thirteenth',
        'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth',
        'Nineteenth', 'Twentieth', 'Twenty First', 'Twenty Second', 'Twenty Third',
        'Twenty Fourth', 'Twenty Fifth', 'Twenty Sixth', 'Twenty Seventh',
        'Twenty Eighth', 'Twenty Ninth', 'Thirtieth', 'Thirty First'
    ];

    const monthNames = [
        '', 'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    function yearToWords(year) {
        if (year >= 2000) {
            const thousands = 'Two Thousand';
            const lastTwo = year % 100;

            if (lastTwo === 0) return thousands;
            return `${thousands} ${numberToWords(lastTwo)}`;
        } else if (year >= 1900) {
            return `Nineteen ${numberToWords(year % 100)}`;
        } else {
            return numberToWords(year); // fallback
        }
    }

    function numberToWords(num) {
        const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
        const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
            'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty',
            'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        if (num === 0) return '';
        if (num < 10) return ones[num];
        if (num < 20) return teens[num - 10];

        const ten = Math.floor(num / 10);
        const one = num % 10;
        return `${tens[ten]}${one ? ` ${ones[one]}` : ''}`;
    }

    if (!dayWords[dd] || !monthNames[mm] || !yyyy) return 'Invalid date format';

    return `${dayWords[dd]} ${monthNames[mm]} ${yearToWords(yyyy)}`;
}
