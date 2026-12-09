// Shared role types used by mobile (driver/admin/spotter/locksmith).
// Backend User.role enum: ["admin", "driver", "superAdmin", "spotter", "locksmith"]
export type UserRole = "admin" | "driver" | "spotter" | "locksmith" | "superAdmin";

export interface AppUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  status?: "active" | "inactive" | "suspended";
  imageUrl?: string;
  image?: string;
  phone?: string;
  license?: string;
  location?: string;
  vehicle?: string;
  companyId?: string | null;
  // spotter-specific
  carLicenseNumber?: string;
  assignedCity?: string;
  // locksmith-specific
  serviceArea?: string;
  createdAt?: string;
}
