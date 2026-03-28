export function convertTo12Hour(timeStr) {
    const [hours, minutes, seconds] = timeStr.split(":");
    let hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12; // Convert 0 to 12
    return `${hour}:${minutes} ${ampm}`;
}