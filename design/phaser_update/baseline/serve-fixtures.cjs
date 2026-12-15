// Local design preview: use the real race view and bundle with frozen route payloads.
const path = require("node:path");
const express = require("express");

const root = path.resolve(__dirname, "../../..");
const fixtures = new Map([
  ["short", require("./short.json")],
  ["medium", require("./medium.json")],
  ["long", require("./long.json")],
]);
const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(root, "views"));
app.use(express.static(path.join(root, "public")));

app.get("/race/:distance", (req, res) => {
  const payload = fixtures.get(req.params.distance);
  if (!payload) return res.sendStatus(404);

  res.render("race", {
    title: "Race | Snail Race",
    css_page: "gameplay",
    raceNumber: payload.raceNumber,
    animationPayloadJson: JSON.stringify(payload).replace(/</g, "\\u003c"),
    runtimeEnv: "production",
  });
});

app.post("/race/next", (_req, res) => {
  res.status(405).send("Fixture preview only. Use the live app to check Results.");
});

app.listen(30102, "127.0.0.1", () => {
  console.log("Race fixtures: http://127.0.0.1:30102/race/{short,medium,long}");
});
