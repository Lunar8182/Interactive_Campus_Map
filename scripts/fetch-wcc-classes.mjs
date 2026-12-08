import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const SCHEDULE_URL =
  "https://experience.elluciancloud.com/wcc/page/001G000000iHn4kIAC/wcc/solution-section-catalog/browse-sections";

function parseArgs(argv) {
  const args = {
    term: "202701",
    out: path.join(
      REPO_ROOT,
      "my-react-app",
      "frontend_map",
      "public",
      "data",
      "wcc"
    ),
    delay: 250,
    step: 300,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--term" && argv[i + 1]) {
      args.term = argv[++i].trim();
    } else if (arg === "--out" && argv[i + 1]) {
      args.out = path.resolve(argv[++i]);
    } else if (arg === "--delay" && argv[i + 1]) {
      args.delay = Number(argv[++i]);
    } else if (arg === "--step" && argv[i + 1]) {
      args.step = Number(argv[++i]);
    } else if (arg === "--help") {
      console.log(
        "Usage: node scripts/fetch-wcc-classes.mjs [--term 202701] [--out path] [--delay 250] [--step 300]"
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  if (!/^\d{6}$/.test(args.term)) {
    throw new Error(`Invalid WCC term code: ${args.term}`);
  }
  if (!Number.isFinite(args.delay) || args.delay < 100) {
    throw new Error("--delay must be a number of at least 100 milliseconds.");
  }
  if (!Number.isFinite(args.step) || args.step < 100) {
    throw new Error("--step must be a number of at least 100 pixels.");
  }

  return args;
}

function splitListItems(value) {
  return String(value || "")
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizeDays(value) {
  const dayCodes = new Map([
    ["MON", "M"],
    ["MONDAY", "M"],
    ["TUE", "T"],
    ["TUES", "T"],
    ["TUESDAY", "T"],
    ["WED", "W"],
    ["WEDNESDAY", "W"],
    ["THU", "R"],
    ["THUR", "R"],
    ["THURS", "R"],
    ["THURSDAY", "R"],
    ["FRI", "F"],
    ["FRIDAY", "F"],
    ["SAT", "S"],
    ["SATURDAY", "S"],
    ["SUN", "U"],
    ["SUNDAY", "U"],
  ]);

  return String(value || "")
    .split(/[,;/\s]+/)
    .map((day) => dayCodes.get(day.trim().toUpperCase()))
    .filter(Boolean)
    .join("");
}

function normalizeTime(value) {
  const match = String(value || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  return `${Number(match[1])}:${match[2]} ${match[3].toUpperCase()}`;
}

export function parseTimeRange(value) {
  const match = String(value || "")
    .trim()
    .match(
      /^(\d{1,2}:\d{2}\s*[AP]M)\s*[-–]\s*(\d{1,2}:\d{2}\s*[AP]M)$/i
    );
  if (!match) return { startTime: null, endTime: null };
  return {
    startTime: normalizeTime(match[1]),
    endTime: normalizeTime(match[2]),
  };
}

function mergeConcurrentMeetings(meetings) {
  const grouped = new Map();

  for (const meeting of meetings) {
    const key = `${meeting.days}|${meeting.startTime || ""}|${meeting.endTime || ""}`;
    const existing = grouped.get(key);
    if (!existing) {
      grouped.set(key, { ...meeting });
      continue;
    }

    const labels = new Set(
      `${existing.canonicalBuilding} ${existing.room || ""}`
        .split(" / ")
        .concat(
          `${meeting.canonicalBuilding} ${meeting.room || ""}`.trim().split(" / ")
        )
        .map((label) => label.trim())
        .filter(Boolean)
    );
    const sameBuilding = existing.buildingCode === meeting.buildingCode;
    const rooms = new Set(
      [existing.room, meeting.room].filter(Boolean).flatMap((room) => room.split(" / "))
    );

    existing.canonicalBuilding = sameBuilding
      ? existing.canonicalBuilding
      : [...labels].join(" / ");
    existing.buildingCode = sameBuilding ? existing.buildingCode : null;
    existing.buildingName = existing.canonicalBuilding;
    existing.room = sameBuilding ? [...rooms].join(" / ") || null : null;
    existing.locationType =
      existing.locationType === meeting.locationType
        ? existing.locationType
        : "unmapped";
    existing.isOnline =
      existing.isOnline && meeting.isOnline && existing.locationType === "online";
    existing.isTba =
      existing.isTba && meeting.isTba && existing.locationType === "tba";
  }

  return [...grouped.values()];
}

function normalizeLocation(value) {
  const location = String(value || "").trim();
  if (!location || /^(-|tba|to be announced|n\/a)$/i.test(location)) {
    return {
      buildingCode: null,
      buildingName: "TBA",
      canonicalBuilding: "TBA",
      room: null,
      locationType: "tba",
      isOnline: false,
      isTba: true,
    };
  }

  if (/^(online|virtual classroom)$/i.test(location)) {
    return {
      buildingCode: "ONLINE",
      buildingName: "Online",
      canonicalBuilding: "Online",
      room: null,
      locationType: "online",
      isOnline: true,
      isTba: false,
    };
  }

  if (/^offcmp$/i.test(location)) {
    return {
      buildingCode: "OFFCMP",
      buildingName: "Off-Campus",
      canonicalBuilding: "Off-Campus",
      room: null,
      locationType: "off-campus",
      isOnline: false,
      isTba: false,
    };
  }

  const roomMatch = location.match(/^(\S+)\s+(.+)$/);
  const buildingCode = roomMatch ? roomMatch[1] : location;
  const room = roomMatch ? roomMatch[2] : null;
  return {
    buildingCode,
    buildingName: buildingCode,
    canonicalBuilding: buildingCode,
    room,
    locationType: "unmapped",
    isOnline: false,
    isTba: false,
  };
}

function titleCase(value) {
  const normalized = String(value || "Unknown").trim().toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function normalizeRow(course, row) {
  const lines = splitListItems(row.text);
  const crnIndex = lines.findIndex((line) => /^\d{5,6}$/.test(line));
  if (crnIndex < 2) {
    throw new Error(`Could not identify section CRN in "${row.text}"`);
  }

  const heading = String(course.heading || "").trim();
  const creditMatch = heading.match(/\((\d+(?:\.\d+)?)\s+credits?\)$/i);
  const headingWithoutCredits = heading.replace(
    /\s*\(\d+(?:\.\d+)?\s+credits?\)$/i,
    ""
  );
  const colonIndex = headingWithoutCredits.indexOf(":");
  if (colonIndex < 1) {
    throw new Error(`Could not identify course code in "${heading}"`);
  }

  const classId = headingWithoutCredits.slice(0, colonIndex).trim();
  const title = headingWithoutCredits.slice(colonIndex + 1).trim();
  const [subject, ...courseNumberParts] = classId.split(/\s+/);
  const courseNumber = courseNumberParts.join(" ");
  if (!subject || !courseNumber || !title) {
    throw new Error(`Incomplete course heading: "${heading}"`);
  }

  const status = titleCase(lines[crnIndex - 2]);
  const section = lines[crnIndex - 1];
  const crn = lines[crnIndex];
  const rawDays = splitListItems(row.days);
  const rawTimes = splitListItems(row.times);
  const rawLocations = splitListItems(row.locations);
  const instructors = splitListItems(row.instructors).filter(
    (name) => name !== "↳"
  );
  const meetingCount = Math.max(
    rawDays.length,
    rawTimes.length,
    rawLocations.length,
    1
  );
  const meetings = [];

  for (let index = 0; index < meetingCount; index += 1) {
    const dayValue = rawDays[index] || (rawDays.length === 1 ? rawDays[0] : "");
    const timeValue =
      rawTimes[index] || (rawTimes.length === 1 ? rawTimes[0] : "");
    const locationValue =
      rawLocations[index] ||
      (rawLocations.length === 1 ? rawLocations[0] : "TBA");
    const days = normalizeDays(dayValue);
    const { startTime, endTime } = parseTimeRange(timeValue);
    const location = normalizeLocation(locationValue);
    let timeDisplay = "TBA";
    if (startTime && endTime) {
      timeDisplay = `${days ? `${days} ` : ""}${startTime} - ${endTime}`;
      if (location.isOnline) timeDisplay += " (Online)";
    } else if (location.isOnline) {
      timeDisplay = "Online (Asynchronous)";
    }

    meetings.push({
      days,
      startTime,
      endTime,
      timeDisplay,
      ...location,
      lng: null,
      lat: null,
    });
  }

  const normalizedMeetings = mergeConcurrentMeetings(meetings);
  const locationType = normalizedMeetings.some(
    (meeting) => meeting.locationType === "unmapped"
  )
    ? "unmapped"
    : normalizedMeetings.every((meeting) => meeting.locationType === "online")
      ? "online"
      : normalizedMeetings.every((meeting) => meeting.locationType === "tba")
        ? "tba"
        : normalizedMeetings.every(
              (meeting) => meeting.locationType === "off-campus"
            )
          ? "off-campus"
          : "unmapped";

  return {
    schoolId: "wcc",
    crn,
    classId,
    subject,
    courseNumber,
    section,
    title,
    credits: creditMatch ? Number(creditMatch[1]) : null,
    campus: "WCC",
    scheduleType: "",
    instructor: instructors.join(", "),
    status,
    weeks: lines[crnIndex + 1] || "",
    dates: lines[crnIndex + 2] || "",
    courseUrl: course.url || "",
    locationType,
    isOnline: locationType === "online",
    isTba: locationType === "tba",
    meetings: normalizedMeetings,
  };
}

export function readPageCount(text) {
  const match = String(text || "").match(
    /(?:Showing\s+)?(\d+)(?:\s+of\s+(\d+))?\s+sections/i
  );
  if (!match) {
    throw new Error(`Could not read the section count from "${text}"`);
  }
  const shownCount = Number(match[1]);
  const totalCount = Number(match[2] || match[1]);
  if (shownCount !== totalCount) {
    throw new Error(
      `The schedule is filtered (${shownCount} of ${totalCount} sections). Clear filters before syncing.`
    );
  }
  return totalCount;
}

async function getCountText(page) {
  const texts = await page.locator("p").evaluateAll((paragraphs) =>
    paragraphs.map((paragraph) => paragraph.innerText.trim())
  );
  return texts.find((text) => /\d+\s+sections/i.test(text)) || "";
}

async function getScrollState(page) {
  return page.locator("div").evaluateAll((nodes) => {
    const element = nodes.find(
      (node) =>
        getComputedStyle(node).overflowY === "auto" &&
        node.scrollHeight > node.clientHeight * 5
    );
    if (!element) return null;
    return {
      height: element.scrollHeight,
      clientHeight: element.clientHeight,
      max: element.scrollHeight - element.clientHeight,
    };
  });
}

async function scrollPage(page, top) {
  return page.locator("div").evaluateAll((nodes, scrollTop) => {
    const element = nodes.find(
      (node) =>
        getComputedStyle(node).overflowY === "auto" &&
        node.scrollHeight > node.clientHeight * 5
    );
    if (!element) return false;
    element.scrollTop = scrollTop;
    element.dispatchEvent(new Event("scroll", { bubbles: true }));
    return true;
  }, top);
}

async function captureVisibleSections(page, sections) {
  const cards = await page.locator(".course").evaluateAll((nodes) =>
    nodes.map((card) => ({
      heading: card.querySelector("h3")?.innerText || "",
      url: card.querySelector("h3 a")?.href || "",
      rows: [...card.querySelectorAll('[class*="SectionTable-tableRowContent"]')].map(
        (row) => ({
          text: row.innerText,
          days: row.querySelector('[aria-label="Meeting Days"]')?.innerText || "",
          times: row.querySelector('[aria-label="Meeting Times"]')?.innerText || "",
          instructors:
            row.querySelector('[aria-label="Section Instructors"]')?.innerText || "",
          locations:
            row.querySelector('[aria-label="Section Locations"]')?.innerText || "",
        })
      ),
    }))
  );

  for (const card of cards) {
    if (!card.heading) continue;
    for (const row of card.rows) {
      const section = normalizeRow(card, row);
      const existing = sections.get(section.crn);
      if (existing && JSON.stringify(existing) !== JSON.stringify(section)) {
        throw new Error(`Conflicting schedule rows found for CRN ${section.crn}`);
      }
      sections.set(section.crn, section);
    }
  }
}

function compareSections(a, b) {
  return (
    a.subject.localeCompare(b.subject) ||
    a.courseNumber.localeCompare(b.courseNumber) ||
    a.section.localeCompare(b.section) ||
    a.crn.localeCompare(b.crn)
  );
}

function getCounts(sections) {
  const locations = {
    campus: 0,
    online: 0,
    tba: 0,
    "off-campus": 0,
    unmapped: 0,
  };
  const statuses = {};

  for (const section of sections) {
    locations[section.locationType] += 1;
    statuses[section.status] = (statuses[section.status] || 0) + 1;
  }

  return { locations, statuses };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(30_000);
    const url = `${SCHEDULE_URL}/${args.term}`;
    console.log(`Opening public WCC schedule for term ${args.term}...`);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.getByRole("heading", { name: "Course Schedule" }).waitFor();
    await page.locator(".course").first().waitFor();
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll("p")].some((paragraph) =>
          /\d+\s+sections/i.test(paragraph.innerText)
        ),
      null,
      { timeout: 30_000 }
    );

    const countText = await getCountText(page);
    const expectedCount = readPageCount(countText);
    const termHeading = page.getByRole("heading", {
      level: 2,
      name: new RegExp(`\\b${args.term.slice(0, 4)}\\b`),
    });
    await termHeading.waitFor();
    const termDesc = (await termHeading.first().innerText()).trim();
    if (!/\b(winter|spring|summer|fall)\b/i.test(termDesc)) {
      throw new Error(
        `Could not identify the display name for WCC term ${args.term}.`
      );
    }
    console.log(
      `The public ${termDesc} schedule reports ${expectedCount} unfiltered sections.`
    );
    const sections = new Map();
    let state = await getScrollState(page);
    if (!state) {
      throw new Error("Could not locate the public schedule's scrollable list.");
    }

    await scrollPage(page, 0);
    await page.waitForTimeout(args.delay);
    let target = 0;
    let iterations = 0;
    let stableBottomChecks = 0;
    const maxIterations = expectedCount * 3 + 100;

    while (iterations < maxIterations) {
      if (!(await scrollPage(page, target))) {
        throw new Error("The public schedule scroll container disappeared.");
      }
      await page.waitForTimeout(args.delay);
      await captureVisibleSections(page, sections);
      state = await getScrollState(page);
      if (!state) {
        throw new Error("Could not read the public schedule scroll position.");
      }

      if (target >= state.max) {
        await page.waitForTimeout(args.delay);
        await captureVisibleSections(page, sections);
        const bottomState = await getScrollState(page);
        if (!bottomState) {
          throw new Error("Could not verify the end of the schedule list.");
        }
        if (bottomState.max > state.max) {
          target = state.max;
          stableBottomChecks = 0;
        } else if (stableBottomChecks >= 1) {
          break;
        } else {
          target = bottomState.max;
          stableBottomChecks += 1;
        }
      } else {
        target = Math.min(target + args.step, state.max);
        stableBottomChecks = 0;
      }

      iterations += 1;
      if (iterations % 100 === 0) {
        console.log(
          `Scrolled ${iterations} times; captured ${sections.size}/${expectedCount} sections.`
        );
      }
    }

    if (iterations >= maxIterations) {
      throw new Error("Reached the scroll safety limit before finishing the list.");
    }

    const finalCountText = await getCountText(page);
    const finalExpectedCount = readPageCount(finalCountText);
    if (finalExpectedCount !== expectedCount) {
      throw new Error("The schedule's reported count changed while it was being read.");
    }
    if (sections.size !== expectedCount) {
      throw new Error(
        `Parsed ${sections.size} unique sections, but the public schedule reports ${expectedCount}; no catalog files were written.`
      );
    }

    const sortedSections = [...sections.values()].sort(compareSections);
    const counts = getCounts(sortedSections);
    const generatedAt = new Date().toISOString();
    const fileName = `classes-${args.term}.json`;
    const index = {
      academicYear:
        args.term.slice(4, 6) === "01"
          ? `${Number(args.term.slice(0, 4)) - 1}-${args.term.slice(0, 4)}`
          : `${args.term.slice(0, 4)}-${Number(args.term.slice(0, 4)) + 1}`,
      generatedAt,
      sourceUrl: url,
      sourceSectionCount: expectedCount,
      terms: [
        {
          term: args.term,
          termDesc,
          file: fileName,
          totalSections: sortedSections.length,
          counts: counts.locations,
          statusCounts: counts.statuses,
        },
      ],
    };
    const data = {
      term: args.term,
      termDesc,
      generatedAt,
      sourceUrl: url,
      totalSections: sortedSections.length,
      counts: counts.locations,
      statusCounts: counts.statuses,
      sections: sortedSections,
    };

    await fs.mkdir(args.out, { recursive: true });
    await fs.writeFile(
      path.join(args.out, fileName),
      JSON.stringify(data)
    );
    await fs.writeFile(
      path.join(args.out, "catalog-index.json"),
      JSON.stringify(index, null, 2)
    );
    console.log(
      `Saved ${sortedSections.length} sections to ${path.join(args.out, fileName)}.`
    );
    console.log(
      `Status counts: ${JSON.stringify(counts.statuses)}; location counts: ${JSON.stringify(counts.locations)}.`
    );
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
