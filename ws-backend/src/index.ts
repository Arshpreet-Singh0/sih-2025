// import WebSocket, { WebSocketServer } from "ws";
// import dotenv from "dotenv";
// dotenv.config();
// import jwt from "jsonwebtoken";
// import { prisma } from "./config/db";

// const JWT_SECRET = process.env.JWT_SECRET!;

// const wss = new WebSocketServer({ port: 8081 });

// interface User {
//   ws: WebSocket;
//   userId: string;
//   role?: string;
// }

// let users: User[] = [];
// let police: User[] = [];

// interface JwtPayload {
//   userId: string;
//   role?: string;
// }

// function checkUser(token: string): JwtPayload | null {
//   try {
//     return jwt.verify(token, JWT_SECRET) as JwtPayload;
//   } catch (e) {
//     return null;
//   }
// }

// wss.on("connection", function connection(ws, request) {
//   const url = request.url;
//   if (!url) return;

//   const queryParams = new URLSearchParams(url.split("?")[1]);
//   const token = queryParams.get("token") || "";
//   const decode = checkUser(token);

//   if (!decode || !decode.userId) {
//     ws.close();
//     return;
//   }

//   if (decode?.role === "police") {
//     console.log("Adding police:", decode.userId);
//     police.push({ userId: decode.userId, ws, role: "police" });
//   } else {
//     console.log("Adding user:", decode.userId);
//     users.push({ userId: decode.userId, ws, role: "user" });
//   }
//   console.log(
//     "Current police array:",
//     police.map((p) => p.userId)
//   );

//   ws.on("message", async function message(data) {
//     try {
//       const parsedData = JSON.parse(data as unknown as string);
//       console.log(parsedData);

//       // -------------------- EMERGENCY --------------------
//       if (parsedData.type === "emergency") {
//         // const u = users.find((x) => x.ws === ws);
//         // if (!u) return;

//         // Fetch user + their active tourist passes
//         const user = await prisma.user.findUnique({
//           where: { id: Number(decode.userId) },
//         });

//         console.log(user);

//         const alert = {
//           //   userId: u?.userId,
//           name: user?.name,
//           email: user?.email,
//           lat: parsedData.lat,
//           lng: parsedData.lng,
//           time: new Date(),
//         };

//         console.log(police);

//         // Broadcast alert to all police
//         police.forEach((p) => {
//           p.ws.send(JSON.stringify({ type: "emergency-alert", data: alert }));
//         });
//       }

//       // -------------------- LEAVE ROOM --------------------
//       if (parsedData.type === "leave_room") {
//         users = users.filter((u) => u.ws !== ws);
//         police = police.filter((p) => p.ws !== ws);
//         ws.close();
//       }

//       // -------------------- CHAT --------------------
//       if (parsedData.type === "chat") {
//         const { roomId, message } = parsedData;
//         console.log(`Chat message in room ${roomId}: ${message}`);
//         // Broadcast to other users in the same room (implement your room logic)
//       }
//     } catch (err) {
//       console.error("Error handling WebSocket message:", err);
//     }
//   });

//   ws.on("close", () => {
//     // Cleanup disconnected users/police
//     users = users.filter((u) => u.ws !== ws);
//     police = police.filter((p) => p.ws !== ws);
//   });
// });

// console.log("WebSocket server running on ws://localhost:8081");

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
  lat?: number;
  lng?: number;
  assignedTcc?: string;
}

interface Tcc {
  ws: WebSocket;
  userId: string;
  role: string;
  lat: number;
  lng: number;
}

let users: User[] = [];
let tcc: Tcc[] = [];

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

// Distance function (Haversine formula)
function getDistance(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function assignNearestTcc(user: User): string | null {
  if (tcc.length === 0 || !user.lat || !user.lng) return null;

  let nearest = tcc[0];
  let minDist = getDistance(user.lat, user.lng, nearest.lat, nearest.lng);

  for (const t of tcc) {
    const dist = getDistance(user.lat, user.lng, t.lat, t.lng);
    if (dist < minDist) {
      nearest = t;
      minDist = dist;
    }
  }

  return nearest.userId;
}

wss.on("connection", function connection(ws, request) {
  const url = request.url;
  if (!url) return;

  const queryParams = new URLSearchParams(url.split("?")[1]);
  const token = queryParams.get("token") || "";
  const lat = parseFloat(queryParams.get("lat") || "0");
  const lng = parseFloat(queryParams.get("lng") || "0");

  const decode = checkUser(token);
  if (!decode || !decode.userId) {
    ws.close();
    return;
  }

  if (decode?.role === "tcc") {
    console.log("Adding TCC:", decode.userId);
    tcc.push({ userId: decode.userId, ws, role: "tcc", lat, lng });
  } else {
    console.log("Adding user:", decode.userId);
    const assignedTcc = assignNearestTcc({ userId: decode.userId, ws, role: "user", lat, lng });

    if(!assignedTcc) return;

    users.push({
      userId: decode.userId,
      ws,
      role: "user",
      lat,
      lng,
      assignedTcc,
    });

    console.log(`User ${decode.userId} assigned to TCC: ${assignedTcc}`);
  }

  ws.on("message", async function message(data) {
    try {
      const parsedData = JSON.parse(data as unknown as string);
      console.log(parsedData);
      

      // -------------------- EMERGENCY --------------------
      if (parsedData.type === "emergency") {
        const user = users.find((x) => x.ws === ws);
        if (!user) return;

        const dbUser = await prisma.user.findUnique({
          where: { id: Number(user.userId) },
        });

        const alert = {
          name: dbUser?.name,
          email: dbUser?.email,
          lat: parsedData.lat,
          lng: parsedData.lng,
          type : parsedData?.emrType,
          time: new Date(),
        };

        // Send only to assigned TCC
        const assignedOfficer = tcc.find((t) => t.userId === user.assignedTcc);
        if (assignedOfficer) {
          assignedOfficer.ws.send(JSON.stringify({ type: "emergency-alert", data: alert }));
        }
      }

      if(parsedData.type=="ack"){
        const userId = parsedData.id;
        const user = users.find((x) => x.userId === userId);

        user?.ws?.send(JSON.stringify({ type: "akg" }));
      }

      // -------------------- LEAVE ROOM --------------------
      if (parsedData.type === "leave_room") {
        users = users.filter((u) => u.ws !== ws);
        tcc = tcc.filter((p) => p.ws !== ws);
        ws.close();
      }
    } catch (err) {
      console.error("Error handling WebSocket message:", err);
    }
  });

  ws.on("close", () => {
    users = users.filter((u) => u.ws !== ws);
    tcc = tcc.filter((p) => p.ws !== ws);
  });
});

console.log("WebSocket server running on ws://localhost:8081");
