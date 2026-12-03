/**
 * Ordered list of enabled university configurations rendered in the header dropdown.
 * The first entry providing `map.type === "webmap"` anchors the shared ArcGIS WebMap.
 */
import { EMU_SCHOOL } from "./emu/school";
import { UMICH_SCHOOL } from "./umich/school";

export const SCHOOLS = [EMU_SCHOOL, UMICH_SCHOOL];
