import Phaser from "phaser";
import { queueTrackPackPreload, resolveTrackRuntimeAssets } from "../assets/track-runtime";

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
    });
  }
}
