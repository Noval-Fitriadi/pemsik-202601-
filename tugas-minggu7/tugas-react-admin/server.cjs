const fs = require("fs");
const path = require("path");
const jsonServer = require("json-server");

const server = jsonServer.create();
const middlewares = jsonServer.defaults();
const dbDir = path.join(__dirname, "db");

const dbData = {};
fs.readdirSync(dbDir)
  .filter((file) => file.endsWith(".json"))
  .forEach((file) => {
    const key = path.basename(file, ".json");
    const content = JSON.parse(
      fs.readFileSync(path.join(dbDir, file), "utf-8")
    );
    dbData[key] = content;
  });

const router = jsonServer.router(dbData);

server.use(middlewares);
server.use(router);

const PORT = process.env.PORT || 3001;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`JSON Server berjalan di port ${PORT}`);
});