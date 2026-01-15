import React, { useState, useCallback, useRef, useEffect } from "react";
import TimelineItem from "../TimelineItem/TimelineItem";
import TimelineHeader from "../TimelineHeader/TimelineHeader";
import { parseDate, formatDate, daysDiff, addDays } from "../../utils/dateUtils";
import { assignLanes } from "../../utils/assignLanes";
import "./Timeline.css";

function Timeline({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [editingItemId, setEditingItemId] = useState(null);
  const [dragState, setDragState] = useState(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, scrollLeft: 0 });
  const containerRef = useRef(null);

  const LANE_HEIGHT = 44;
  const PIXELS_PER_DAY = 25;

  const allDates = items.flatMap((item) => [
    parseDate(item.start),
    parseDate(item.end),
  ]);
  const minDate = new Date(Math.min(...allDates));
  const maxDate = new Date(Math.max(...allDates));

  const timelineStart = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const timelineEnd = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 0);

  const totalDays = daysDiff(timelineStart, timelineEnd) + 1;
  const totalWidth = totalDays * PIXELS_PER_DAY;

  const lanes = assignLanes(items);

  const handleDragStart = useCallback(
    (item, dragType, e) => {
      if (editingItemId) return;

      const startX = e.clientX;
      const itemStart = parseDate(item.start);
      const itemEnd = parseDate(item.end);

      setDragState({
        item,
        dragType,
        startX,
        originalStart: itemStart,
        originalEnd: itemEnd,
      });
    },
    [editingItemId]
  );

  useEffect(() => {
    if (!dragState) return;

    const handleMouseMove = (e) => {
      const deltaX = e.clientX - dragState.startX;
      const deltaDays = Math.round(deltaX / PIXELS_PER_DAY);

      setItems((prevItems) =>
        prevItems.map((item) => {
          if (item.id !== dragState.item.id) return item;

          let newStart = dragState.originalStart;
          let newEnd = dragState.originalEnd;

          if (dragState.dragType === "move") {
            newStart = addDays(dragState.originalStart, deltaDays);
            newEnd = addDays(dragState.originalEnd, deltaDays);
          } else if (dragState.dragType === "resize-left") {
            newStart = addDays(dragState.originalStart, deltaDays);
            if (newStart > dragState.originalEnd) {
              newStart = dragState.originalEnd;
            }
          } else if (dragState.dragType === "resize-right") {
            newEnd = addDays(dragState.originalEnd, deltaDays);
            if (newEnd < dragState.originalStart) {
              newEnd = dragState.originalStart;
            }
          }

          return {
            ...item,
            start: formatDate(newStart),
            end: formatDate(newEnd),
          };
        })
      );
    };

    const handleMouseUp = () => {
      setDragState(null);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragState]);

  const handleEditName = useCallback((itemId) => {
    setEditingItemId(itemId);
  }, []);

  const handleSaveName = useCallback((itemId, newName) => {
    if (newName.trim()) {
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, name: newName.trim() } : item
        )
      );
    }
    setEditingItemId(null);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingItemId(null);
  }, []);

  const handlePanStart = useCallback((e) => {
    if (e.target.closest('.timeline-item')) return;

    setIsPanning(true);
    setPanStart({
      x: e.clientX,
      scrollLeft: containerRef.current?.scrollLeft || 0,
    });
    e.preventDefault();
  }, []);

  useEffect(() => {
    if (!isPanning) return;

    const handlePanMove = (e) => {
      if (!containerRef.current) return;
      const deltaX = e.clientX - panStart.x;
      containerRef.current.scrollLeft = panStart.scrollLeft - deltaX;
    };

    const handlePanEnd = () => {
      setIsPanning(false);
    };

    document.addEventListener('mousemove', handlePanMove);
    document.addEventListener('mouseup', handlePanEnd);

    return () => {
      document.removeEventListener('mousemove', handlePanMove);
      document.removeEventListener('mouseup', handlePanEnd);
    };
  }, [isPanning, panStart]);

  const gridLines = [];
  let current = new Date(timelineStart);
  while (current <= timelineEnd) {
    const dayOffset = daysDiff(timelineStart, current);
    const dayOfMonth = current.getDate();

    if (dayOfMonth === 1) {
      gridLines.push({
        left: dayOffset * PIXELS_PER_DAY,
      });
    }
    current = addDays(current, 1);
  }

  return (
    <div className="timeline-container">
      <div className="timeline-toolbar">
        <h1>AirTable Test Timeline</h1>
        <div className="help-text">
          <span>
            🖱️ Drag items to move • Drag edges to resize • Double-click to edit name • Drag background to pan
          </span>
        </div>
      </div>

      <div
        className={`timeline-scroll-container ${isPanning ? 'is-panning' : ''}`}
        ref={containerRef}
        onMouseDown={handlePanStart}
      >
        <div className="timeline-content" style={{ width: `${totalWidth}px` }}>
          <TimelineHeader
            timelineStart={timelineStart}
            timelineEnd={timelineEnd}
            pixelsPerDay={PIXELS_PER_DAY}
          />

          <div
            className="timeline-lanes"
          >
            {gridLines.map((line, i) => (
              <div
                key={i}
                className="grid-line month-line"
                style={{ left: `${line.left}px` }}
              />
            ))}

            {lanes.map((_, laneIndex) => (
              <div
                key={laneIndex}
                className={`lane-background ${laneIndex % 2 === 0 ? "even" : "odd"}`}
                style={{
                  top: `${laneIndex * LANE_HEIGHT}px`,
                  height: `${LANE_HEIGHT}px`,
                }}
              />
            ))}

            {lanes.map((lane, laneIndex) =>
              lane.map((item) => (
                <div
                  key={item.id}
                  className="lane-item-wrapper"
                  style={{ top: `${laneIndex * LANE_HEIGHT + 4}px` }}
                >
                  <TimelineItem
                    item={item}
                    timelineStart={timelineStart}
                    pixelsPerDay={PIXELS_PER_DAY}
                    laneHeight={LANE_HEIGHT}
                    onDragStart={handleDragStart}
                    onEditName={handleEditName}
                    isEditing={editingItemId === item.id}
                    onSaveName={handleSaveName}
                    onCancelEdit={handleCancelEdit}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Timeline;
