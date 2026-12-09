export const VEHICLE_INSPECTION_ANGLES = [
  "front",
  "back",
  "left",
  "right",
  "vin",
  "interior",
  "damage",
  "plate",
] as const;

export type VehicleInspectionAngle =
  | (typeof VEHICLE_INSPECTION_ANGLES)[number]
  | "damage-extra";
