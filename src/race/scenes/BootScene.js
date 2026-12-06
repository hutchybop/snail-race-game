import Phaser from "phaser";
import { queueTrackPackPreload, resolveTrackRuntimeAssets } from "../assets/track-runtime";
import { getPassACommentaryClips } from "../assets/commentary-manifest";
import { getCourseMusicForPayload } from "../assets/course-music-manifest";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
    this.bootPayload = null;
    this.variantKey = "";
    this.trackPack = null;
    this.trackError = null;
    this.trackWarning = null;
    this.cacheKeys = null;
  }

  preload() {
    this.bootPayload = window.__SNAIL_RACE_ANIMATION_PAYLOAD__ || null;
    const resolvedTrackAssets = resolveTrackRuntimeAssets(this.bootPayload);
    this.variantKey = resolvedTrackAssets.variantKey;
    this.trackPack = resolvedTrackAssets.trackPack;
    this.trackError = resolvedTrackAssets.trackError;
    this.trackWarning = resolvedTrackAssets.trackWarning;
    this.cacheKeys = resolvedTrackAssets.cacheKeys;

    queueTrackPackPreload(this, resolvedTrackAssets);
    this.load.audio("ui-click", "/assets/race/effects/ui-click.wav");
    getPassACommentaryClips().forEach((clip) => {
      this.load.audio(clip.key, clip.path);
    });
    const courseMusic = getCourseMusicForPayload(this.bootPayload);
    if (courseMusic) {
      this.load.audio(courseMusic.key, courseMusic.path);
    }

    const snailEntries = Array.isArray(this.bootPayload?.snails) ? this.bootPayload.snails : [];
    const loadedSpriteKeys = new Set();
    snailEntries.forEach((snail) => {
      const spriteKey = snail?.assets?.spriteKey;
      const imagePath = snail?.assets?.imagePath;
      if (
        typeof spriteKey === "string" &&
        spriteKey.trim() &&
        !loadedSpriteKeys.has(spriteKey) &&
        typeof imagePath === "string" &&
        imagePath.trim()
      ) {
        loadedSpriteKeys.add(spriteKey);
        this.load.image(spriteKey, imagePath);
      }
    });
  }

  create() {
    if (this.trackPack && !this.cache.json.exists(this.cacheKeys.lanes)) {
      this.trackError = `Track lane data failed to load for variant "${this.variantKey}".`;
    }

    this.scene.start("RaceScene", {
      variantKey: this.variantKey,
      trackPack: this.trackPack,
      trackError: this.trackError,
      trackWarning: this.trackWarning,
      cacheKeys: this.cacheKeys,
      courseMusic: getCourseMusicForPayload(this.bootPayload),
    });
  }
}
