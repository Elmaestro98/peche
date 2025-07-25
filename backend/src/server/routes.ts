import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { mongoStorage } from "./mongodb-storage";
import { type InsertOwner, type InsertVessel } from "../shared/mongodb-shema";

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Owner routes
  (app as any).get("/api/owners", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { search } = req.query;
      let owners;

      if (search && typeof search === "string") {
        owners = await mongoStorage.searchOwners(search);
      } else {
        owners = await mongoStorage.searchOwners(""); // Get all owners for now
      }

      res.json(owners);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Erreur lors de la récupération des propriétaires" });
    }
  });

  // Owner creation route
  (app as any).post("/api/owners", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const validatedData = req.body as InsertOwner;

      // Check if owner with this national ID already exists
      if (validatedData.nationalId) {
        const existingOwner = await mongoStorage.getOwnerByNationalId(
          validatedData.nationalId
        );
        if (existingOwner) {
          return res.status(400).json({
            message: "Un propriétaire avec ce numéro d'identité existe déjà",
          });
        }
      }

      const owner = await mongoStorage.createOwner(validatedData);
      res.status(201).json(owner);
    } catch (error: any) {
      console.error("Error creating owner:", error);
      res
        .status(500)
        .json({ message: "Erreur lors de la création du propriétaire" });
    }
  });

  // Get owner by ID route
  (app as any).get("/api/owners/:id", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const id = req.params.id;
      const owner = await mongoStorage.getOwner(id);

      if (!owner) {
        return res.status(404).json({ message: "Propriétaire non trouvé" });
      }

      res.json(owner);
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Erreur lors de la récupération du propriétaire" });
    }
  });

  // Vessel routes - SPECIFIC ROUTES FIRST, then parameterized routes

  // Get all vessels (with filters and search)
  (app as any).get("/api/vessels", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { region, vesselType, condition, search, limit, offset } =
        req.query;

      let vessels;

      if (search && typeof search === "string") {
        vessels = await mongoStorage.searchVessels(search);
      } else {
        const filters: any = {};
        if (region && typeof region === "string") filters.region = region;
        if (vesselType && typeof vesselType === "string")
          filters.vesselType = vesselType;
        if (condition && typeof condition === "string")
          filters.condition = condition;
        if (limit && typeof limit === "string") filters.limit = parseInt(limit);
        if (offset && typeof offset === "string")
          filters.offset = parseInt(offset);

        vessels = await mongoStorage.getVessels(filters);
      }

      res.json(vessels);
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Erreur lors de la récupération des pirogues" });
    }
  });

  // Vessel creation route
  (app as any).post("/api/vessels", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const validatedData = req.body as InsertVessel;

      const vessel = await mongoStorage.createVessel(validatedData);
      res.status(201).json(vessel);
    } catch (error: any) {
      console.error("Error creating vessel:", error);
      res
        .status(500)
        .json({ message: "Erreur lors de l'enregistrement de la pirogue" });
    }
  });

  // Get vessel by registration number route - SPECIFIC ROUTE BEFORE /:id
  (app as any).get("/api/vessels/registration", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { regNumber } = req.query;

      if (!regNumber || typeof regNumber !== "string") {
        return res
          .status(400)
          .json({ message: "Numéro d'enregistrement requis" });
      }

      const vessel = await mongoStorage.getVesselByRegistrationNumber(
        regNumber
      );

      if (!vessel) {
        return res.status(404).json({ message: "Pirogue non trouvée" });
      }

      res.json(vessel);
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Erreur lors de la récupération de la pirogue" });
    }
  });

  // Registration number generation preview - SPECIFIC ROUTE BEFORE /:id
  (app as any).post(
    "/api/vessels/preview-registration",
    async (req: any, res: any) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);

      try {
        const { region } = req.body;
        if (!region) {
          return res.status(400).json({ message: "Région requise" });
        }

        const registrationNumber =
          await mongoStorage.generateRegistrationNumber(region);
        res.json({ registrationNumber });
      } catch (error: any) {
        res.status(500).json({
          message: "Erreur lors de la génération du numéro d'enregistrement",
        });
      }
    }
  );

  // Statistics route
  (app as any).get("/api/stats", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const stats = await mongoStorage.getVesselStats();
      res.json(stats);
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Erreur lors de la récupération des statistiques" });
    }
  });

  // Get vessel by ID route - PARAMETERIZED ROUTE LAST
  (app as any).get("/api/vessels/:id", async (req: any, res: any) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const id = req.params.id;
      const vessel = await mongoStorage.getVessel(id);

      if (!vessel) {
        return res.status(404).json({ message: "Pirogue non trouvée" });
      }

      res.json(vessel);
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Erreur lors de la récupération de la pirogue" });
    }
  });

  const server = createServer(app);
  return server;
}
