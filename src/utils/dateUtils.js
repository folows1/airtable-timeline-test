export function parseDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function daysDiff(date1, date2) {
  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  return Math.round((date2 - date1) / MS_PER_DAY);
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getMinWidthForName(name) {
  return Math.max(name.length * 7 + 16, 40);
}
