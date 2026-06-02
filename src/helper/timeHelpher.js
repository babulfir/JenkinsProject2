timeRoute = new Object()

timeRoute.convertTo24Hour = async ( timeStr ) =>{

    if (!timeStr) return null;
            timeStr = timeStr.replace(".", ":");
            // Case 1: Already 24h format (HH:mm:ss)
            if (/^\d{2}:\d{2}:\d{2}$/.test(timeStr)) {
                return timeStr;
            }
            let [time, modifier] = timeStr.split(" ");
            let [hours, minutes] = time.split(":");
            hours = parseInt(hours, 10);

            if (modifier === "PM" && hours !== 12) {
                hours += 12;
            }
            if (modifier === "AM" && hours === 12) {
                hours = 0;
            }

            return `${hours.toString().padStart(2, "0")}:${minutes}:00`;
}

timeRoute.formatHours = async(decimalHours) => {
    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);
    return `${hours} hrs ${minutes} mins`;
}

timeRoute.convertBreakHoursToMinutes = async (breakStr) => {

  if (!breakStr || typeof breakStr !== "string") return 0; 

  // Support formats: "1h 30m", "1 hrs 30 mins", "1h30m", "45m"
  breakStr = breakStr
    .replace(/hrs|hr|h/g, "h")
    .replace(/mins|min|m/g, "m")
    .replace(/\s+/g, " ")
    .trim();

  breakStr = breakStr.replace(/(\d+)h/, "$1h ").replace(/(\d+)m/, "$1m ").trim();

  let hours = 0, minutes = 0;
  const parts = breakStr.split(" ");

  parts.forEach(part => {
    if (part.includes("h")) hours = parseInt(part) || 0;
    if (part.includes("m")) minutes = parseInt(part) || 0;
  });

  return (hours * 60) + minutes;
};

timeRoute.getWorkingDays = async (from, to) => {
  let count = 0;
  let current = new Date(from);

  while (current <= to) {
    const day = current.getDay(); // 0 = Sun, 6 = Sat
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }

  return count;
};




module.exports = timeRoute