import { getTrackVariantKey } from "./track-keys";
import { getTrackPackByVariantKey } from "./track-manifest";

const hasText = (value) => typeof value === "string" && value.trim().length > 0;

function sanitizeCacheKey(value) {
  return String(value || "unknown")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildTrackCacheKeys(variantKey) {
  const safeKey = sanitizeCacheKey(variantKey) || "unknown";
  return {
    lanes: `track:lanes:${safeKey}`,
    background: `track:bg:${safeKey}`,
    track: `track:surface:${safeKey}`,
    fx: `track:fx:${safeKey}`,
  };
}

function getTrackPackValidationError(variantKey, trackPack) {
  if (!trackPack) {
    return `No authored track assets found for variant "${variantKey}".`;
  }
  if (!hasText(trackPack.lanesPath)) {
    return `Track pack for "${variantKey}" is missing a valid lanesPath.`;
  }
  return null;
}

export function resolveTrackRuntimeAssets(payload) {
  const variantKey = getTrackVariantKey(payload);
  const trackPack = getTrackPackByVariantKey(variantKey);
  const trackError = getTrackPackValidationError(variantKey, trackPack);

  return {
    variantKey,
    trackPack,
    trackError,
    trackWarning: null,
    cacheKeys: buildTrackCacheKeys(variantKey),
  };
}

export function queueTrackPackPreload(scene, resolvedTrackAssets) {
  if (!scene || !resolvedTrackAssets || resolvedTrackAssets.trackError || !resolvedTrackAssets.trackPack) return;

  const { trackPack, cacheKeys } = resolvedTrackAssets;
  scene.load.json(cacheKeys.lanes, trackPack.lanesPath);
  if (trackPack.backgroundImagePath) {
    scene.load.image(cacheKeys.background, trackPack.backgroundImagePath);
  }
  if (trackPack.trackImagePath) {
    scene.load.image(cacheKeys.track, trackPack.trackImagePath);
  }
  if (trackPack.fxImagePath) {
    scene.load.image(cacheKeys.fx, trackPack.fxImagePath);
  }
}
