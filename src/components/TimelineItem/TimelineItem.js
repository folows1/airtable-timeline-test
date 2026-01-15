import React, { useState, useRef, useEffect } from "react";
import { parseDate, daysDiff } from "../../utils/dateUtils";
import "./TimelineItem.css";

function TimelineItem({
  item,
  timelineStart,
  pixelsPerDay,
  laneHeight,
  onDragStart,
  onEditName,
  isEditing,
  onSaveName,
  onCancelEdit,
}) {
  const [editValue, setEditValue] = useState(item.name);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const itemStart = parseDate(item.start);
  const itemEnd = parseDate(item.end);
  const daysFromStart = daysDiff(timelineStart, itemStart);
  const duration = daysDiff(itemStart, itemEnd) + 1;

  const left = daysFromStart * pixelsPerDay;
  const width = Math.max(duration * pixelsPerDay, pixelsPerDay);
  const isSmallItem = width < 60;

  const handleMouseDown = (e, dragType) => {
    e.stopPropagation();
    onDragStart(item, dragType, e);
  };

  const handleDoubleClick = (e) => {
    e.stopPropagation();
    setEditValue(item.name);
    onEditName(item.id);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      if (editValue.trim().length >= 5) {
        onSaveName(item.id, editValue.trim());
      }
    } else if (e.key === "Escape") {
      onCancelEdit();
    }
  };

  const handleBlur = () => {
    if (editValue.trim().length >= 5) {
      onSaveName(item.id, editValue.trim());
    } else {
      onCancelEdit();
    }
  };

  // Generate color based on item id
  const hue = (item.id * 137) % 360;
  const backgroundColor = `hsl(${hue}, 65%, 55%)`;
  const borderColor = `hsl(${hue}, 65%, 40%)`;

  return (
    <div
      className={`timeline-item ${isSmallItem ? 'small-item' : ''}`}
      style={{
        left: `${left}px`,
        width: `${width}px`,
        height: `${laneHeight - 8}px`,
        backgroundColor,
        borderColor,
      }}
      onMouseDown={(e) => handleMouseDown(e, "move")}
      onDoubleClick={handleDoubleClick}
      title={`${item.name}\n${item.start} → ${item.end}`}
    >
      <div
        className={`resize-handle resize-handle-left ${isSmallItem ? 'hover-only' : ''}`}
        onMouseDown={(e) => handleMouseDown(e, "resize-left")}
      />
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          className="item-name-input"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        />
      ) : (
        <span className="item-name">{item.name}</span>
      )}
      <div
        className={`resize-handle resize-handle-right ${isSmallItem ? 'hover-only' : ''}`}
        onMouseDown={(e) => handleMouseDown(e, "resize-right")}
      />
    </div>
  );
}

export default TimelineItem;
