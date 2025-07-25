import { z } from "zod";

// Owner schema for form validation
export const insertOwnerSchema = z.object({
  firstName: z.string().min(1, "Le prénom est requis"),
  lastName: z.string().min(1, "Le nom est requis"),
  birthDate: z.date().optional(),
  profession: z.string().optional(),
  nationalIdNumber: z.string().optional(),
  phoneNumber: z.string().optional(),
  village: z.string().optional(),
  commune: z.string().optional(),
  department: z.string().optional(),
  region: z.string().min(1, "La région est requise"),
});

export type InsertOwner = z.infer<typeof insertOwnerSchema>;

// Vessel schema for form validation
export const insertVesselSchema = z.object({
  vesselName: z.string().min(1, "Le nom de la pirogue est requis"),
  vesselType: z.enum(["monoxyle", "assemblee", "bateau", "fibre"]),
  length: z.number().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  constructionMaterial: z
    .enum(["bois", "fibre", "metal", "plastique"])
    .optional(),
  constructionYear: z.number().optional(),
  vesselCondition: z.enum(["neuf", "bon", "moyen", "mauvais"]),
  primaryUse: z.enum(["peche", "transport", "tourisme", "mixte"]),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  waterway: z.string().optional(),
  region: z.string().min(1, "La région est requise"),
  department: z.string().optional(),
  commune: z.string().optional(),
  photos: z.array(z.string()).optional(),
  ownerId: z.number(),
});

export type InsertVessel = z.infer<typeof insertVesselSchema>;

// Owner type for API responses
export type Owner = {
  id: number;
  firstName: string;
  lastName: string;
  birthDate?: string;
  profession?: string;
  nationalIdNumber?: string;
  phoneNumber?: string;
  village?: string;
  commune?: string;
  department?: string;
  region: string;
  ownerPhoto?: string;
  registrationDate: string;
  createdAt?: string;
};

// Vessel type for API responses
export type Vessel = {
  id: number;
  registrationNumber: string;
  vesselName: string;
  vesselType: "monoxyle" | "assemblee" | "bateau" | "fibre";
  length?: number;
  width?: number;
  height?: number;
  constructionMaterial?: "bois" | "fibre" | "metal" | "plastique";
  constructionYear?: number;
  vesselCondition: "neuf" | "bon" | "moyen" | "mauvais";
  primaryUse: "peche" | "transport" | "tourisme" | "mixte";
  latitude?: number;
  longitude?: number;
  waterway?: string;
  region: string;
  department?: string;
  commune?: string;
  photos?: string[];
  registrationStatus: "pending" | "approved" | "rejected";
  registrationDate: string;
  ownerId: number;
  createdById: number;
};
