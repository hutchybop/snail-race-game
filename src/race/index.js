import Phaser from "phaser";
import { createRaceGameConfig } from "./config";
import { BootScene } from "./scenes/BootScene";
import { RaceScene } from "./scenes/RaceScene";
import { UIScene } from "./scenes/UIScene";
import { readAnimationPayloadFromDom, validateAnimationPayload } from "./payload";

function getRuntimeEnv() {
  const root = document.getElementById("race-contract-root");
  return root?.dataset.runtimeEnv || "development";
}

function isDevelopment() {
  return getRuntimeEnv() !== "production";
}

function showFallback(message) {
  const root = document.getElementById("race-canvas-root");
  const status = document.getElementById("race-shell-status");
  const fallback = document.getElementById("race-payload-fallback");
  const fallbackReason = document.getElementById("race-payload-fallback-reason");
  const retry = document.getElementById("race-payload-retry");

  if (window.__SNAIL_RACE_GAME__) {
    window.__SNAIL_RACE_GAME__.destroy(true);
    window.__SNAIL_RACE_GAME__ = null;
  }

  if (root) root.classList.add("d-none");
  if (status) status.textContent = "Race data unavailable";
  if (fallback) fallback.classList.remove("d-none");
  if (fallbackReason) {
    fallbackReason.textContent = message;
    fallbackReason.classList.remove("d-none");
  }
  if (retry) {
    retry.onclick = () => {
      window.location.reload();
    };
  }
}

function getRaceScene() {
  return window.__SNAIL_RACE_GAME__?.scene?.keys?.RaceScene || null;
}

function playUiClickIfReady() {
  const raceScene = getRaceScene();
  raceScene?.playUiClick?.();
}

function setPlayPauseButtonState(button, isPaused) {
  if (!button) return;
  button.classList.toggle("race-control-btn--play", isPaused);
  button.classList.toggle("race-control-btn--pause", !isPaused);
  button.textContent = isPaused ? "▶" : "⏸";
  button.setAttribute("aria-label", isPaused ? "Start race playback" : "Pause race playback");
  button.setAttribute("title", isPaused ? "Start" : "Pause");
}

function wireRaceControls() {
  const playPauseButton = document.getElementById("race-control-playpause");
  const replayButton = document.getElementById("race-control-replay");
  const nextForm = document.getElementById("race-control-next-form");

  setPlayPauseButtonState(playPauseButton, true);

  const syncPlayPauseFromScene = () => {
    const raceScene = getRaceScene();
    const isPaused = raceScene?.isRacePaused?.();
    if (typeof isPaused === "boolean") {
      setPlayPauseButtonState(playPauseButton, isPaused);
      return true;
    }
    return false;
  };

  if (!syncPlayPauseFromScene()) {
    let attempts = 0;
    const trySync = () => {
      attempts += 1;
      if (syncPlayPauseFromScene() || attempts > 120) return;
      window.requestAnimationFrame(trySync);
    };
    window.requestAnimationFrame(trySync);
  }

  if (playPauseButton) {
    playPauseButton.onclick = () => {
      playUiClickIfReady();
      const raceScene = getRaceScene();
      if (!raceScene) return;
      const isPaused = raceScene.togglePause?.();
      if (typeof isPaused === "boolean") {
        setPlayPauseButtonState(playPauseButton, isPaused);
      } else {
        syncPlayPauseFromScene();
      }
    };
  }

  if (window.__SNAIL_RACE_SPACE_HANDLER__) {
    document.removeEventListener("keydown", window.__SNAIL_RACE_SPACE_HANDLER__);
  }
  window.__SNAIL_RACE_SPACE_HANDLER__ = (event) => {
    if (event.code !== "Space") return;
    if (event.repeat) return;
    event.preventDefault();
    playPauseButton?.click();
  };
  document.addEventListener("keydown", window.__SNAIL_RACE_SPACE_HANDLER__);

  if (window.__SNAIL_RACE_R_HANDLER__) {
    document.removeEventListener("keydown", window.__SNAIL_RACE_R_HANDLER__);
  }
  window.__SNAIL_RACE_R_HANDLER__ = (event) => {
    if (event.code !== "KeyR") return;
    if (event.repeat) return;
    event.preventDefault();
    replayButton?.click();
  };
  document.addEventListener("keydown", window.__SNAIL_RACE_R_HANDLER__);

  if (replayButton) {
    replayButton.onclick = () => {
      playUiClickIfReady();
      const raceScene = getRaceScene();
      const isPaused = raceScene?.restartRace?.();
      if (typeof isPaused === "boolean") {
        setPlayPauseButtonState(playPauseButton, isPaused);
      } else {
        setPlayPauseButtonState(playPauseButton, true);
      }
    };
  }

  if (nextForm) {
    nextForm.onsubmit = () => {
      playUiClickIfReady();
      const raceScene = getRaceScene();
      if (raceScene) {
        raceScene.stopRace?.();
      }
      setPlayPauseButtonState(playPauseButton, true);
    };
  }
}

function mountRaceShell(payload) {
  const root = document.getElementById("race-canvas-root");
  const status = document.getElementById("race-shell-status");
  if (!root) return;

  const bounds = root.getBoundingClientRect();
  const width = Math.max(Math.floor(bounds.width), 640);
  const height = Math.max(Math.floor(bounds.height), 420);

  const config = createRaceGameConfig(root, width, height);
  config.scene = [BootScene, RaceScene, UIScene];

  window.__SNAIL_RACE_ANIMATION_PAYLOAD__ = payload;

  if (window.__SNAIL_RACE_GAME__) {
    window.__SNAIL_RACE_GAME__.destroy(true);
  }
  window.__SNAIL_RACE_GAME__ = new Phaser.Game(config);
  wireRaceControls();

  if (status) status.textContent = "Phaser shell loaded";
}

function initRacePage() {
  const { payload, parseError } = readAnimationPayloadFromDom();
  if (parseError) {
    if (isDevelopment()) console.error("[race payload] parse error", parseError);
    showFallback("Race data is missing or unreadable. Please try again.");
    return;
  }

  if (isDevelopment()) {
    console.log("[race payload] full payload", payload);
  }

  const validation = validateAnimationPayload(payload);
  if (!validation.isValid) {
    if (isDevelopment()) {
      console.error("[race payload] validation errors", validation.errors);
    }
    showFallback("Race data failed validation. Please try again.");
    return;
  }

  mountRaceShell(payload);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initRacePage);
} else {
  initRacePage();
}
