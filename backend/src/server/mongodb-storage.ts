import session from "express-session";
import {
  User,
  Owner,
  Vessel,
  type IUser,
  type IOwner,
  type IVessel,
  type InsertUser,
  type InsertOwner,
  type InsertVessel,
} from "../shared/mongodb-shema";
import { connectMongoDB } from "./mongodb";

import createMemoryStore from "memorystore";
const MemoryStore = createMemoryStore(session);

export interface IMongoStorage {
  getUser(id: string): Promise<IUserPlain | null>;
  getUserByUsername(username: string): Promise<IUserPlain | null>;
  createUser(user: InsertUser): Promise<IUserPlain>;

  getOwner(id: string): Promise<IOwnerPlain | null>;
  getOwnerByNationalId(nationalId: string): Promise<IOwnerPlain | null>;
  createOwner(owner: InsertOwner): Promise<IOwnerPlain>;
  updateOwner(
    id: string,
    owner: Partial<InsertOwner>
  ): Promise<IOwnerPlain | null>;
  searchOwners(query: string): Promise<IOwnerPlain[]>;

  getVessel(
    id: string
  ): Promise<(IVesselPlain & { owner: IOwnerPlain }) | null>;
  getVesselByRegistrationNumber(
    regNumber: string
  ): Promise<(IVesselPlain & { owner: IOwnerPlain }) | null>;
  createVessel(vessel: InsertVessel): Promise<IVesselPlain>;
  updateVessel(
    id: string,
    vessel: Partial<InsertVessel>
  ): Promise<IVesselPlain | null>;
  getVessels(filters?: {
    region?: string;
    vesselType?: string;
    condition?: string;
    ownerId?: string;
    limit?: number;
    offset?: number;
  }): Promise<(IVesselPlain & { owner: IOwnerPlain })[]>;
  searchVessels(
    query: string
  ): Promise<(IVesselPlain & { owner: IOwnerPlain })[]>;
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

// Define plain interfaces for in-memory data (do not extend Document)
interface IUserPlain {
  _id: string;
  username: string;
  password: string;
  role: "admin" | "agent" | "supervisor";
  region?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface IOwnerPlain {
  _id: string;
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

interface IVesselPlain {
  _id: string;
  registrationNumber: string;
  ownerId: string;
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

// Fonction helper pour créer des données de test avec les bons types
function createMockUser(
  data: Partial<IUserPlain> & { _id: string }
): IUserPlain {
  return {
    username: data.username!,
    password: data.password!,
    role: data.role!,
    region: data.region,
    _id: data._id,
    createdAt: data.createdAt ?? new Date(),
    updatedAt: data.updatedAt ?? new Date(),
  };
}

// Helper function to hash passwords
async function hashPassword(password: string): Promise<string> {
  const { scrypt, randomBytes } = await import("crypto");
  const { promisify } = await import("util");
  const scryptAsync = promisify(scrypt);
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

function createMockOwner(
  data: Partial<IOwnerPlain> & { _id: string }
): IOwnerPlain {
  return {
    nationalId: data.nationalId!,
    firstName: data.firstName!,
    lastName: data.lastName!,
    dateOfBirth: data.dateOfBirth!,
    address: data.address!,
    region: data.region!,
    phoneNumber: data.phoneNumber,
    email: data.email,
    ...data,
    createdAt: data.createdAt ?? new Date(),
    updatedAt: data.updatedAt ?? new Date(),
  };
}

function createMockVessel(
  data: Partial<IVesselPlain> & { _id: string }
): IVesselPlain {
  return {
    registrationNumber: data.registrationNumber!,
    ownerId: data.ownerId!,
    vesselName: data.vesselName!,
    vesselType: data.vesselType!,
    vesselCondition: data.vesselCondition!,
    length: data.length!,
    width: data.width!,
    depth: data.depth!,
    material: data.material!,
    primaryUse: data.primaryUse!,
    region: data.region!,
    gpsLatitude: data.gpsLatitude,
    gpsLongitude: data.gpsLongitude,
    registrationStatus: data.registrationStatus!,
    ...data,
    createdAt: data.createdAt ?? new Date(),
    updatedAt: data.updatedAt ?? new Date(),
  };
}

class MongoStorage implements IMongoStorage {
  public sessionStore: any;
  private inMemoryData = {
    users: [] as IUserPlain[],
    owners: [] as IOwnerPlain[],
    vessels: [] as IVesselPlain[],
  };

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
    this.initializeSampleData().catch(console.error);
    connectMongoDB().catch(() => {
      console.log(
        "MongoDB not available, using in-memory storage for development"
      );
    });
  }
  //les regions du Senegal
  private async initializeSampleData() {
    // Créer un utilisateur de test avec mot de passe hashé
    const hashedPassword = await hashPassword("admin123");
    const testUser = createMockUser({
      _id: "admin123",
      username: "admin",
      password: hashedPassword,
      role: "admin",
      region: "Dakar",
    });
    this.inMemoryData.users.push(testUser);

    // Créer des propriétaires de test
    const sampleOwners: IOwnerPlain[] = [
      createMockOwner({
        _id: "owner1",
        nationalId: "1234567890123",
        firstName: "Amadou",
        lastName: "Diallo",
        dateOfBirth: new Date("1980-01-15"),
        address: "Quartier Medina, Dakar",
        region: "Dakar",
        phoneNumber: "+221701234567",
        email: "amadou.diallo@email.com",
      }),
      createMockOwner({
        _id: "owner2",
        nationalId: "9876543210987",
        firstName: "Fatou",
        lastName: "Ba",
        dateOfBirth: new Date("1985-06-20"),
        address: "Quartier HLM, Saint-Louis",
        region: "Saint-Louis",
        phoneNumber: "+221777654321",
      }),
    ];
    this.inMemoryData.owners.push(...sampleOwners);

    // Créer des bateaux de test
    const sampleVessels: IVesselPlain[] = [
      createMockVessel({
        _id: "vessel1",
        registrationNumber: "SN-DK-2025-0001",
        ownerId: "owner1",
        vesselName: "Yoff Express",
        vesselType: "bateau",
        vesselCondition: "bon",
        length: 12.5,
        width: 3.2,
        depth: 1.8,
        material: "bois",
        primaryUse: "peche",
        region: "Dakar",
        gpsLatitude: 14.6928,
        gpsLongitude: -17.4467,
        registrationStatus: "approved",
      }),
      createMockVessel({
        _id: "vessel2",
        registrationNumber: "SN-SL-2025-0001",
        ownerId: "owner2",
        vesselName: "Saint-Louis Pirogue",
        vesselType: "monoxyle",
        vesselCondition: "moyen",
        length: 8.0,
        width: 2.5,
        depth: 1.2,
        material: "bois",
        primaryUse: "transport",
        region: "Saint-Louis",
        gpsLatitude: 16.0163,
        gpsLongitude: -16.4987,
        registrationStatus: "pending",
      }),
    ];
    this.inMemoryData.vessels.push(...sampleVessels);
  }

  // Implementation des méthodes
  async getUser(id: string): Promise<IUserPlain | null> {
    const user =
      this.inMemoryData.users.find((user) => user._id === id) || null;
    return user;
  }

  async getUserByUsername(username: string): Promise<IUserPlain | null> {
    const user =
      this.inMemoryData.users.find((user) => user.username === username) ||
      null;
    return user;
  }

  async createUser(user: InsertUser): Promise<IUserPlain> {
    const newUser = createMockUser({
      _id: Math.random().toString(36).substr(2, 9),
      ...user,
    });
    this.inMemoryData.users.push(newUser);
    return newUser;
  }

  async getOwner(id: string): Promise<IOwnerPlain | null> {
    const owner =
      this.inMemoryData.owners.find((owner) => owner._id === id) || null;
    return owner;
  }

  async getOwnerByNationalId(nationalId: string): Promise<IOwnerPlain | null> {
    const owner =
      this.inMemoryData.owners.find(
        (owner) => owner.nationalId === nationalId
      ) || null;
    return owner;
  }

  async createOwner(owner: InsertOwner): Promise<IOwnerPlain> {
    const newOwner = createMockOwner({
      _id: Math.random().toString(36).substr(2, 9),
      ...owner,
    });
    this.inMemoryData.owners.push(newOwner);
    return newOwner;
  }

  async updateOwner(
    id: string,
    owner: Partial<InsertOwner>
  ): Promise<IOwnerPlain | null> {
    const index = this.inMemoryData.owners.findIndex((o) => o._id === id);
    if (index === -1) return null;
    this.inMemoryData.owners[index] = {
      ...this.inMemoryData.owners[index],
      ...owner,
      updatedAt: new Date(),
    };
    return this.inMemoryData.owners[index];
  }

  async searchOwners(query: string): Promise<IOwnerPlain[]> {
    const lowerQuery = query.toLowerCase();
    return this.inMemoryData.owners.filter(
      (owner) =>
        owner.firstName.toLowerCase().includes(lowerQuery) ||
        owner.lastName.toLowerCase().includes(lowerQuery) ||
        owner.nationalId.includes(query)
    );
  }

  async getVessel(
    id: string
  ): Promise<(IVesselPlain & { owner: IOwnerPlain }) | null> {
    const vessel = this.inMemoryData.vessels.find((v) => v._id === id);
    if (!vessel) return null;
    const owner = await this.getOwner(vessel.ownerId.toString());
    if (!owner) return null;
    return { ...vessel, owner };
  }

  async getVesselByRegistrationNumber(
    regNumber: string
  ): Promise<(IVesselPlain & { owner: IOwnerPlain }) | null> {
    const vessel = this.inMemoryData.vessels.find(
      (v) => v.registrationNumber === regNumber
    );
    if (!vessel) return null;
    const owner = await this.getOwner(vessel.ownerId.toString());
    if (!owner) return null;
    return { ...vessel, owner };
  }

  async createVessel(vessel: InsertVessel): Promise<IVesselPlain> {
    const newVessel = createMockVessel({
      _id: Math.random().toString(36).substr(2, 9),
      registrationNumber: await this.generateRegistrationNumber(vessel.region),
      ...vessel,
      ownerId: vessel.ownerId.toString(),
    });
    this.inMemoryData.vessels.push(newVessel);
    return newVessel;
  }

  async updateVessel(
    id: string,
    vessel: Partial<InsertVessel>
  ): Promise<IVesselPlain | null> {
    const index = this.inMemoryData.vessels.findIndex((v) => v._id === id);
    if (index === -1) return null;
    this.inMemoryData.vessels[index] = {
      ...this.inMemoryData.vessels[index],
      ...vessel,
      ownerId:
        vessel.ownerId?.toString() || this.inMemoryData.vessels[index].ownerId,
      updatedAt: new Date(),
    };
    return this.inMemoryData.vessels[index];
  }

  async getVessels(filters?: {
    region?: string;
    vesselType?: string;
    condition?: string;
    ownerId?: string;
    limit?: number;
    offset?: number;
  }): Promise<(IVesselPlain & { owner: IOwnerPlain })[]> {
    let filteredVessels = this.inMemoryData.vessels;
    if (filters?.region) {
      filteredVessels = filteredVessels.filter(
        (v) => v.region === filters.region
      );
    }
    if (filters?.vesselType) {
      filteredVessels = filteredVessels.filter(
        (v) => v.vesselType === filters.vesselType
      );
    }
    if (filters?.condition) {
      filteredVessels = filteredVessels.filter(
        (v) => v.vesselCondition === filters.condition
      );
    }
    if (filters?.ownerId) {
      filteredVessels = filteredVessels.filter(
        (v) => v.ownerId === filters.ownerId
      );
    }
    const offset = filters?.offset || 0;
    const limit = filters?.limit || filteredVessels.length;
    const paginatedVessels = filteredVessels.slice(offset, offset + limit);
    const vesselsWithOwners = await Promise.all(
      paginatedVessels.map(async (vessel) => {
        const owner = await this.getOwner(vessel.ownerId.toString());
        if (!owner) return null;
        return { ...vessel, owner };
      })
    );
    return vesselsWithOwners.filter(
      (v): v is IVesselPlain & { owner: IOwnerPlain } => v !== null
    );
  }

  async searchVessels(
    query: string
  ): Promise<(IVesselPlain & { owner: IOwnerPlain })[]> {
    const lowerQuery = query.toLowerCase();
    const filteredVessels = this.inMemoryData.vessels.filter(
      (vessel) =>
        vessel.vesselName.toLowerCase().includes(lowerQuery) ||
        vessel.registrationNumber.toLowerCase().includes(lowerQuery)
    );
    const vesselsWithOwners = await Promise.all(
      filteredVessels.map(async (vessel) => {
        const owner = await this.getOwner(vessel.ownerId.toString());
        if (!owner) return null;
        return { ...vessel, owner };
      })
    );
    return vesselsWithOwners.filter(
      (v): v is IVesselPlain & { owner: IOwnerPlain } => v !== null
    );
  }

  async getVesselStats(): Promise<{
    totalVessels: number;
    totalOwners: number;
    regionCounts: { region: string; count: number }[];
    typeCounts: { type: string; count: number }[];
    pendingCount: number;
  }> {
    const totalVessels = this.inMemoryData.vessels.length;
    const totalOwners = this.inMemoryData.owners.length;
    const pendingCount = this.inMemoryData.vessels.filter(
      (v) => v.registrationStatus === "pending"
    ).length;

    const regionCounts = this.inMemoryData.vessels.reduce((acc, vessel) => {
      const existing = acc.find((item) => item.region === vessel.region);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ region: vessel.region, count: 1 });
      }
      return acc;
    }, [] as { region: string; count: number }[]);

    const typeCounts = this.inMemoryData.vessels.reduce((acc, vessel) => {
      const existing = acc.find((item) => item.type === vessel.vesselType);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ type: vessel.vesselType, count: 1 });
      }
      return acc;
    }, [] as { type: string; count: number }[]);

    return {
      totalVessels,
      totalOwners,
      regionCounts,
      typeCounts,
      pendingCount,
    };
  }

  async generateRegistrationNumber(region: string): Promise<string> {
    const regionCodes: { [key: string]: string } = {
      Dakar: "DK",
      "Saint-Louis": "SL",
      Thiès: "TH",
      Kaolack: "KL",
      Ziguinchor: "ZG",
    };

    const regionCode = regionCodes[region] || "XX";
    const year = new Date().getFullYear();
    const existingNumbers = this.inMemoryData.vessels
      .filter((v) => v.registrationNumber.includes(`SN-${regionCode}-${year}`))
      .map((v) => {
        const parts = v.registrationNumber.split("-");
        return parseInt(parts[3]) || 0;
      });

    const nextNumber =
      existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
    return `SN-${regionCode}-${year}-${nextNumber.toString().padStart(4, "0")}`;
  }
}

export const mongoStorage = new MongoStorage();
