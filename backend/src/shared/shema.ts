import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  timestamp,
  decimal,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role", { enum: ["admin", "agent", "supervisor"] })
    .notNull()
    .default("agent"),
  assignedRegion: text("assigned_region"),
  activeStatus: boolean("active_status").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const owners = pgTable("owners", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  birthDate: timestamp("birth_date"),
  profession: text("profession"),
  nationalIdNumber: text("national_id_number").unique(),
  phoneNumber: text("phone_number"),
  village: text("village"),
  commune: text("commune"),
  department: text("department"),
  region: text("region").notNull(),
  ownerPhoto: text("owner_photo"),
  registrationDate: timestamp("registration_date").defaultNow().notNull(),
});

export const vessels = pgTable("vessels", {
  id: serial("id").primaryKey(),
  registrationNumber: text("registration_number").notNull().unique(),
  vesselName: text("vessel_name").notNull(),
  vesselType: text("vessel_type", {
    enum: ["monoxyle", "assemblee", "bateau", "fibre"],
  }).notNull(),
  length: decimal("length", { precision: 5, scale: 2 }),
  width: decimal("width", { precision: 5, scale: 2 }),
  height: decimal("height", { precision: 5, scale: 2 }),
  constructionMaterial: text("construction_material", {
    enum: ["bois", "fibre", "metal", "plastique"],
  }),
  constructionYear: integer("construction_year"),
  vesselCondition: text("vessel_condition", {
    enum: ["neuf", "bon", "moyen", "mauvais"],
  }).notNull(),
  primaryUse: text("primary_use", {
    enum: ["peche", "transport", "tourisme", "mixte"],
  }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  waterway: text("waterway"),
  region: text("region").notNull(),
  department: text("department"),
  commune: text("commune"),
  photos: jsonb("photos").$type<string[]>().default([]),
  registrationStatus: text("registration_status", {
    enum: ["pending", "approved", "rejected"],
  })
    .notNull()
    .default("pending"),
  registrationDate: timestamp("registration_date").defaultNow().notNull(),
  ownerId: integer("owner_id")
    .references(() => owners.id)
    .notNull(),
  createdById: integer("created_by_id")
    .references(() => users.id)
    .notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  vessels: many(vessels),
}));

export const ownersRelations = relations(owners, ({ many }) => ({
  vessels: many(vessels),
}));

export const vesselsRelations = relations(vessels, ({ one }) => ({
  owner: one(owners, {
    fields: [vessels.ownerId],
    references: [owners.id],
  }),
  createdBy: one(users, {
    fields: [vessels.createdById],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertOwnerSchema = createInsertSchema(owners).omit({
  id: true,
  registrationDate: true,
});

export const insertVesselSchema = createInsertSchema(vessels).omit({
  id: true,
  registrationNumber: true,
  registrationDate: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Owner = typeof owners.$inferSelect;
export type InsertOwner = typeof owners.$inferInsert;
export type Vessel = typeof vessels.$inferSelect;
export type InsertVessel = typeof vessels.$inferInsert;
