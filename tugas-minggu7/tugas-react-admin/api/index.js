import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import jsonServer from "json-server";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cwdDb = path.join(process.cwd(), "db");
const dbDir = fs.existsSync(cwdDb) ? cwdDb : path.join(__dirname, "..", "db");

const dbData = {};
fs.readdirSync(dbDir)
  .filter((file) => file.endsWith(".json"))
  .forEach((file) => {
    const key = path.basename(file, ".json");
    dbData[key] = JSON.parse(
      fs.readFileSync(path.join(dbDir, file), "utf-8")
    );
  });

const server = jsonServer.create();
const middlewares = jsonServer.defaults();
const router = jsonServer.router(dbData);

server.use(middlewares);
server.use(
  jsonServer.rewriter({
    "/api/*": "/$1",
  })
);
server.use(router);

export default server;