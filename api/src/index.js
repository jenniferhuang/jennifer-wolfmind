import http from "node:http";
import { createServer } from "./server.js";

const port = Number(process.env.PORT ?? 8080);
const server = http.createServer(createServer());

server.listen(port, "0.0.0.0", () => {
  console.log(`Jennifer-WolfMind API listening on ${port}`);
});

