export interface Route {
  id: string;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline?: boolean;
}

export interface ComparisonResult {
  baseline: {
    routeId: string;
    vesselType: string;
    fuelType: string;
    ghgIntensity: number;
    compliant: boolean;
  };
  comparisons: Array<{
    routeId: string;
    vesselType: string;
    fuelType: string;
    year: number;
    ghgIntensity: number;
    baselineGhgIntensity: number;
    percentDifference: number;
    compliant: boolean;
  }>;
}

export interface ComplianceBalance {
  id: string;
  shipId: string;
  year: number;
  cbGCO2eq: number;
  adjustedCbGCO2eq?: number;
}

export interface BankingRecord {
  id: string;
  shipId: string;
  year: number;
  amountGCO2eq: number;
  remainingGCO2eq: number;
}

export interface Pool {
  id: string;
  year: number;
  members: PoolMember[];
  createdAt: Date;
}

export interface PoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter?: number;
}