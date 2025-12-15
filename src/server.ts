import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import app from "./app";
import { initSocket } from "./realtime/socket";

dotenv.config();

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;
const httpServer = http.createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

initSocket(io);
app.set("io", io);

httpServer.listen(port, () => {
  console.log(`Server listening on ${port}`);
});
