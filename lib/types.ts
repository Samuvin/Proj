export type UserRole = "farmer" | "retailer";

export interface User {
  _id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface UploadResult {
  category: "disease" | "healthy";
  diseaseKey?: string;
  label?: string;
  suggestedMedicine?: string;
}

export interface MachineryItem {
  _id: string;
  retailerId: string;
  title: string;
  description: string;
  price: number;
  imageUrls: string[];
  createdAt: Date;
  status: string;
}

export interface Order {
  _id: string;
  farmerId: string;
  machineryId: string;
  retailerId: string;
  status: string;
  createdAt: Date;
  readByRetailerAt?: Date | null;
}
