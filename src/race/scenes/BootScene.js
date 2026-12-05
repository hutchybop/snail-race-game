import Phaser from "phaser";
import { PILOT_FALLBACK_VARIANT_KEY, getTrackPackByVariantKey } from "../assets/track-manifest";
import { getTrackVariantKey } from "../assets/track-keys";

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
    this.variantKey = getTrackVariantKey(this.bootPayload);
    this.trackPack = getTrackPackByVariantKey(this.variantKey);
    if (!this.trackPack) {
      const fallbackPack = getTrackPackByVariantKey(PILOT_FALLBACK_VARIANT_KEY);
      if (!fallbackPack) {
        this.trackError = `No handcrafted track pack found for variant "${this.variantKey}".`;
        return;
      }

      this.trackPack = fallbackPack;
      this.trackWarning = `Variant "${this.variantKey}" is not authored yet. Using pilot fallback "${PILOT_FALLBACK_VARIANT_KEY}".`;
    }

    this.cacheKeys = {
      lanes: `track:lanes:${this.variantKey}`,
      background: `track:bg:${this.variantKey}`,
      track: `track:surface:${this.variantKey}`,
      fx: `track:fx:${this.variantKey}`,
    };

    this.load.json(this.cacheKeys.lanes, this.trackPack.lanesPath);
    if (this.trackPack.backgroundImagePath) {
      this.load.image(this.cacheKeys.background, this.trackPack.backgroundImagePath);
    }
    if (this.trackPack.trackImagePath) {
      this.load.image(this.cacheKeys.track, this.trackPack.trackImagePath);
    }
    if (this.trackPack.fxImagePath) {
      this.load.image(this.cacheKeys.fx, this.trackPack.fxImagePath);
    }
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
