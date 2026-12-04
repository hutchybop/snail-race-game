// Load local .env values in development only.
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

// External imports
const express = require("express");
const path = require("node:path");
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate");

// Local imports
const home = require("./controllers/home");
const ExpressError = require("./utils/ExpressError");
const { errorHandler } = require("./utils/errorHandler");

const app = express();

// Build Atlas connection string (shared convention used by app + seed scripts).
const dbName = "snailRace";
const dbUrl = [
  "mongodb+srv://hutch:",
  encodeURIComponent(process.env.MONGODB || ""),
  "@hutchybop.kpiymrr.mongodb.net/",
  dbName,
  "?retryWrites=true&w=majority&appName=hutchyBop",
].join("");

// Use EJS Mate layouts and the project's standard views/public directories.
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Main game flow routes for the single shared host game document.
app.get("/", home.index);
app.post("/game/start", home.startGame);
app.get("/betting", home.betting);
app.post("/betting/next", home.bettingNext);
app.get("/auction", home.auction);
app.post("/auction/next", home.auctionNext);
app.get("/auction/result", home.auctionResult);
app.post("/auction/result/next", home.auctionResultNext);
app.get("/race", home.race);
app.post("/race/next", home.raceNext);
app.get("/results", home.results);
app.post("/results/next", home.resultsNext);
app.get("/finished", home.finished);
app.get("/health", home.health);

// Send unknown URLs through the shared error page.
app.use((req, res, next) => {
  next(new ExpressError("Page Not Found", 404));
});
app.use(errorHandler);

// Start the local web server after MongoDB is connected.
async function startServer() {
  if (!process.env.MONGODB) {
    throw new Error("Set MONGODB in your .env file before starting the app.");
  }

  await mongoose.connect(dbUrl);
  console.log("Database connected");

  const port = 3010;
  app.listen(port, "127.0.0.1", () => {
    console.log(`Server running at http://127.0.0.1:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the app:", error.message);
  process.exitCode = 1;
});
