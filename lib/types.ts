export type QuoteKind = "tyre" | "service";

export type QuoteItem = {
  key: string;
  kind: QuoteKind;
  ref: string;
  label: string;
  meta: string;
  qty: number;
  minutes: number;
};

export type Slot = {
  date: string;
  time: string;
  available: boolean;
  bay: number;
};

export type VehicleType =
  | "Agricultural"
  | "Commercial"
  | "Forklift"
  | "Mining & OTR"
  | "Off Road"
  | "Passenger"
  | "Truck Rims"
  | "Inner Tubes";

export const vehicleTypeOptions = [
  "Agricultural",
  "Commercial",
  "Forklift",
  "Mining & OTR",
  "Off Road",
  "Passenger",
  "Truck Rims",
  "Inner Tubes",
] as const satisfies readonly VehicleType[];

export type TyreSku = {
  sku: string;
  brand: string;
  pattern: string;
  size: string;
  loadSpeed: string;
  vehicleType: VehicleType;
  fits: string;
  minutes: number;
  image: string;
  imageAlt: string;
};

export type Vehicle = {
  id: string;
  label: string;
  years: string;
  sizes: string[];
  note: string;
};

export type ServiceCategory = "Wheels" | "Alignment" | "Diagnostics" | "Maintenance";

export type Service = {
  slug: string;
  title: string;
  category: ServiceCategory;
  symptom: string;
  durationMin: number;
  summary: string;
  fixes: string;
  procedure: string[];
  checks: string[];
  measurements: { label: string; value: string }[];
  faqs: { question: string; answer: string }[];
};

export type Faq = {
  category: string;
  question: string;
  answer: string;
};
