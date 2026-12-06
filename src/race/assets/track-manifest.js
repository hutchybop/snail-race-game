function createTrackPack({ variantKey, name, imageFileName, trackImagePath = null, fxImagePath = null }) {
  const [courseSlug, conditionSlug] = String(variantKey || "").split("__");
  if (!courseSlug || !conditionSlug) {
    throw new Error(`Invalid track variant key "${variantKey}" in TRACK_MANIFEST.`);
  }

  const basePath = `/assets/race/tracks/${courseSlug}/${conditionSlug}`;
  return {
    name,
    lanesPath: `${basePath}/lanes.json`,
    backgroundImagePath: `${basePath}/${imageFileName}`,
    trackImagePath,
    fxImagePath,
  };
}

export const TRACK_MANIFEST = {
  "sunbaked-patio-sprint__dry-flat": createTrackPack({
    variantKey: "sunbaked-patio-sprint__dry-flat",
    name: "Sunbaked Patio Sprint / Dry + Flat (Golden Pilot)",
    imageFileName: "sunbaked-patio-sprint__dry-flat.png",
  }),
  "sunbaked-patio-sprint__rain-puddles": createTrackPack({
    variantKey: "sunbaked-patio-sprint__rain-puddles",
    name: "Sunbaked Patio Sprint / Rain + Puddles",
    imageFileName: "sunbaked-patio-sprint__rain-puddles.png",
  }),
  "sunbaked-patio-sprint__windy-uneven": createTrackPack({
    variantKey: "sunbaked-patio-sprint__windy-uneven",
    name: "Sunbaked Patio Sprint / Windy + Uneven",
    imageFileName: "sunbaked-patio-sprint__windy-uneven.png",
  }),
  "sunbaked-patio-sprint__dry-loose": createTrackPack({
    variantKey: "sunbaked-patio-sprint__dry-loose",
    name: "Sunbaked Patio Sprint / Dry + Loose",
    imageFileName: "sunbaked-patio-sprint__dry-loose.png",
  }),
  "sunbaked-patio-sprint__windy-puddles": createTrackPack({
    variantKey: "sunbaked-patio-sprint__windy-puddles",
    name: "Sunbaked Patio Sprint / Windy + Puddles",
    imageFileName: "sunbaked-patio-sprint__windy-puddles.png",
  }),
  "sunbaked-patio-sprint__rain-uneven": createTrackPack({
    variantKey: "sunbaked-patio-sprint__rain-uneven",
    name: "Sunbaked Patio Sprint / Rain + Uneven",
    imageFileName: "sunbaked-patio-sprint__rain-uneven.png",
  }),
  "clover-meadow-dash__dry-flat": createTrackPack({
    variantKey: "clover-meadow-dash__dry-flat",
    name: "Clover Meadow Dash / Dry + Flat (Provisional Lanes)",
    imageFileName: "clover-meadow-dash__dry-flat.png",
  }),
  "clover-meadow-dash__rain-puddles": createTrackPack({
    variantKey: "clover-meadow-dash__rain-puddles",
    name: "Clover Meadow Dash / Rain + Puddles (Provisional Lanes)",
    imageFileName: "clover-meadow-dash__rain-puddles.png",
  }),
  "clover-meadow-dash__windy-uneven": createTrackPack({
    variantKey: "clover-meadow-dash__windy-uneven",
    name: "Clover Meadow Dash / Windy + Uneven (Provisional Lanes)",
    imageFileName: "clover-meadow-dash__windy-uneven.png",
  }),
  "clover-meadow-dash__dry-loose": createTrackPack({
    variantKey: "clover-meadow-dash__dry-loose",
    name: "Clover Meadow Dash / Dry + Loose (Provisional Lanes)",
    imageFileName: "clover-meadow-dash__dry-loose.png",
  }),
  "clover-meadow-dash__windy-puddles": createTrackPack({
    variantKey: "clover-meadow-dash__windy-puddles",
    name: "Clover Meadow Dash / Windy + Puddles (Provisional Lanes)",
    imageFileName: "clover-meadow-dash__windy-puddles.png",
  }),
  "clover-meadow-dash__rain-uneven": createTrackPack({
    variantKey: "clover-meadow-dash__rain-uneven",
    name: "Clover Meadow Dash / Rain + Uneven (Provisional Lanes)",
    imageFileName: "clover-meadow-dash__rain-uneven.png",
  }),
  "mossy-garden-switchbacks__dry-flat": createTrackPack({
    variantKey: "mossy-garden-switchbacks__dry-flat",
    name: "Mossy Garden Switchbacks / Dry + Flat (Provisional Lanes)",
    imageFileName: "mossy-garden-switchbacks__dry-flat.png",
  }),
  "mossy-garden-switchbacks__rain-puddles": createTrackPack({
    variantKey: "mossy-garden-switchbacks__rain-puddles",
    name: "Mossy Garden Switchbacks / Rain + Puddles (Provisional Lanes)",
    imageFileName: "mossy-garden-switchbacks__rain-puddles.png",
  }),
  "mossy-garden-switchbacks__windy-uneven": createTrackPack({
    variantKey: "mossy-garden-switchbacks__windy-uneven",
    name: "Mossy Garden Switchbacks / Windy + Uneven (Provisional Lanes)",
    imageFileName: "mossy-garden-switchbacks__windy-uneven.png",
  }),
  "mossy-garden-switchbacks__dry-loose": createTrackPack({
    variantKey: "mossy-garden-switchbacks__dry-loose",
    name: "Mossy Garden Switchbacks / Dry + Loose (Provisional Lanes)",
    imageFileName: "mossy-garden-switchbacks__dry-loose.png",
  }),
  "mossy-garden-switchbacks__windy-puddles": createTrackPack({
    variantKey: "mossy-garden-switchbacks__windy-puddles",
    name: "Mossy Garden Switchbacks / Windy + Puddles (Provisional Lanes)",
    imageFileName: "mossy-garden-switchbacks__windy-puddles.png",
  }),
  "mossy-garden-switchbacks__rain-uneven": createTrackPack({
    variantKey: "mossy-garden-switchbacks__rain-uneven",
    name: "Mossy Garden Switchbacks / Rain + Uneven (Provisional Lanes)",
    imageFileName: "mossy-garden-switchbacks__rain-uneven.png",
  }),
  "damp-compost-circuit__dry-flat": createTrackPack({
    variantKey: "damp-compost-circuit__dry-flat",
    name: "Damp Compost Circuit / Dry + Flat (Provisional Lanes)",
    imageFileName: "damp-compost-circuit__dry-flat.png",
  }),
  "damp-compost-circuit__rain-puddles": createTrackPack({
    variantKey: "damp-compost-circuit__rain-puddles",
    name: "Damp Compost Circuit / Rain + Puddles (Provisional Lanes)",
    imageFileName: "damp-compost-circuit__rain-puddles.png",
  }),
  "damp-compost-circuit__windy-uneven": createTrackPack({
    variantKey: "damp-compost-circuit__windy-uneven",
    name: "Damp Compost Circuit / Windy + Uneven (Provisional Lanes)",
    imageFileName: "damp-compost-circuit__windy-uneven.png",
  }),
  "damp-compost-circuit__dry-loose": createTrackPack({
    variantKey: "damp-compost-circuit__dry-loose",
    name: "Damp Compost Circuit / Dry + Loose (Provisional Lanes)",
    imageFileName: "damp-compost-circuit__dry-loose.png",
  }),
  "damp-compost-circuit__windy-puddles": createTrackPack({
    variantKey: "damp-compost-circuit__windy-puddles",
    name: "Damp Compost Circuit / Windy + Puddles (Provisional Lanes)",
    imageFileName: "damp-compost-circuit__windy-puddles.png",
  }),
  "damp-compost-circuit__rain-uneven": createTrackPack({
    variantKey: "damp-compost-circuit__rain-uneven",
    name: "Damp Compost Circuit / Rain + Uneven (Provisional Lanes)",
    imageFileName: "damp-compost-circuit__rain-uneven.png",
  }),
  "swamp-hollow-bog__dry-flat": createTrackPack({
    variantKey: "swamp-hollow-bog__dry-flat",
    name: "Swamp Hollow Bog / Dry + Flat (Provisional Lanes)",
    imageFileName: "swamp-hollow-bog__dry-flat.png",
  }),
  "swamp-hollow-bog__rain-puddles": createTrackPack({
    variantKey: "swamp-hollow-bog__rain-puddles",
    name: "Swamp Hollow Bog / Rain + Puddles (Provisional Lanes)",
    imageFileName: "swamp-hollow-bog__rain-puddles.png",
  }),
  "swamp-hollow-bog__windy-uneven": createTrackPack({
    variantKey: "swamp-hollow-bog__windy-uneven",
    name: "Swamp Hollow Bog / Windy + Uneven (Provisional Lanes)",
    imageFileName: "swamp-hollow-bog__windy-uneven.png",
  }),
  "swamp-hollow-bog__dry-loose": createTrackPack({
    variantKey: "swamp-hollow-bog__dry-loose",
    name: "Swamp Hollow Bog / Dry + Loose (Provisional Lanes)",
    imageFileName: "swamp-hollow-bog__dry-loose.png",
  }),
  "swamp-hollow-bog__windy-puddles": createTrackPack({
    variantKey: "swamp-hollow-bog__windy-puddles",
    name: "Swamp Hollow Bog / Windy + Puddles (Provisional Lanes)",
    imageFileName: "swamp-hollow-bog__windy-puddles.png",
  }),
  "swamp-hollow-bog__rain-uneven": createTrackPack({
    variantKey: "swamp-hollow-bog__rain-uneven",
    name: "Swamp Hollow Bog / Rain + Uneven (Provisional Lanes)",
    imageFileName: "swamp-hollow-bog__rain-uneven.png",
  }),
  "terracotta-hairpin-loop__dry-flat": createTrackPack({
    variantKey: "terracotta-hairpin-loop__dry-flat",
    name: "Terracotta Hairpin Loop / Dry + Flat (Provisional Lanes)",
    imageFileName: "terracotta-hairpin-loop__dry-flat.png",
  }),
  "terracotta-hairpin-loop__rain-puddles": createTrackPack({
    variantKey: "terracotta-hairpin-loop__rain-puddles",
    name: "Terracotta Hairpin Loop / Rain + Puddles (Provisional Lanes)",
    imageFileName: "terracotta-hairpin-loop__rain-puddles.png",
  }),
  "terracotta-hairpin-loop__windy-uneven": createTrackPack({
    variantKey: "terracotta-hairpin-loop__windy-uneven",
    name: "Terracotta Hairpin Loop / Windy + Uneven (Provisional Lanes)",
    imageFileName: "terracotta-hairpin-loop__windy-uneven.png",
  }),
  "terracotta-hairpin-loop__dry-loose": createTrackPack({
    variantKey: "terracotta-hairpin-loop__dry-loose",
    name: "Terracotta Hairpin Loop / Dry + Loose (Provisional Lanes)",
    imageFileName: "terracotta-hairpin-loop__dry-loose.png",
  }),
  "terracotta-hairpin-loop__windy-puddles": createTrackPack({
    variantKey: "terracotta-hairpin-loop__windy-puddles",
    name: "Terracotta Hairpin Loop / Windy + Puddles (Provisional Lanes)",
    imageFileName: "terracotta-hairpin-loop__windy-puddles.png",
  }),
  "terracotta-hairpin-loop__rain-uneven": createTrackPack({
    variantKey: "terracotta-hairpin-loop__rain-uneven",
    name: "Terracotta Hairpin Loop / Rain + Uneven (Provisional Lanes)",
    imageFileName: "terracotta-hairpin-loop__rain-uneven.png",
  }),
};

export function getTrackPackByVariantKey(variantKey) {
  if (typeof variantKey !== "string" || !variantKey) return null;
  return TRACK_MANIFEST[variantKey] || null;
}
