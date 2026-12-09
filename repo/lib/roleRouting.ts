import type { UserRole } from "@/types/user";

/**
 * Returns the initial authenticated route for a given user role.
 * - admin / driver → shared tabs layout
 * - spotter        → spotter layout
 * - locksmith      → locksmith layout
 */
export function homeRouteForRole(role: UserRole | string | undefined): string {
  switch (role) {
    case "spotter":
      return "/(spotter)/home";
    case "locksmith":
      return "/(locksmith)/home";
    case "admin":
    case "driver":
    case "superAdmin":
    default:
      return "/(tabs)/home";
  }
}

/**
 * Returns the shared team/conversation-list route for a mobile user role.
 * Notification-opened chats use this as their deterministic Back destination,
 * because a cold start does not have a real screen underneath the chat.
 */
export function teamRouteForRole(role: UserRole | string | undefined): string {
  switch (role) {
    case "spotter":
      return "/(spotter)/team";
    case "locksmith":
      return "/(locksmith)/team";
    case "admin":
    case "driver":
    case "superAdmin":
    default:
      return "/(tabs)/team";
  }
}
