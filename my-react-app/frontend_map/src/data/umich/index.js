import { ATTRACTIONS_BY_REGION, ATTRACTION_REGIONS } from "./attractions";
import { FOOD_LOCATIONS, POINTS_OF_INTEREST } from "./locations";

export const DATA = {
  academicBuildings: [],
  attractions: {
    byRegion: ATTRACTIONS_BY_REGION,
    regions: ATTRACTION_REGIONS,
  },
  buddyTips: ["Use the map to explore U-M buildings and local attractions."],
  defaultEventLocation: null,
  eventImageFix: null,
  foodLocations: FOOD_LOCATIONS,
  initialFallClasses: [],
  locationAliases: [],
  locationQueryReplacements: [],
  pointsOfInterest: POINTS_OF_INTEREST,
  parseRoomFloor: null,
  seedEvents: [],
  seedRequests: [],
  verifiedCoordinates: {},
};
