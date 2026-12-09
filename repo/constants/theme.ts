// Shared design tokens used by all four mobile apps.
// Matches Figma palette for Driver/Admin/Spotter/Locksmith.
export const BRAND = {
  primary: "#014262",
  primaryDark: "#012E44",
  accent: "#248CF3",
  success: "#14B8A6",
  warning: "#F59E0B",
  danger: "#EA2323",
  textPrimary: "#0A2540",
  textSecondary: "#687076",
  textMuted: "#9CA3AF",
  bg: "#F5F7FA",
  surface: "#FFFFFF",
  border: "#E5E7EB",
};

export const FONT = {
  regular: "DMSans_400Regular",
  medium: "DMSans_500Medium",
  semibold: "DMSans_600SemiBold",
  bold: "DMSans_700Bold",
};

export const RADII = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 };

export const SPOTTER_STATUS = ["Waiting Driver", "Pending", "Driver Accepted", "Declined", "Unit Escaped", "Unit Delivered", "Car Picked"] as const;
export type SpotterStatus = (typeof SPOTTER_STATUS)[number];

export const LOCKSMITH_STATUS = ["Pending", "In Progress", "Key Complete", "Cannot Be Done"] as const;
export type LocksmithStatus = (typeof LOCKSMITH_STATUS)[number];

export function statusColor(s: string): { bg: string; fg: string } {
  switch ((s || "").trim().toLowerCase()) {
    case "waiting driver":
    case "needs driver":
      return { bg: "#FEF3C7", fg: "#B45309" };
    case "pending":
      return { bg: "#EDE9FE", fg: "#7C3AED" };
    case "driver accepted":
    case "driver assigned":
    case "awaiting driver":
    case "in progress":
      return { bg: "#DBEAFE", fg: "#1D4ED8" };
    case "car picked":
    case "unit delivered":
    case "delivered":
    case "key complete":
    case "complete":
      return { bg: "#D1FAE5", fg: "#047857" };
    case "unit escaped":
    case "cannot be done":
    case "declined":
      return { bg: "#FEE2E2", fg: "#B91C1C" };
    case "released":
    case "collected":
      return { bg: "#EFF6FF", fg: "#1D4ED8" };
    default:
      return { bg: "#E5E7EB", fg: "#374151" };
  }
}
