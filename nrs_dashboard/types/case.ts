export interface FileData {
  url: string;
  filename?: string;
  publicId?: string;
  uploadedBy?: string;
  uploadedAt?: Date;
}

export interface KeyInfo {
  hasKey: boolean;
  hasKeyAnswered?: boolean;
  pushOrStart?: boolean;
  cost: number;
  approved: boolean;
  images: FileData[];
}

export interface Pricing {
  repoFee: number;
  incentiveFee: number;
  fuelSurcharge: number;
  keys: number;
  mileage: number;
  storage: number;
  flatbed: number;
  redemptionFee: number;
  personalPropertyFee: number;
  transportFee: number;
  overdueFee: number;
  bailOutFee: number;
}

export interface CaseImages {
  spotter?: FileData[];
  car: FileData[];
  storage: FileData[];
  release: FileData[];
  docs: FileData[];
  repoOrder?: FileData[];
  otherDocuments?: FileData[];
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface Case {
  _id: string;
  jobType: "Voluntary" | "Involuntary" | "Live Hit" | "Hook & Drop" | "Dealer" | "Pics & CR" | "Impound";
  vin?: string;
  make?: string;
  model?: string;
  year?: number;
  location?: string;
  policeReportNumber?: string;
  dispatchNumber?: string;
  key: KeyInfo;
  pickupDate?: Date;
  pickupTime?: string;
  reportNumber?: string;
  badgeNumber?: string;
  pricing: Pricing;
  paymentStatus: "Paid" | "In Progress" | "Not Paid";
  images: CaseImages;
  storageUnitNumber?: string;
  notes?: string;
  status: "pending" | "in-progress" | "complete" | "released";
  assignedTo?: User | string;
  createdBy?: User | string;
  createdAt: string;
  updatedAt: string;
  totalAmount?: number;
}

export interface CasesResponse {
  success: boolean;
  data: Case[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface StatsResponse {
  success: boolean;
  data: {
    totalCases: number;
    paidCount: number;
    notPaidCount: number;
    inProgressCount: number;
  };
}

export interface StatusStatsResponse {
  success: boolean;
  data: {
    totalCases: number;
    byStatus: Array<{
      _id: string;
      count: number;
    }>;
  };
}

export interface MonthlyStatsResponse {
  success: boolean;
  data: Array<{
    _id: string;
    count: number;
  }>;
}
