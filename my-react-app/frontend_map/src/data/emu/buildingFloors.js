/**
 * EMU Academic Building Floor Configuration & Room-to-Floor Parser
 * Maps canonical building names (and common catalog aliases) to their ordered
 * floor stacks (`LL`, `G`, `1`..`N`) and special named rooms (e.g., `AUD`, `GYMA`).
 */

/** Canonical floor definitions for all EMU on-campus instructional buildings. */
export const BUILDING_FLOORS = {
  "Alexander Music Building": {
    floors: ["1", "2"],
  },
  "Bowen Field House": {
    floors: ["1"],
  },
  "Ford Hall": {
    floors: ["1", "2"],
  },
  "Halle Library": {
    floors: ["G", "1", "2", "3", "4"],
  },
  "Hill Hall": {
    floors: ["1", "2", "3"],
  },
  "Honors College": {
    floors: ["1", "2"],
    specialRooms: {
      AUD: "1",
      "RECEP RM": "1",
    },
  },
  "Judy Sturgis Hill Building": {
    floors: ["LL", "1", "2"],
  },
  "Mark Jefferson Science Complex": {
    floors: ["LL", "1", "2", "3", "4", "5"],
  },
  "Marshall Building": {
    floors: ["1", "2", "3"],
  },
  "McKenny Hall": {
    floors: ["LL", "1", "2", "3"],
  },
  "Owen Building": {
    floors: ["1", "2", "3", "4"],
  },
  "Pease Auditorium": {
    floors: ["1", "2"],
  },
  "Porter Building": {
    floors: ["1", "2", "3"],
  },
  "Pray-Harrold": {
    floors: ["1", "2", "3", "4", "5", "6", "7"],
  },
  "Psychology Clinic": {
    floors: ["1"],
    specialRooms: {
      MULT: "1",
    },
  },
  "Rackham Hall": {
    floors: ["1", "2"],
  },
  "Rec/IM": {
    floors: ["1", "2", "3", "4", "5"],
  },
  "Sherzer Hall": {
    floors: ["1", "2", "3", "4"],
  },
  "Sill Hall": {
    floors: ["1", "2", "3"],
  },
  "Strong Hall": {
    floors: ["LL", "1", "2"],
  },
  "The Commons": {
    floors: ["LL", "1"],
  },
  "Warner Building": {
    floors: ["1", "2"],
    specialRooms: {
      GYMA: "1",
      GYMC: "1",
    },
  },
  "Windgate Arts Complex": {
    floors: ["1"],
  },
};

/** Case-insensitive aliases bridging legacy/catalog names to canonical `BUILDING_FLOORS` keys. */
const BUILDING_ALIASES = {
  "mark jefferson": "Mark Jefferson Science Complex",
  "bruce t. halle library": "Halle Library",
  "owen college of business": "Owen Building",
  "commons": "The Commons",
};

const NORMALIZED_BUILDING_LOOKUP = new Map(
  Object.keys(BUILDING_FLOORS).map((name) => [name.toLowerCase(), name])
);

/** Upper sanity bound for dynamically expanding numeric floors from unusual room numbers. */
const MAX_DYNAMIC_FLOOR = 15;

/**
 * Looks up the floor stack and special room dictionary for a building name or alias.
 * Returns a defensive copy or `null` if the building is unknown.
 */
export function getBuildingFloorConfig(buildingName) {
  if (!buildingName || typeof buildingName !== "string") return null;
  const trimmed = buildingName.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  const canonical =
    NORMALIZED_BUILDING_LOOKUP.get(lower) || BUILDING_ALIASES[lower];
  if (!canonical || !BUILDING_FLOORS[canonical]) return null;

  const entry = BUILDING_FLOORS[canonical];
  return {
    floors: [...entry.floors],
    specialRooms: { ...(entry.specialRooms || {}) },
  };
}

/** Converts a floor key (`LL`, `G`, `"3"`) into a human-readable accessibility label. */
export function formatFloorLabel(floorKey) {
  if (!floorKey) return null;
  if (floorKey === "LL") return "Lower Level";
  if (floorKey === "G") return "Ground Floor";
  return `Floor ${floorKey}`;
}

/**
 * Resolves which floor of `buildingName` corresponds to `room`.
 * Handles special named rooms, `LL`/`L`/`B` basement prefixes, wing prefixes (e.g., `B102`),
 * 2-digit ground/lower-level numbers, and 3-4 digit `floor * 100 + room` conventions.
 */
export function parseRoomFloor(buildingName, room) {
  const config = getBuildingFloorConfig(buildingName);
  if (!config) {
    return {
      floors: [],
      activeFloor: null,
      floorLabel: null,
      status: "unknown-building",
    };
  }

  const floors = [...config.floors];
  if (room === null || room === undefined || String(room).trim() === "") {
    return {
      floors,
      activeFloor: null,
      floorLabel: null,
      status: "no-room",
    };
  }

  const normalizedRoom = String(room).trim().toUpperCase();

  if (config.specialRooms[normalizedRoom]) {
    const activeFloor = config.specialRooms[normalizedRoom];
    return {
      floors,
      activeFloor,
      floorLabel: formatFloorLabel(activeFloor),
      status: "matched",
    };
  }

  if (/^(?:LL|L|B)\s*\d+/i.test(normalizedRoom)) {
    const activeFloor = floors.includes("G") && !floors.includes("LL") ? "G" : "LL";
    if (!floors.includes(activeFloor)) {
      floors.unshift(activeFloor);
    }
    return {
      floors,
      activeFloor,
      floorLabel: formatFloorLabel(activeFloor),
      status: "matched",
    };
  }

  const withoutWingPrefix = normalizedRoom.replace(/^[A-Z]+(?=\d)/, "");
  const numMatch = withoutWingPrefix.match(/^(\d+)/);
  if (!numMatch) {
    return {
      floors,
      activeFloor: null,
      floorLabel: null,
      status: "unparsed-room",
    };
  }

  const num = Number(numMatch[1]);
  let activeFloor;

  if (num < 100) {
    if (floors.includes("LL")) {
      activeFloor = "LL";
    } else if (floors.includes("G")) {
      activeFloor = "G";
    } else {
      activeFloor = "1";
    }
  } else {
    const floorNum = Math.floor(num / 100);
    if (floorNum < 1 || floorNum > MAX_DYNAMIC_FLOOR) {
      return {
        floors,
        activeFloor: null,
        floorLabel: null,
        status: "unparsed-room",
      };
    }
    activeFloor = String(floorNum);

    if (!floors.includes(activeFloor)) {
      const numericFloors = floors
        .map((f) => Number(f))
        .filter((n) => Number.isInteger(n) && n > 0);
      let topFloor = numericFloors.length > 0 ? Math.max(...numericFloors) : 0;
      while (topFloor < floorNum) {
        topFloor += 1;
        floors.push(String(topFloor));
      }
    }
  }

  return {
    floors,
    activeFloor,
    floorLabel: formatFloorLabel(activeFloor),
    status: "matched",
  };
}
