"use strict";

// The product has six supported case types. Keep the two spotter-only types
// out of the direct creation flow so one job cannot have a different state
// machine depending on which screen created it.
const DIRECT_CASE_TYPES = Object.freeze([
  "Voluntary",
  "Impound",
  "Hook & Drop",
  "Dealer",
]);

const SPOTTER_CASE_TYPES = Object.freeze(["Involuntary", "Live Hit"]);
const CASE_TYPES = Object.freeze([...DIRECT_CASE_TYPES, ...SPOTTER_CASE_TYPES]);

// Historical rows may still contain this former dashboard-only value. It is
// readable for backwards compatibility, but new/updated cases cannot select it.
const LEGACY_CASE_TYPES = Object.freeze(["Pics & CR"]);
const STORED_CASE_TYPES = Object.freeze([...CASE_TYPES, ...LEGACY_CASE_TYPES]);

const isDirectCaseType = (value) => DIRECT_CASE_TYPES.includes(value);
const isSpotterCaseType = (value) => SPOTTER_CASE_TYPES.includes(value);
const isSupportedCaseType = (value) => CASE_TYPES.includes(value);

module.exports = {
  CASE_TYPES,
  DIRECT_CASE_TYPES,
  LEGACY_CASE_TYPES,
  SPOTTER_CASE_TYPES,
  STORED_CASE_TYPES,
  isDirectCaseType,
  isSpotterCaseType,
  isSupportedCaseType,
};
