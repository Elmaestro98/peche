import { apiRequest } from "./queryClient";

// Types
export interface Owner {
  _id: string;
  firstName: string;
  lastName: string;
  nationalId?: string;
  phone?: string;
  email?: string;
  address?: string;
  region?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vessel {
  _id: string;
  registrationNumber: string;
  name?: string;
  ownerId: string;
  owner?: Owner;
  vesselType: string;
  condition: string;
  region: string;
  length?: number;
  width?: number;
  enginePower?: number;
  registrationDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface VesselStats {
  totalVessels: number;
  vesselsByRegion: { region: string; count: number }[];
  vesselsByType: { vesselType: string; count: number }[];
  vesselsByCondition: { condition: string; count: number }[];
  registrationTrend: { month: string; count: number }[];
}

export interface User {
  _id: string;
  username: string;
  role: "admin" | "agent" | "supervisor";
  region?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Authentication API
export const authAPI = {
  login: async (credentials: {
    username: string;
    password: string;
  }): Promise<User> => {
    const response = await apiRequest("POST", "/api/login", credentials);
    if (!response.ok) {
      throw new Error("Login failed");
    }
    return response.json();
  },

  logout: async (): Promise<void> => {
    const response = await apiRequest("POST", "/api/logout");
    if (!response.ok) {
      throw new Error("Logout failed");
    }
  },

  getCurrentUser: async (): Promise<User | null> => {
    const response = await apiRequest("GET", "/api/user");
    if (response.status === 401) {
      return null;
    }
    if (!response.ok) {
      throw new Error("Failed to get user");
    }
    return response.json();
  },
};

// Owners API
export const ownersAPI = {
  getAll: async (search?: string): Promise<Owner[]> => {
    const url = search
      ? `/api/owners?search=${encodeURIComponent(search)}`
      : "/api/owners";
    const response = await apiRequest("GET", url);
    if (!response.ok) {
      throw new Error("Failed to fetch owners");
    }
    return response.json();
  },

  getById: async (id: string): Promise<Owner> => {
    const response = await apiRequest("GET", `/api/owners/${id}`);
    if (!response.ok) {
      throw new Error("Failed to fetch owner");
    }
    return response.json();
  },

  create: async (
    ownerData: Omit<Owner, "_id" | "createdAt" | "updatedAt">
  ): Promise<Owner> => {
    const response = await apiRequest("POST", "/api/owners", ownerData);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create owner");
    }
    return response.json();
  },
};

// Vessels API
export const vesselsAPI = {
  getAll: async (filters?: {
    region?: string;
    vesselType?: string;
    condition?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<Vessel[]> => {
    const params = new URLSearchParams();
    if (filters?.region) params.append("region", filters.region);
    if (filters?.vesselType) params.append("vesselType", filters.vesselType);
    if (filters?.condition) params.append("condition", filters.condition);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.offset) params.append("offset", filters.offset.toString());

    const url = `/api/vessels${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    const response = await apiRequest("GET", url);
    if (!response.ok) {
      throw new Error("Failed to fetch vessels");
    }
    return response.json();
  },

  getById: async (id: string): Promise<Vessel> => {
    const response = await apiRequest("GET", `/api/vessels/${id}`);
    if (!response.ok) {
      throw new Error("Failed to fetch vessel");
    }
    return response.json();
  },

  getByRegistration: async (regNumber: string): Promise<Vessel> => {
    const response = await apiRequest(
      "GET",
      `/api/vessels/registration?regNumber=${encodeURIComponent(regNumber)}`
    );
    if (!response.ok) {
      throw new Error("Failed to fetch vessel");
    }
    return response.json();
  },

  create: async (
    vesselData: Omit<
      Vessel,
      | "_id"
      | "registrationNumber"
      | "registrationDate"
      | "createdAt"
      | "updatedAt"
    >
  ): Promise<Vessel> => {
    const response = await apiRequest("POST", "/api/vessels", vesselData);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create vessel");
    }
    return response.json();
  },

  previewRegistration: async (
    region: string
  ): Promise<{ registrationNumber: string }> => {
    const response = await apiRequest(
      "POST",
      "/api/vessels/preview-registration",
      { region }
    );
    if (!response.ok) {
      throw new Error("Failed to generate registration number");
    }
    return response.json();
  },
};

// Statistics API
export const statsAPI = {
  getVesselStats: async (): Promise<VesselStats> => {
    const response = await apiRequest("GET", "/api/stats");
    if (!response.ok) {
      throw new Error("Failed to fetch statistics");
    }
    return response.json();
  },
};
