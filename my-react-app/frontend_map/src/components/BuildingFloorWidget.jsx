import React from "react";
import { parseRoomFloor } from "../data/buildingFloors";

/**
 * Displays a vertical stack of floor rectangles for a campus building,
 * highlighting the floor matching `room` in #4ade80 against #006633.
 */
export default function BuildingFloorWidget({ building, room }) {
  const { floors, activeFloor, floorLabel, status } = parseRoomFloor(
    building,
    room
  );

  if (
    !room ||
    status === "no-room" ||
    status === "unknown-building" ||
    floors.length === 0
  ) {
    return null;
  }

  const displayRoom = String(room).trim();
  const stackTopToBottom = [...floors].reverse();
  const numericFloors = floors
    .map((f) => Number(f))
    .filter((n) => Number.isInteger(n) && n > 0);
  const topNumericFloor =
    numericFloors.length > 0 ? Math.max(...numericFloors) : null;

  const floorSummary =
    status === "matched" && floorLabel
      ? activeFloor !== "LL" && activeFloor !== "G" && topNumericFloor
        ? `${floorLabel} of ${topNumericFloor}`
        : floorLabel
      : null;

  const ariaLabel = floorSummary
    ? `${building} floor diagram: ${floorSummary} highlighted for room ${displayRoom}`
    : `${building} floor diagram for room ${displayRoom}`;

  return (
    <div
      className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-white/85 border border-green-200/90 shrink-0"
      role="img"
      aria-label={ariaLabel}
    >
      <div className="flex flex-col gap-[2px]" aria-hidden="true">
        {stackTopToBottom.map((floorKey) => {
          const isActive = status === "matched" && floorKey === activeFloor;
          return (
            <div
              key={floorKey}
              data-floor={floorKey}
              data-active={isActive ? "true" : "false"}
              aria-current={isActive ? "true" : undefined}
              className={`w-12 h-3.5 rounded-[2px] flex items-center justify-center text-[9px] font-bold leading-none transition-colors ${
                isActive
                  ? "bg-[#4ade80] text-emu-dark ring-1 ring-emu-dark/50 shadow-sm"
                  : "bg-emu-green text-white/85 border border-emu-dark/40"
              }`}
            >
              {floorKey}
            </div>
          );
        })}
      </div>

      <div className="min-w-0 leading-tight">
        <div className="text-[11px] font-bold text-emu-dark truncate max-w-[140px]">
          {building}
        </div>
        <div className="text-[10px] font-semibold text-gray-600 mt-0.5">
          {floorSummary ? `${floorSummary} • Rm ${displayRoom}` : `Rm ${displayRoom}`}
        </div>
      </div>
    </div>
  );
}
