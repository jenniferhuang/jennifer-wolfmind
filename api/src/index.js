import http from "node:http";
import { createGameStore } from "./game.js";
import { createServer } from "./server.js";

const port = Number(process.env.PORT ?? 8080);
const store = createGameStore({ dataFile: process.env.WOLFMIND_DATA_FILE });
const server = http.createServer(createServer({ store }));

server.listen(port, "0.0.0.0", () => {
  console.log(`Jennifer-WolfMind API listening on ${port}`);
});
