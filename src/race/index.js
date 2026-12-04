import Phaser from "phaser";
import { createRaceGameConfig } from "./config";
import { BootScene } from "./scenes/BootScene";
import { RaceScene } from "./scenes/RaceScene";
import { UIScene } from "./scenes/UIScene";

function mountRaceShell() {
  const root = document.getElementById("race-canvas-root");
  const status = document.getElementById("race-shell-status");
  if (!root) return;

  const bounds = root.getBoundingClientRect();
  const width = Math.max(Math.floor(bounds.width), 640);
  const height = Math.max(Math.floor(bounds.height), 420);

  const config = createRaceGameConfig(root, width, height);
  config.scene = [BootScene, RaceScene, UIScene];

  if (window.__SNAIL_RACE_GAME__) {
    window.__SNAIL_RACE_GAME__.destroy(true);
  }
  window.__SNAIL_RACE_GAME__ = new Phaser.Game(config);

  if (status) status.textContent = "Phaser shell loaded";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountRaceShell);
} else {
  mountRaceShell();
}
