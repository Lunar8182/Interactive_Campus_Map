/**
 * Eastern Michigan University (EMU) domain data aggregator.
 * Combines campus locations, regional attractions, seed events/requests,
 * and room-to-floor parsing utilities into the standardized `DATA` contract.
 */
import { ATTRACTIONS_BY_REGION, ATTRACTION_REGIONS } from "./attractions";
import { parseRoomFloor } from "./buildingFloors";
import {
  ACADEMIC_BUILDINGS,
  BUDDY_TIPS,
  DEFAULT_EVENT_LOCATION,
  FOOD_LOCATIONS,
  INITIAL_FALL_CLASSES,
  LOCATION_ALIASES,
  POINTS_OF_INTEREST,
  LOCATION_QUERY_REPLACEMENTS,
  VERIFIED_COORDINATES,
} from "./locations";
import { EVENT_IMAGE_FIX, SEED_EVENTS, SEED_REQUESTS } from "./events";

export const DATA = {
  academicBuildings: ACADEMIC_BUILDINGS,
  attractions: {
    byRegion: ATTRACTIONS_BY_REGION,
    regions: ATTRACTION_REGIONS,
  },
  buddyTips: BUDDY_TIPS,
  defaultEventLocation: DEFAULT_EVENT_LOCATION,
  eventImageFix: EVENT_IMAGE_FIX,
  foodLocations: FOOD_LOCATIONS,
  initialFallClasses: INITIAL_FALL_CLASSES,
  locationAliases: LOCATION_ALIASES,
  locationQueryReplacements: LOCATION_QUERY_REPLACEMENTS,
  pointsOfInterest: POINTS_OF_INTEREST,
  parseRoomFloor,
  seedEvents: SEED_EVENTS,
  seedRequests: SEED_REQUESTS,
  verifiedCoordinates: VERIFIED_COORDINATES,
};
