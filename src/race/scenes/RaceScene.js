import Phaser from "phaser";
import { buildMotionTimeline, getProgressAt } from "../systems/motion-model";
import { computeTrackCameraFit } from "../systems/camera-fit";

const TRACK_COLORS = {
  infield: 0x7dbb7a,
  surface: 0x2f3a43,
  laneLine: 0xd9dee3,
  curb: 0xffffff,
  start: 0xffffff,
  finish: 0xffe082,
};

// Source art is authored "head-up"; tangent rotation is right-facing at 0 rad.
const SNAIL_ART_FORWARD_OFFSET_RAD = Math.PI / 2;
const SNAIL_WIDTH_TO_LANE_RATIO = 1.6;
const SNAIL_SCALE_MIN = 0.12;
const SNAIL_SCALE_MAX = 1.0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const CAMERA_FIT_OPTIONS = {
  mode: "fill",
  paddingPx: 0,
};

const isPoint = (value) =>
  value &&
  typeof value === "object" &&
  Number.isFinite(value.x) &&
  Number.isFinite(value.y);

function getBoundsFromPoints(points, padding = 0) {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  points.forEach((point) => {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  });

  return {
    minX: minX - padding,
    minY: minY - padding,
    maxX: maxX + padding,
    maxY: maxY + padding,
  };
}

function lerpPoint(a, b, t) {
  return new Phaser.Math.Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
}

function createLoopPath(points) {
  const cumulative = [0];
  for (let i = 0; i < points.length; i += 1) {
    const current = points[i];
    const next = points[(i + 1) % points.length];
    cumulative.push(cumulative[cumulative.length - 1] + Phaser.Math.Distance.BetweenPoints(current, next));
  }
  const totalLength = cumulative[cumulative.length - 1] || 1;

  const getPointAtDistance = (distance) => {
    const wrapped = ((distance % totalLength) + totalLength) % totalLength;
    let segmentIndex = 0;
    while (segmentIndex < points.length && cumulative[segmentIndex + 1] < wrapped) {
      segmentIndex += 1;
    }
    const start = points[segmentIndex];
    const end = points[(segmentIndex + 1) % points.length];
    const segmentStart = cumulative[segmentIndex];
    const segmentEnd = cumulative[segmentIndex + 1];
    const segmentLength = Math.max(segmentEnd - segmentStart, 1e-6);
    const t = (wrapped - segmentStart) / segmentLength;
    return lerpPoint(start, end, t);
  };

  return {
    points,
    getPoint(t) {
      return getPointAtDistance(t * totalLength);
    },
    getTangent(t) {
      const delta = Math.max(totalLength * 0.002, 0.5);
      const before = getPointAtDistance(t * totalLength - delta);
      const after = getPointAtDistance(t * totalLength + delta);
      const tangent = after.subtract(before);
      if (tangent.lengthSq() < 1e-6) return new Phaser.Math.Vector2(1, 0);
      return tangent.normalize();
    },
    draw(graphics, sampleCount = 220) {
      let previous = this.getPoint(0);
      for (let i = 1; i <= sampleCount; i += 1) {
        const point = this.getPoint(i / sampleCount);
        graphics.lineBetween(previous.x, previous.y, point.x, point.y);
        previous = point;
      }
    },
  };
}

function mapPoint(point, transform) {
  return new Phaser.Math.Vector2(
    transform.offsetX + (point.x - transform.sourceMinX) * transform.scaleX,
    transform.offsetY + (point.y - transform.sourceMinY) * transform.scaleY
  );
}

function buildTrackLayoutFromAuthoredLanes(lanesData, viewport) {
  const fit = computeTrackCameraFit(lanesData, viewport, CAMERA_FIT_OPTIONS);
  const transform = fit.transform;
  if (!transform) return null;

  const laneCurves = lanesData.lanes.map((lane, laneIndex) => {
    const mappedPoints = lane.points.map((point) => mapPoint(point, transform));
    return {
      lane: lane.lane || laneIndex + 1,
      laneIndex,
      points: mappedPoints,
      curve: createLoopPath(mappedPoints),
    };
  });

  const allLanePoints = laneCurves.flatMap((lane) => lane.points);
  const bounds = getBoundsFromPoints(allLanePoints, 8);

  const parseLine = (line) => {
    if (!line || !isPoint(line.a) || !isPoint(line.b)) return null;
    return {
      a: mapPoint(line.a, transform),
      b: mapPoint(line.b, transform),
    };
  };

  const startLine = parseLine(lanesData.startLine);
  const finishLine = parseLine(lanesData.finishLine);

  let laneWidth = 16 * transform.scale;
  if (laneCurves.length > 1) {
    const laneA = laneCurves[0].points;
    const laneB = laneCurves[1].points;
    const count = Math.min(laneA.length, laneB.length);
    const spacingSamples = [];
    for (let i = 0; i < count; i += Math.max(1, Math.floor(count / 12))) {
      spacingSamples.push(Phaser.Math.Distance.BetweenPoints(laneA[i], laneB[i]));
    }
    const sum = spacingSamples.reduce((acc, value) => acc + value, 0);
    laneWidth = spacingSamples.length ? sum / spacingSamples.length : laneWidth;
  }

  return {
    laneCount: laneCurves.length,
    laneWidth,
    bounds,
    transform,
    renderFrame: fit.renderFrame,
    laneCurves,
    startLine,
    finishLine,
  };
}

export class RaceScene extends Phaser.Scene {
  constructor() {
    super("RaceScene");
    this.trackGraphics = null;
    this.titleText = null;
    this.subtitleText = null;
    this.trackLayout = null;
    this.motionTimeline = null;
    this.snailSprites = [];
    this.isPaused = false;
    this.raceClockMs = 0;
    this.lastTickTime = 0;
    this.variantKey = "";
    this.trackPack = null;
    this.trackError = null;
    this.trackWarning = null;
    this.cacheKeys = null;
    this.backgroundSprite = null;
    this.trackSprite = null;
    this.fxSprite = null;
    this.errorTitleText = null;
    this.errorBodyText = null;
  }

  create(data) {
    this.payload = window.__SNAIL_RACE_ANIMATION_PAYLOAD__;
    this.motionTimeline = buildMotionTimeline(this.payload);
    this.variantKey = data?.variantKey || "unknown";
    this.trackPack = data?.trackPack || null;
    this.trackError = data?.trackError || null;
    this.trackWarning = data?.trackWarning || null;
    this.cacheKeys = data?.cacheKeys || null;
    this.trackGraphics = this.add.graphics();
    this.resolveTrackLayout();
    this.drawRaceSurface();
    this.createSnailMarkers();
    this.scale.on("resize", this.handleResize, this);
    this.input.keyboard?.on("keydown-R", this.restartRace, this);
    this.input.keyboard?.on("keydown-SPACE", this.togglePause, this);
  }

  handleResize() {
    this.resolveTrackLayout();
    this.drawRaceSurface();
    this.layoutSnailMarkers();
  }

  resolveTrackLayout() {
    if (this.trackError) {
      this.trackLayout = null;
      return;
    }

    const lanesData = this.cacheKeys?.lanes ? this.cache.json.get(this.cacheKeys.lanes) : null;
    if (!lanesData || !Array.isArray(lanesData.lanes) || lanesData.lanes.length < 3) {
      this.trackError = `Invalid or missing lanes.json for variant "${this.variantKey}".`;
      this.trackLayout = null;
      return;
    }

    const laneErrors = [];
    lanesData.lanes.forEach((lane, index) => {
      if (!Array.isArray(lane.points) || lane.points.length < 8) {
        laneErrors.push(`lane ${index + 1} must have at least 8 points`);
      }
    });

    if (laneErrors.length) {
      this.trackError = `Lane data errors for "${this.variantKey}": ${laneErrors.join(", ")}`;
      this.trackLayout = null;
      return;
    }

    const { width, height } = this.scale;
    this.trackLayout = buildTrackLayoutFromAuthoredLanes(lanesData, { width, height });
    if (!this.trackLayout) {
      this.trackError = `Unable to compute camera fit for variant "${this.variantKey}".`;
    }
  }

  ensureSurfaceSprites() {
    const { width, height } = this.scale;
    const frame = this.trackLayout?.renderFrame || null;
    const upsert = (spriteRef, textureKey, depth) => {
      if (!textureKey || !this.textures.exists(textureKey)) {
        if (spriteRef) spriteRef.destroy();
        return null;
      }
      const sprite = spriteRef || this.add.image(0, 0, textureKey);
      sprite.setDepth(depth);
      if (frame) {
        sprite.setPosition(frame.x + frame.width / 2, frame.y + frame.height / 2);
        sprite.setDisplaySize(frame.width, frame.height);
      } else {
        sprite.setPosition(width / 2, height / 2);
        sprite.setDisplaySize(width, height);
      }
      return sprite;
    };

    this.backgroundSprite = upsert(this.backgroundSprite, this.cacheKeys?.background, -30);
    this.trackSprite = upsert(this.trackSprite, this.cacheKeys?.track, -20);
    this.fxSprite = upsert(this.fxSprite, this.cacheKeys?.fx, -10);
  }

  drawRaceSurface() {
    const { width, height } = this.scale;
    this.ensureSurfaceSprites();
    this.trackGraphics.clear();

    if (!this.backgroundSprite) {
      this.trackGraphics.fillStyle(TRACK_COLORS.infield, 1);
      this.trackGraphics.fillRect(0, 0, width, height);
    }

    if (!this.trackLayout) {
      if (this.errorTitleText) this.errorTitleText.destroy();
      if (this.errorBodyText) this.errorBodyText.destroy();
      this.trackGraphics.fillStyle(0x111827, 0.85);
      this.trackGraphics.fillRoundedRect(width * 0.5 - 340, height * 0.5 - 60, 680, 120, 14);
      this.trackGraphics.lineStyle(2, 0xef4444, 0.9);
      this.trackGraphics.strokeRoundedRect(width * 0.5 - 340, height * 0.5 - 60, 680, 120, 14);
      this.errorTitleText = this.add
        .text(width * 0.5, height * 0.5 - 10, "Track pack unavailable", {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "24px",
          color: "#f9fafb",
        })
        .setOrigin(0.5);
      this.errorBodyText = this.add
        .text(width * 0.5, height * 0.5 + 22, this.trackError || "Unknown track loading error", {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "14px",
          color: "#fca5a5",
          align: "center",
          wordWrap: { width: 620 },
        })
        .setOrigin(0.5);
      return;
    }

    const laneCount = this.trackLayout.laneCount;
    const centerLane = this.trackLayout.laneCurves[Math.floor((laneCount - 1) / 2)]?.curve;
    const surfaceWidth = this.trackLayout.laneWidth * (laneCount + 0.65);
    const usingAuthoredArt = Boolean(this.backgroundSprite || this.trackSprite);
    if (!usingAuthoredArt && centerLane) {
      this.trackGraphics.lineStyle(surfaceWidth, TRACK_COLORS.surface, 1);
      centerLane.draw(this.trackGraphics, 260);
    }

    if (!usingAuthoredArt && this.trackLayout.laneCurves.length >= 2) {
      this.trackGraphics.lineStyle(5, TRACK_COLORS.curb, 0.95);
      this.trackLayout.laneCurves[0].curve.draw(this.trackGraphics, 260);
      this.trackLayout.laneCurves[this.trackLayout.laneCurves.length - 1].curve.draw(this.trackGraphics, 260);
    }

    if (!usingAuthoredArt) {
      this.trackGraphics.lineStyle(2, TRACK_COLORS.laneLine, 0.9);
      for (let i = 1; i < this.trackLayout.laneCurves.length; i += 1) {
        this.trackLayout.laneCurves[i].curve.draw(this.trackGraphics, 220);
      }
    }

    if (!usingAuthoredArt && this.trackLayout.startLine) {
      this.trackGraphics.lineStyle(5, TRACK_COLORS.start, 1);
      this.trackGraphics.lineBetween(
        this.trackLayout.startLine.a.x,
        this.trackLayout.startLine.a.y,
        this.trackLayout.startLine.b.x,
        this.trackLayout.startLine.b.y
      );
    }
    if (!usingAuthoredArt && this.trackLayout.finishLine) {
      this.trackGraphics.lineStyle(4, TRACK_COLORS.finish, 1);
      this.trackGraphics.lineBetween(
        this.trackLayout.finishLine.a.x,
        this.trackLayout.finishLine.a.y,
        this.trackLayout.finishLine.b.x,
        this.trackLayout.finishLine.b.y
      );
    }

    this.trackGraphics.fillStyle(0xffffff, 0.95);
    this.trackGraphics.fillRoundedRect(width * 0.5 - 330, height * 0.04, 660, 64, 18);
    if (!this.titleText) {
      this.titleText = this.add
        .text(width * 0.5, height * 0.04 + 22, `Race ${this.payload.raceNumber} • Handcrafted Track`, {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "19px",
          color: "#1f2937",
        })
        .setOrigin(0.5);
    } else {
      this.titleText.setPosition(width * 0.5, height * 0.04 + 22);
    }

    const subtitle = `${this.payload.course.name} • ${this.variantKey} • authored lanes:${laneCount}`;
    const warningSuffix = this.trackWarning ? ` • ${this.trackWarning}` : "";
    if (!this.subtitleText) {
      this.subtitleText = this.add
        .text(width * 0.5, height * 0.04 + 44, `${subtitle}${warningSuffix}`, {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "13px",
          color: "#374151",
          align: "center",
          wordWrap: { width: 840 },
        })
        .setOrigin(0.5);
    } else {
      this.subtitleText.setText(`${subtitle}${warningSuffix}`);
      this.subtitleText.setPosition(width * 0.5, height * 0.04 + 44);
    }
  }

  createSnailMarkers() {
    if (!this.trackLayout) return;
    const snailById = new Map(this.payload.snails.map((snail) => [snail.id, snail]));
    this.snailSprites = this.motionTimeline.snails.map((timelineEntry) => {
      const snail = snailById.get(timelineEntry.snailId);
      const container = this.add.container(0, 0);
      const spriteKey = snail?.assets?.spriteKey;
      const hasTexture = typeof spriteKey === "string" && this.textures.exists(spriteKey);
      const snailSprite = hasTexture
        ? this.add.image(0, 0, spriteKey).setOrigin(0.5)
        : this.add.ellipse(0, 0, 36, 24, 0x8b5cf6, 1).setStrokeStyle(2, 0x1f2937, 0.75);
      if (!hasTexture) {
        const fallbackShell = this.add.circle(-6, 0, 8, 0xf59e0b, 1).setStrokeStyle(2, 0x7c2d12, 0.6);
        container.add(fallbackShell);
      }
      const label = this.add
        .text(0, -10, `${snail.raceNumber}`, {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "8px",
          fontStyle: "700",
          color: "#111827",
          stroke: "#ffffff",
          strokeThickness: 2,
        })
        .setOrigin(0.5);
      label.setDepth(10);
      container.add([snailSprite, label]);

      return {
        snailId: timelineEntry.snailId,
        lane: timelineEntry.lane,
        sprite: container,
        snailImage: snailSprite,
        label,
        keyframes: timelineEntry.keyframes,
      };
    });

    this.layoutSnailMarkers();
  }

  layoutSnailMarkers() {
    if (!this.trackLayout) return;
    this.snailSprites.forEach((entry) => {
      const laneCurve = this.getLaneCurveFor(entry.lane);
      const startPoint = laneCurve.getPoint(0);
      entry.sprite.setPosition(startPoint.x, startPoint.y);

      const textureFrame = entry.snailImage?.frame;
      const sourceWidth = textureFrame?.realWidth || textureFrame?.width || 64;
      const targetWidth = this.trackLayout.laneWidth * SNAIL_WIDTH_TO_LANE_RATIO;
      const scale = clamp(targetWidth / sourceWidth, SNAIL_SCALE_MIN, SNAIL_SCALE_MAX);
      entry.snailImage?.setScale(scale);

      const renderedWidth = sourceWidth * scale;
      const labelOffsetY = -(renderedWidth * 0.08);
      entry.label?.setPosition(0, labelOffsetY);
      const labelFontSize = clamp(renderedWidth * 0.22, 8, 14);
      entry.label?.setFontSize(labelFontSize);
      entry.label?.setStroke("#ffffff", clamp(renderedWidth * 0.06, 2, 3));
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
    if (!this.trackLayout) return;

    this.snailSprites.forEach((entry) => {
      const progress = getProgressAt(entry.keyframes, elapsedMs);
      const laneCurve = this.getLaneCurveFor(entry.lane);
      const laneIndex = Phaser.Math.Clamp(entry.lane - 1, 0, this.trackLayout.laneCount - 1);
      const point = laneCurve.getPoint(progress);
      const tangent = laneCurve.getTangent(progress);
      const wobbleNormal = new Phaser.Math.Vector2(-tangent.y, tangent.x).normalize();
      const wobble = Math.sin((elapsedMs / 120) * Math.PI * 2 + laneIndex) * 1.2;
      entry.sprite.setPosition(point.x + wobbleNormal.x * wobble, point.y + wobbleNormal.y * wobble);
      entry.sprite.setRotation(Math.atan2(tangent.y, tangent.x) + SNAIL_ART_FORWARD_OFFSET_RAD);
    });
  }

  getLaneCurveFor(laneNumber) {
    const laneIndex = Phaser.Math.Clamp(laneNumber - 1, 0, this.trackLayout.laneCurves.length - 1);
    return this.trackLayout.laneCurves[laneIndex].curve;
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
