import React from "react";
import { daysDiff, addDays } from "../../utils/dateUtils";
import "./TimelineHeader.css";

function TimelineHeader({ timelineStart, timelineEnd, pixelsPerDay }) {
  const months = [];
  const days = [];

  let current = new Date(timelineStart);
  let currentMonth = null;
  let monthStart = 0;

  while (current <= timelineEnd) {
    const monthKey = `${current.getFullYear()}-${current.getMonth()}`;
    const dayOfMonth = current.getDate();
    const dayOffset = daysDiff(timelineStart, current);

    if (monthKey !== currentMonth) {
      if (currentMonth !== null) {
        months[months.length - 1].width = dayOffset * pixelsPerDay - monthStart;
      }
      currentMonth = monthKey;
      monthStart = dayOffset * pixelsPerDay;
      months.push({
        label: current.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        left: monthStart,
        width: 0,
      });
    }

    const minSpacing = 25;
    const daysInterval = Math.ceil(minSpacing / pixelsPerDay);

    const showDay = (() => {
      // Always show first of month
      if (dayOfMonth === 1) return true;

      if (daysInterval <= 1) {
        return true; // Show all days
      } else if (daysInterval <= 2) {
        return dayOfMonth % 2 === 0;
      } else if (daysInterval <= 5) {
        return dayOfMonth % 5 === 0;
      } else if (daysInterval <= 7) {
        return dayOfMonth % 7 === 0;
      } else if (daysInterval <= 15) {
        return dayOfMonth === 15;
      } else {
        return false;
      }
    })();

    if (showDay) {
      days.push({
        label: dayOfMonth,
        left: dayOffset * pixelsPerDay,
        isFirstOfMonth: dayOfMonth === 1,
      });
    }

    current = addDays(current, 1);
  }

  if (months.length > 0) {
    const totalDays = daysDiff(timelineStart, timelineEnd) + 1;
    months[months.length - 1].width = totalDays * pixelsPerDay - monthStart;
  }

  return (
    <div className="timeline-header">
      <div className="header-months">
        {months.map((month, i) => (
          <div
            key={i}
            className="header-month"
            style={{ left: `${month.left}px`, width: `${month.width}px` }}
          >
            {month.label}
          </div>
        ))}
      </div>
      <div className="header-days">
        {days.map((day, i) => (
          <div
            key={i}
            className={`header-day ${day.isFirstOfMonth ? "first-of-month" : ""}`}
            style={{ left: `${day.left}px` }}
          >
            {day.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default TimelineHeader;
