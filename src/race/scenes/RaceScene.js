import Phaser from "phaser";
import { buildMotionTimeline, getProgressAt } from "../systems/motion-model";

export class RaceScene extends Phaser.Scene {
  constructor() {
    super("RaceScene");
    this.trackGraphics = null;
    this.titleText = null;
    this.trackBounds = null;
    this.motionTimeline = null;
    this.snailSprites = [];
    this.isPaused = false;
    this.raceClockMs = 0;
    this.lastTickTime = 0;
  }

  create() {
    this.payload = window.__SNAIL_RACE_ANIMATION_PAYLOAD__;
    this.motionTimeline = buildMotionTimeline(this.payload);
    this.trackGraphics = this.add.graphics();
    this.drawShellTrack();
    this.createSnailMarkers();
    this.scale.on("resize", this.drawShellTrack, this);
    this.scale.on("resize", this.layoutSnailMarkers, this);
    this.input.keyboard?.on("keydown-R", this.restartRace, this);
    this.input.keyboard?.on("keydown-SPACE", this.togglePause, this);
  }

  drawShellTrack() {
    const { width, height } = this.scale;
    const laneCount = Math.max(this.payload?.snails?.length || 0, 3);
    const top = height * 0.18;
    const bottom = height * 0.86;
    const left = width * 0.08;
    const right = width * 0.92;
    const laneGap = (bottom - top) / laneCount;
    this.trackBounds = { top, bottom, left, right, laneGap, laneCount };

    this.trackGraphics.clear();

    this.trackGraphics.fillStyle(0x68a357, 1);
    this.trackGraphics.fillRect(0, height * 0.62, width, height * 0.38);

    this.trackGraphics.fillStyle(0x7d5f3a, 1);
    this.trackGraphics.fillRoundedRect(left, top, right - left, bottom - top, 22);

    this.trackGraphics.lineStyle(2, 0xf5f1d5, 0.75);
    for (let i = 1; i < laneCount; i += 1) {
      const y = top + laneGap * i;
      this.trackGraphics.lineBetween(left + 12, y, right - 12, y);
    }

    this.trackGraphics.lineStyle(4, 0xffffff, 1);
    this.trackGraphics.lineBetween(left + 14, top + 6, left + 14, bottom - 6);
    this.trackGraphics.lineBetween(right - 14, top + 6, right - 14, bottom - 6);

    this.trackGraphics.fillStyle(0xffffff, 0.95);
    this.trackGraphics.fillRoundedRect(width * 0.5 - 260, height * 0.06, 520, 44, 18);
    if (!this.titleText) {
      this.titleText = this.add
        .text(width * 0.5, height * 0.06 + 22, `Race ${this.payload.raceNumber} • Phase 3 Motion Live`, {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "20px",
          color: "#1f2937",
        })
        .setOrigin(0.5);
    } else {
      this.titleText.setPosition(width * 0.5, height * 0.06 + 22);
    }
  }

  createSnailMarkers() {
    const snailById = new Map(this.payload.snails.map((snail) => [snail.id, snail]));
    this.snailSprites = this.motionTimeline.snails.map((timelineEntry) => {
      const snail = snailById.get(timelineEntry.snailId);
      const container = this.add.container(0, 0);
      const body = this.add.ellipse(0, 0, 36, 24, 0x8b5cf6, 1).setStrokeStyle(2, 0x1f2937, 0.75);
      const shell = this.add.circle(-6, 0, 8, 0xf59e0b, 1).setStrokeStyle(2, 0x7c2d12, 0.6);
      const label = this.add
        .text(0, -20, `${snail.raceNumber}`, {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "12px",
          color: "#111827",
          backgroundColor: "#ffffffcc",
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5);
      container.add([body, shell, label]);

      return {
        snailId: timelineEntry.snailId,
        lane: timelineEntry.lane,
        sprite: container,
        keyframes: timelineEntry.keyframes,
      };
    });

    this.layoutSnailMarkers();
  }

  layoutSnailMarkers() {
    if (!this.trackBounds) return;
    const { left, right, top, laneGap } = this.trackBounds;
    const startX = left + 26;
    this.snailSprites.forEach((entry) => {
      const laneIndex = Math.max(0, entry.lane - 1);
      const y = top + laneGap * (laneIndex + 0.5);
      entry.sprite.setPosition(startX, y);
      entry.sprite.setScale(Math.max(0.8, Math.min(1.1, (right - left) / 860)));
    });
  }

  togglePause() {
    this.isPaused = !this.isPaused;
  }

  restartRace() {
    this.raceClockMs = 0;
    this.lastTickTime = 0;
    this.isPaused = false;
    this.renderRaceAt(0);
  }

  renderRaceAt(elapsedMs) {
    if (!this.trackBounds) return;
    const { left, right, top, laneGap } = this.trackBounds;
    const startX = left + 26;
    const finishX = right - 26;

    this.snailSprites.forEach((entry) => {
      const progress = getProgressAt(entry.keyframes, elapsedMs);
      const laneIndex = Math.max(0, entry.lane - 1);
      const yBase = top + laneGap * (laneIndex + 0.5);
      const wobble = Math.sin((elapsedMs / 120) * Math.PI * 2 + laneIndex) * 1.5;
      const x = Phaser.Math.Linear(startX, finishX, progress);
      entry.sprite.setPosition(x, yBase + wobble);
      entry.sprite.setRotation((Math.sin((elapsedMs / 220) * Math.PI * 2 + laneIndex) * Math.PI) / 120);
    });
  }

  update(time) {
    if (!this.lastTickTime) {
      this.lastTickTime = time;
      this.renderRaceAt(this.raceClockMs);
      return;
    }

    const deltaMs = Math.max(0, time - this.lastTickTime);
    this.lastTickTime = time;
    if (!this.isPaused) {
      this.raceClockMs = Math.min(this.motionTimeline.durationMs, this.raceClockMs + deltaMs);
    }

    this.renderRaceAt(this.raceClockMs);
  }
}
