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

// MongoDB connection details are supplied through the environment.
const mongoUri = process.env.MONGODB_URI;

// Use EJS Mate layouts and the project's standard views/public directories.
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/favicon.ico", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "favicon", "favicon.ico"));
});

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
  if (!mongoUri) {
    throw new Error("Set MONGODB_URI in your .env file before starting the app.");
  }

  await mongoose.connect(mongoUri);
  console.log("Database connected");

  const port = Number(process.env.PORT) || 3010;
  const host =
    process.env.HOST ||
    (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");

  app.listen(port, host, () => {
    console.log(`Server running at http://${host}:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the app:", error.message);
  process.exitCode = 1;
});
