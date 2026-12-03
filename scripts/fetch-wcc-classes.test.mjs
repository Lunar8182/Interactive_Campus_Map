import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeDays,
  normalizeRow,
  readPageCount,
  parseTimeRange,
} from "./fetch-wcc-classes.mjs";

test("normalizes WCC day and time labels for the class schedule", () => {
  assert.equal(normalizeDays("Tue, Thu"), "TR");
  assert.deepEqual(parseTimeRange("8:00am - 11:55am"), {
    startTime: "8:00 AM",
    endTime: "11:55 AM",
  });
});

test("requires an unfiltered section count before syncing", () => {
  assert.equal(readPageCount("1433 sections"), 1433);
  assert.throws(
    () => readPageCount("Showing 78 of 1433 sections"),
    /schedule is filtered/
  );
});

test("merges concurrent room listings and preserves enrollment status", () => {
  const section = normalizeRow(
    {
      heading: "WAF 232: Semi-Automatic Welding Processes (4 credits)",
      url: "https://catalog.wccnet.edu/current/courses/waf-232.php",
    },
    {
      text: "Waitlist\n03\n13463\n15 Weeks\nJan 11 - May 3",
      days: "Mon, Wed\nMon, Wed",
      times: "8:00am - 11:55am\n8:00am - 11:55am",
      instructors: "Glenn Kay\n↳",
      locations: "OE 127\nOE 137",
    }
  );

  assert.equal(section.status, "Waitlist");
  assert.equal(section.classId, "WAF 232");
  assert.equal(section.credits, 4);
  assert.equal(section.meetings.length, 1);
  assert.equal(section.meetings[0].days, "MW");
  assert.equal(section.meetings[0].room, "127 / 137");
});

test("recognizes asynchronous online sections", () => {
  const section = normalizeRow(
    { heading: "ANT 201: Cultural Anthropology (3 credits)" },
    {
      text: "Open\nD01\n14597\n15 Weeks\nJan 11 - May 3",
      days: "-",
      times: "-",
      locations: "Online",
    }
  );

  assert.equal(section.isOnline, true);
  assert.equal(section.meetings[0].timeDisplay, "Online (Asynchronous)");
});

test("marks WCC OFFCMP placements as off campus", () => {
  const section = normalizeRow(
    { heading: "ECD 132: Child Development Practicum I (1 credit)" },
    {
      text: "Permission\n01\n15536\n15 Weeks\nJan 11 - May 3",
      days: "-",
      times: "-",
      locations: "OFFCMP",
    }
  );

  assert.equal(section.locationType, "off-campus");
  assert.equal(section.meetings[0].canonicalBuilding, "Off-Campus");
});
