import mongoose, { Schema, Document } from "mongoose";

// Add the missing Document import ^^^

export interface IUser extends Document {
  username: string;
  password: string;
  role: "admin" | "agent" | "supervisor";
  region?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "agent", "supervisor"],
      default: "agent",
    },
    region: { type: String },
  },
  {
    timestamps: true,
  }
);

// Owner Interface and Schema
export interface IOwner extends Document {
  nationalId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  address: string;
  region: string;
  phoneNumber?: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ownerSchema = new Schema<IOwner>(
  {
    nationalId: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    address: { type: String, required: true },
    region: { type: String, required: true },
    phoneNumber: { type: String },
    email: { type: String },
  },
  {
    timestamps: true,
  }
);

export interface IVessel extends Document {
  registrationNumber: string;
  ownerId: mongoose.Types.ObjectId | string;
  vesselName: string;
  vesselType: "monoxyle" | "assemblee" | "bateau" | "fibre";
  vesselCondition: "neuf" | "bon" | "moyen" | "mauvais";
  length: number;
  width: number;
  depth: number;
  material: "bois" | "fibre" | "metal" | "mixte";
  primaryUse: "peche" | "transport" | "tourisme" | "mixte";
  region: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
  registrationStatus: "pending" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const vesselSchema = new Schema<IVessel>(
  {
    registrationNumber: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "Owner", required: true },
    vesselName: { type: String, required: true },
    vesselType: {
      type: String,
      enum: ["monoxyle", "assemblee", "bateau", "fibre"],
      required: true,
    },
    vesselCondition: {
      type: String,
      enum: ["neuf", "bon", "moyen", "mauvais"],
      required: true,
    },
    length: { type: Number, required: true },
    width: { type: Number, required: true },
    depth: { type: Number, required: true },
    material: {
      type: String,
      enum: ["bois", "fibre", "metal", "mixte"],
      required: true,
    },
    primaryUse: {
      type: String,
      enum: ["peche", "transport", "tourisme", "mixte"],
      required: true,
    },
    region: { type: String, required: true },
    gpsLatitude: { type: Number },
    gpsLongitude: { type: Number },
    registrationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Export Models
export const User = mongoose.model<IUser>("User", userSchema);
export const Owner = mongoose.model<IOwner>("Owner", ownerSchema);
export const Vessel = mongoose.model<IVessel>("Vessel", vesselSchema);

// Types for input validation
export type InsertUser = Pick<
  IUser,
  "username" | "password" | "role" | "region"
>;
export type InsertOwner = Pick<
  IOwner,
  | "nationalId"
  | "firstName"
  | "lastName"
  | "dateOfBirth"
  | "address"
  | "region"
  | "phoneNumber"
  | "email"
>;
export type InsertVessel = Pick<
  IVessel,
  | "ownerId"
  | "vesselName"
  | "vesselType"
  | "vesselCondition"
  | "length"
  | "width"
  | "depth"
  | "material"
  | "primaryUse"
  | "region"
  | "gpsLatitude"
  | "gpsLongitude"
>;
