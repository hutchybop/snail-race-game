// Local design preview: use the real race view and bundle with frozen route payloads.
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const express = require("express");

const root = path.resolve(__dirname, "../../..");
const fixtures = new Map([
  ["short", require("./short.json")],
  ["medium", require("./medium.json")],
  ["long", require("./long.json")],
]);
const app = express();
const extraCourses = new Map([
  ["clover", "Clover Meadow Dash"],
  ["mossy", "Mossy Garden Switchbacks"],
  ["damp", "Damp Compost Circuit"],
]);
let baselineBundle;

// Runs only in the fixture view, before the normal bundle bootstraps.
function configureRenderer(renderer) {
  if (renderer === "canvas") window.FORCE_CANVAS = true;
  if (renderer === "auto-failure") {
    // Feature detection still gets a real context. Only an extension required
    // by the renderer is withheld, after WebGL has been chosen by AUTO.
    const getExtension = WebGLRenderingContext.prototype.getExtension;
    WebGLRenderingContext.prototype.getExtension = function (name) {
      if (name === "ANGLE_instanced_arrays") return null;
      return getExtension.call(this, name);
    };
  }
}

app.set("view engine", "ejs");
app.set("views", path.join(root, "views"));
app.use(express.static(path.join(root, "public")));

app.get("/phaser3-race.js", (_req, res) => {
  baselineBundle ??= execFileSync("git", ["show", "44fad1f:public/build/race.bundle.js"], {
    cwd: root,
    maxBuffer: 16 * 1024 * 1024,
  });
  res.type("js").send(baselineBundle);
});

app.get("/interrupted-asset", (_req, res) => res.destroy());

app.get("/race/:distance", (req, res, next) => {
  const { engine, renderer, missing, failure, course, invalid } = req.query;
  const payload = structuredClone(fixtures.get(req.params.distance));
  if (!payload) return res.sendStatus(404);

  if (extraCourses.has(course)) {
    payload.course.name = extraCourses.get(course);
    payload.conditions.labels.weather = "Dry";
    payload.conditions.labels.obstacle = "Flat";
  }
  if (invalid === "1") {
    const [entrant] = payload.snails;
    payload.snails = [entrant];
    payload.outcome.placements = payload.outcome.placements.filter(({ snailId }) => snailId === entrant.id);
    payload.finishPlan = payload.finishPlan.filter(({ snailId }) => snailId === entrant.id);
  }
  if (missing === "snail") payload.snails[0].assets.imagePath = "/missing-snail.png";

  res.render("race", {
    title: "Race | Snail Race",
    css_page: "gameplay",
    raceNumber: payload.raceNumber,
    animationPayloadJson: JSON.stringify(payload).replace(/</g, "\\u003c"),
    runtimeEnv: "production",
  }, (error, rendered) => {
    if (error) return next(error);
    const bootstrap = [];
    if (["canvas", "auto-failure"].includes(renderer)) {
      bootstrap.push(`(${configureRenderer})(${JSON.stringify(renderer)});`);
    }
    const assetSuffix = new Map([
      ["track", /tracks\/.*\.png$/],
      ["lanes", /\/lanes\.json$/],
      ["audio", /\/ui-click\.wav$/],
      ["winner-audio", /\/race-winner\/04\.mp3$/],
    ]).get(missing);
    if (assetSuffix) {
      const target = failure === "transport" ? "/interrupted-asset" : `/missing-${missing}`;
      bootstrap.push(`
        window.assetFailureAttempts = [];
        const open = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function (method, url, ...args) {
          if (!${assetSuffix}.test(url)) return open.call(this, method, url, ...args);
          window.assetFailureAttempts.push(Math.round(performance.now()));
          return open.call(this, method, ${JSON.stringify(target)}, ...args);
        };
      `);
    }
    const bundle = engine === "3" ? "/phaser3-race.js" : "/build/race.bundle.js";
    const script = `${bootstrap.length ? `<script>${bootstrap.join("\n")}</script>` : ""}
      <script src="${bundle}" defer></script>`;
    res.send(rendered.replace('<script src="/build/race.bundle.js" defer></script>', () => script));
  });
});

app.post("/race/next", (_req, res) => {
  res.status(405).send("Fixture preview only. Use the live app to check Results.");
});

app.listen(30102, "127.0.0.1", () => {
  console.log("Race fixtures: http://127.0.0.1:30102/race/{short,medium,long}");
});
