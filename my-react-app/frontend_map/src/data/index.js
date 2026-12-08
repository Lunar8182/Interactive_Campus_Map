/**
 * Multi-school data registry entry point.
 * Exposes `SCHOOLS` metadata list and `SCHOOL_DATA` keyed by `school.id`
 * so `App.jsx` can dynamically switch between supported universities.
 */
import { DATA as EMU_DATA } from "./emu";
import { DATA as UMICH_DATA } from "./umich";
import { DATA as WCC_DATA } from "./wcc";
import { SCHOOLS } from "./schools";

export { SCHOOLS };

/** Per-school domain bundles (locations, attractions, seed events, floor parsers). */
export const SCHOOL_DATA = {
  emu: EMU_DATA,
  umich: UMICH_DATA,
  wcc: WCC_DATA,
};
