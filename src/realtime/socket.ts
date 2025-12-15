import { Server } from "socket.io";
import { redis } from "../config/redis";

export function initSocket(io: Server) {
  io.on("connection", (socket) => {
    let city: string | null = null;
    socket.on("join_city", (c: string) => {
      if (city) socket.leave(`city:${city}`);
      city = c;
      socket.join(`city:${c}`);
    });
    socket.on("driver:update", (payload) => {
      const room = city ? `city:${city}` : undefined;
      if (room) io.to(room).emit("driver_location", payload);
      else io.emit("driver_location", payload);
    });
    socket.on("driver:heartbeat", async (payload: { driver_id: number }) => {
      try {
        if (redis.isOpen)
          await redis.set(`driver:${payload.driver_id}:online`, "1", {
            EX: 60,
          });
      } catch {}
    });
  });
}
