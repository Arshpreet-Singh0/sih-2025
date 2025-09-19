import WebSocket, { WebSocketServer } from "ws";
import dotenv from "dotenv";
dotenv.config();
import jwt from "jsonwebtoken";
import { prisma } from "./config/db";

const JWT_SECRET = process.env.JWT_SECRET!;

const wss = new WebSocketServer({ port: 8081 });

interface User {
  ws: WebSocket;
  userId: string;
  role?: string;
}

let users: User[] = [];
let police: User[] = [];

interface JwtPayload {
  userId: string;
  role?: string;
}

function checkUser(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch (e) {
    return null;
  }
}

wss.on("connection", function connection(ws, request) {
  const url = request.url;
  if (!url) return;

  const queryParams = new URLSearchParams(url.split("?")[1]);
  const token = queryParams.get("token") || "";
  const decode = checkUser(token);

  if (!decode || !decode.userId) {
    ws.close();
    return;
  }

  if (decode?.role === "police") {
    console.log("Adding police:", decode.userId);
    police.push({ userId: decode.userId, ws, role: "police" });
  } else {
    console.log("Adding user:", decode.userId);
    users.push({ userId: decode.userId, ws, role: "user" });
  }
  console.log(
    "Current police array:",
    police.map((p) => p.userId)
  );

  ws.on("message", async function message(data) {
    try {
      const parsedData = JSON.parse(data as unknown as string);
      console.log(parsedData);

      // -------------------- EMERGENCY --------------------
      if (parsedData.type === "emergency") {
        // const u = users.find((x) => x.ws === ws);
        // if (!u) return;

        // Fetch user + their active tourist passes
        const user = await prisma.user.findUnique({
          where: { id: Number(decode.userId) },
        });

        console.log(user);

        const alert = {
          //   userId: u?.userId,
          name: user?.name,
          email: user?.email,
          lat: parsedData.lat,
          lng: parsedData.lng,
          time: new Date(),
        };

        console.log(police);

        // Broadcast alert to all police
        police.forEach((p) => {
          p.ws.send(JSON.stringify({ type: "emergency-alert", data: alert }));
        });
      }

      // -------------------- LEAVE ROOM --------------------
      if (parsedData.type === "leave_room") {
        users = users.filter((u) => u.ws !== ws);
        police = police.filter((p) => p.ws !== ws);
        ws.close();
      }

      // -------------------- CHAT --------------------
      if (parsedData.type === "chat") {
        const { roomId, message } = parsedData;
        console.log(`Chat message in room ${roomId}: ${message}`);
        // Broadcast to other users in the same room (implement your room logic)
      }
    } catch (err) {
      console.error("Error handling WebSocket message:", err);
    }
  });

  ws.on("close", () => {
    // Cleanup disconnected users/police
    users = users.filter((u) => u.ws !== ws);
    police = police.filter((p) => p.ws !== ws);
  });
});

console.log("WebSocket server running on ws://localhost:8081");
