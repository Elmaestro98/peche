import {
  users,
  owners,
  vessels,
  type User,
  type InsertUser,
  type Owner,
  type InsertOwner,
  type Vessel,
  type InsertVessel,
} from "../shared/schema";
import { db } from "./db";
import { eq, like, and, or, count, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Owner methods
  getOwner(id: number): Promise<Owner | undefined>;
  getOwnerByNationalId(nationalId: string): Promise<Owner | undefined>;
  createOwner(owner: InsertOwner): Promise<Owner>;
  updateOwner(
    id: number,
    owner: Partial<InsertOwner>
  ): Promise<Owner | undefined>;
  searchOwners(query: string): Promise<Owner[]>;

  // Vessel methods
  getVessel(id: number): Promise<(Vessel & { owner: Owner }) | undefined>;
  getVesselByRegistrationNumber(
    regNumber: string
  ): Promise<(Vessel & { owner: Owner }) | undefined>;
  createVessel(vessel: InsertVessel): Promise<Vessel>;
  updateVessel(
    id: number,
    vessel: Partial<InsertVessel>
  ): Promise<Vessel | undefined>;
  getVessels(filters?: {
    region?: string;
    vesselType?: string;
    condition?: string;
    ownerId?: number;
    limit?: number;
    offset?: number;
  }): Promise<(Vessel & { owner: Owner })[]>;
  searchVessels(query: string): Promise<(Vessel & { owner: Owner })[]>;
  getVesselStats(): Promise<{
    totalVessels: number;
    totalOwners: number;
    regionCounts: { region: string; count: number }[];
    typeCounts: { type: string; count: number }[];
    pendingCount: number;
  }>;
  generateRegistrationNumber(region: string): Promise<string>;

  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Owner methods
  async getOwner(id: number): Promise<Owner | undefined> {
    const [owner] = await db.select().from(owners).where(eq(owners.id, id));
    return owner || undefined;
  }

  async getOwnerByNationalId(nationalId: string): Promise<Owner | undefined> {
    const [owner] = await db
      .select()
      .from(owners)
      .where(eq(owners.nationalIdNumber, nationalId));
    return owner || undefined;
  }

  async createOwner(insertOwner: InsertOwner): Promise<Owner> {
    const [owner] = await db.insert(owners).values(insertOwner).returning();
    return owner;
  }

  async updateOwner(
    id: number,
    ownerData: Partial<InsertOwner>
  ): Promise<Owner | undefined> {
    const [owner] = await db
      .update(owners)
      .set(ownerData)
      .where(eq(owners.id, id))
      .returning();
    return owner || undefined;
  }

  async searchOwners(query: string): Promise<Owner[]> {
    return await db
      .select()
      .from(owners)
      .where(
        or(
          like(owners.firstName, `%${query}%`),
          like(owners.lastName, `%${query}%`),
          like(owners.nationalIdNumber, `%${query}%`),
          like(owners.phoneNumber, `%${query}%`)
        )
      );
  }

  // Vessel methods
  async getVessel(
    id: number
  ): Promise<(Vessel & { owner: Owner }) | undefined> {
    const [result] = await db
      .select()
      .from(vessels)
      .leftJoin(owners, eq(vessels.ownerId, owners.id))
      .where(eq(vessels.id, id));

    if (!result || !result.owners) return undefined;

    return {
      ...result.vessels,
      owner: result.owners,
    };
  }

  async getVesselByRegistrationNumber(
    regNumber: string
  ): Promise<(Vessel & { owner: Owner }) | undefined> {
    const [result] = await db
      .select()
      .from(vessels)
      .leftJoin(owners, eq(vessels.ownerId, owners.id))
      .where(eq(vessels.registrationNumber, regNumber));

    if (!result || !result.owners) return undefined;

    return {
      ...result.vessels,
      owner: result.owners,
    };
  }

  async createVessel(insertVessel: InsertVessel): Promise<Vessel> {
    const registrationNumber = await this.generateRegistrationNumber(
      insertVessel.region
    );

    const [vessel] = await db
      .insert(vessels)
      .values({
        ...insertVessel,
        registrationNumber,
      })
      .returning();
    return vessel;
  }

  async updateVessel(
    id: number,
    vesselData: Partial<InsertVessel>
  ): Promise<Vessel | undefined> {
    const [vessel] = await db
      .update(vessels)
      .set(vesselData)
      .where(eq(vessels.id, id))
      .returning();
    return vessel || undefined;
  }

  async getVessels(filters?: {
    region?: string;
    vesselType?: string;
    condition?: string;
    ownerId?: number;
    limit?: number;
    offset?: number;
  }): Promise<(Vessel & { owner: Owner })[]> {
    const conditions = [];
    if (filters?.region) conditions.push(eq(vessels.region, filters.region));
    if (filters?.vesselType)
      conditions.push(eq(vessels.vesselType, filters.vesselType as any));
    if (filters?.condition)
      conditions.push(eq(vessels.vesselCondition, filters.condition as any));
    if (filters?.ownerId) conditions.push(eq(vessels.ownerId, filters.ownerId));

    const baseQuery = db
      .select()
      .from(vessels)
      .leftJoin(owners, eq(vessels.ownerId, owners.id));

    const query =
      conditions.length > 0 ? baseQuery.where(and(...conditions)) : baseQuery;

    const results = await query
      .orderBy(desc(vessels.registrationDate))
      .limit(filters?.limit || 1000)
      .offset(filters?.offset || 0);

    return results.map((result) => ({
      ...result.vessels,
      owner: result.owners!,
    }));
  }

  async searchVessels(query: string): Promise<(Vessel & { owner: Owner })[]> {
    const results = await db
      .select()
      .from(vessels)
      .leftJoin(owners, eq(vessels.ownerId, owners.id))
      .where(
        or(
          like(vessels.registrationNumber, `%${query}%`),
          like(vessels.vesselName, `%${query}%`),
          like(owners.firstName, `%${query}%`),
          like(owners.lastName, `%${query}%`)
        )
      );

    return results.map((result) => ({
      ...result.vessels,
      owner: result.owners!,
    }));
  }

  async getVesselStats(): Promise<{
    totalVessels: number;
    totalOwners: number;
    regionCounts: { region: string; count: number }[];
    typeCounts: { type: string; count: number }[];
    pendingCount: number;
  }> {
    const [totalVesselsResult] = await db
      .select({ count: count() })
      .from(vessels);
    const [totalOwnersResult] = await db
      .select({ count: count() })
      .from(owners);
    const [pendingResult] = await db
      .select({ count: count() })
      .from(vessels)
      .where(eq(vessels.registrationStatus, "pending"));

    const regionCounts = await db
      .select({
        region: vessels.region,
        count: count(),
      })
      .from(vessels)
      .groupBy(vessels.region);

    const typeCounts = await db
      .select({
        type: vessels.vesselType,
        count: count(),
      })
      .from(vessels)
      .groupBy(vessels.vesselType);

    return {
      totalVessels: totalVesselsResult.count,
      totalOwners: totalOwnersResult.count,
      regionCounts: regionCounts.map((r) => ({
        region: r.region,
        count: r.count,
      })),
      typeCounts: typeCounts.map((t) => ({ type: t.type, count: t.count })),
      pendingCount: pendingResult.count,
    };
  }

  async generateRegistrationNumber(region: string): Promise<string> {
    const year = new Date().getFullYear();
    const regionCode = this.getRegionCode(region);

    const [result] = await db
      .select({ count: count() })
      .from(vessels)
      .where(
        and(
          eq(vessels.region, region),
          like(vessels.registrationNumber, `SN-${regionCode}-${year}-%`)
        )
      );

    const nextNumber = (result.count + 1).toString().padStart(6, "0");
    return `SN-${regionCode}-${year}-${nextNumber}`;
  }

  private getRegionCode(region: string): string {
    const codes: { [key: string]: string } = {
      //les regions du Senegal
      Dakar: "DK",
      Thiès: "TH",
      "Saint-Louis": "SL",
      Ziguinchor: "ZG",
      Diourbel: "DB",
      Fatick: "FK",
      Kaolack: "KL",
      Kolda: "KD",
      Louga: "LG",
      Matam: "MT",
      Tambacounda: "TC",
      Kaffrine: "KF",
      Kédougou: "KE",
      Sédhiou: "SD",
    };
    return codes[region] || "XX";
  }
}

export const storage = new DatabaseStorage();
