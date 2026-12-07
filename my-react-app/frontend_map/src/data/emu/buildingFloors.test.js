/**
 * Unit test suite for `buildingFloors.js` using Node's built-in `node:test` runner.
 * Verifies coverage against `scripts/emu-buildings.json` and room-number parsing rules.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  BUILDING_FLOORS,
  getBuildingFloorConfig,
  parseRoomFloor,
} from "./buildingFloors.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..", "..");

test("all campus buildings in emu-buildings.json have floor configs", () => {
  const raw = fs.readFileSync(
    path.join(REPO_ROOT, "scripts", "emu-buildings.json"),
    "utf8"
  );
  const buildings = JSON.parse(raw);
  const campusNames = new Set(
    Object.values(buildings)
      .filter((b) => b.locationType === "campus")
      .map((b) => b.canonicalName)
  );

  for (const name of campusNames) {
    const config = getBuildingFloorConfig(name);
    assert.ok(config, `Expected floor config for campus building: ${name}`);
    assert.ok(
      Array.isArray(config.floors) && config.floors.length > 0,
      `Expected non-empty floors array for ${name}`
    );
  }
  assert.ok(Object.keys(BUILDING_FLOORS).length >= campusNames.size);
});

test("parses standard 3-digit room numbers", () => {
  const res = parseRoomFloor("Pray-Harrold", "503");
  assert.deepEqual(res, {
    floors: ["1", "2", "3", "4", "5", "6", "7"],
    activeFloor: "5",
    floorLabel: "Floor 5",
    status: "matched",
  });
});

test("parses lower-level L0xx rooms", () => {
  const res = parseRoomFloor("Mark Jefferson Science Complex", "L015");
  assert.deepEqual(res, {
    floors: ["LL", "1", "2", "3", "4", "5"],
    activeFloor: "LL",
    floorLabel: "Lower Level",
    status: "matched",
  });
});

test("parses wing-prefixed rooms like N110", () => {
  const res = parseRoomFloor("Alexander Music Building", "N110");
  assert.deepEqual(res, {
    floors: ["1", "2"],
    activeFloor: "1",
    floorLabel: "Floor 1",
    status: "matched",
  });
});

test("parses combined and suffixed rooms", () => {
  assert.deepEqual(parseRoomFloor("Ford Hall", "227/228"), {
    floors: ["1", "2"],
    activeFloor: "2",
    floorLabel: "Floor 2",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Porter Building", "300AD"), {
    floors: ["1", "2", "3"],
    activeFloor: "3",
    floorLabel: "Floor 3",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Halle Library", "310B"), {
    floors: ["G", "1", "2", "3", "4"],
    activeFloor: "3",
    floorLabel: "Floor 3",
    status: "matched",
  });
});

test("parses sub-100 rooms as lower level when building has LL/G", () => {
  assert.deepEqual(parseRoomFloor("Judy Sturgis Hill Building", "95"), {
    floors: ["LL", "1", "2"],
    activeFloor: "LL",
    floorLabel: "Lower Level",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("The Commons", "21"), {
    floors: ["LL", "1"],
    activeFloor: "LL",
    floorLabel: "Lower Level",
    status: "matched",
  });
});

test("parses special named rooms and unparsed placeholders", () => {
  assert.deepEqual(parseRoomFloor("Warner Building", "gyma"), {
    floors: ["1", "2"],
    activeFloor: "1",
    floorLabel: "Floor 1",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Honors College", "AUD"), {
    floors: ["1", "2"],
    activeFloor: "1",
    floorLabel: "Floor 1",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Ford Hall", "STUB"), {
    floors: ["1", "2"],
    activeFloor: null,
    floorLabel: null,
    status: "unparsed-room",
  });
});

test("handles null, empty, and whitespace-only rooms as no-room", () => {
  for (const blank of [null, undefined, "", "   "]) {
    assert.deepEqual(parseRoomFloor("Pray-Harrold", blank), {
      floors: ["1", "2", "3", "4", "5", "6", "7"],
      activeFloor: null,
      floorLabel: null,
      status: "no-room",
    });
  }
});

test("dynamically expands floor stack above configured top floor for any building", () => {
  assert.deepEqual(parseRoomFloor("Strong Hall", "304"), {
    floors: ["LL", "1", "2", "3"],
    activeFloor: "3",
    floorLabel: "Floor 3",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Strong Hall", "410"), {
    floors: ["LL", "1", "2", "3", "4"],
    activeFloor: "4",
    floorLabel: "Floor 4",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Sill Hall", "405"), {
    floors: ["1", "2", "3", "4"],
    activeFloor: "4",
    floorLabel: "Floor 4",
    status: "matched",
  });
});

test("handles unknown buildings cleanly", () => {
  assert.deepEqual(parseRoomFloor("Nonexistent Hall", "101"), {
    floors: [],
    activeFloor: null,
    floorLabel: null,
    status: "unknown-building",
  });
});
