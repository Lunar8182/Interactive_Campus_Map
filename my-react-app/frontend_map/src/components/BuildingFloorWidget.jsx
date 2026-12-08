/**
 * BuildingFloorWidget Component
 * Renders a compact vertical stack of floor chips for an academic building,
 * visually highlighting the floor corresponding to the selected class room.
 */
import React from "react";

/**
 * Displays a vertical stack of floor rectangles for a campus building,
 * highlighting the floor matching `room` in #4ade80 against #006633.
 *
 * @param {object} props
 * @param {string} props.building - Canonical or alias building name.
 * @param {string|null} props.room - Room code (e.g., "503", "LL102", "AUD").
 * @param {Function|null} props.parseRoomFloor - School-specific room parser from SCHOOL_DATA.
 */
export default function BuildingFloorWidget({ building, room, parseRoomFloor }) {
  // Schools without floor metadata (e.g., U-M) pass null for parseRoomFloor.
  if (!parseRoomFloor) return null;

  const { floors, activeFloor, floorLabel, status } = parseRoomFloor(
    building,
    room
  );

  // Only show the diagram when a room is supplied for a known building.
  if (
    !room ||
    status === "no-room" ||
    status === "unknown-building" ||
    floors.length === 0
  ) {
    return null;
  }

  const displayRoom = String(room).trim();
  // Reverse floor order so the highest floor appears at the top of the building stack.
  const stackTopToBottom = [...floors].reverse();
  const numericFloors = floors
    .map((f) => Number(f))
    .filter((n) => Number.isInteger(n) && n > 0);
  const topNumericFloor =
    numericFloors.length > 0 ? Math.max(...numericFloors) : null;

  // Build descriptive screen-reader and hover tooltip text.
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
      className="inline-flex p-1.5 rounded-lg bg-white/85 border border-green-200/90 shrink-0"
      role="img"
      aria-label={ariaLabel}
      title={ariaLabel}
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
    </div>
  );
}
