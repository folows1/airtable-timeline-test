import { parseDate, daysDiff, addDays, getMinWidthForName } from "./dateUtils";

const PIXELS_PER_DAY = 25;

export function assignLanes(items) {
  const sortedItems = [...items].sort(
    (a, b) => parseDate(a.start) - parseDate(b.start)
  );
  const lanes = [];

  function getVisualEndDate(item) {
    const itemStart = parseDate(item.start);
    const itemEnd = parseDate(item.end);
    const duration = daysDiff(itemStart, itemEnd) + 1;
    const durationWidth = duration * PIXELS_PER_DAY;
    const nameWidth = getMinWidthForName(item.name);

    if (nameWidth > durationWidth) {
      const extraDays = Math.ceil((nameWidth - durationWidth) / PIXELS_PER_DAY);
      return addDays(itemEnd, extraDays);
    }
    return itemEnd;
  }

  function assignItemToLane(item) {
    const itemStart = parseDate(item.start);

    for (const lane of lanes) {
      const lastItem = lane[lane.length - 1];
      const lastItemVisualEnd = getVisualEndDate(lastItem);

      if (lastItemVisualEnd < itemStart) {
        lane.push(item);
        return;
      }
    }
    lanes.push([item]);
  }

  for (const item of sortedItems) {
    assignItemToLane(item);
  }
  return lanes;
}
