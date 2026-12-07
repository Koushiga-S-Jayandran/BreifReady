import express from "express";
import fs from "node:fs";
import path from "node:path";

const app = express();
const port = Number(process.env.PORT) || 3000;
const distDir = path.resolve(import.meta.dirname, "dist");

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
} else {
  app.use((_req, res) => {
    res.status(503).send("Application build not found. Run npm run build first.");
  });
}

app.listen(port, "0.0.0.0", () => {
  console.log(`BriefReady server listening on http://0.0.0.0:${port}`);
});
