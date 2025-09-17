import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { prisma } from "./config/db";
import { isAuthenticated } from "./middlewares/isAuthenticated";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.post("/risky-areas", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { lat, lng, radius } = req.body;

    if (!lat || !lng) return res.status(400).send("Missing coordinates");

    const radiusInMeters = Number(radius) || 2000;

    const nearbyAreas = await prisma.$queryRaw`
  SELECT *
  FROM (
    SELECT 
      id,
      name,
      description,
      latitude,
      longitude,
      (6371000 * acos(
        cos(radians(${Number(lat)})) *
        cos(radians(latitude)) *
        cos(radians(longitude) - radians(${Number(lng)})) +
        sin(radians(${Number(lat)})) *
        sin(radians(latitude))
      )) AS distance
    FROM risky_areas
  ) AS subquery
  WHERE distance <= ${radiusInMeters}
  ORDER BY distance ASC;
`;

    res.json(nearbyAreas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
