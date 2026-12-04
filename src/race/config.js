import Phaser from "phaser";

export function createRaceGameConfig(parent, width, height) {
  return {
    type: Phaser.AUTO,
    parent,
    width,
    height,
    backgroundColor: "#8fd3ff",
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [],
    render: {
      antialias: true,
      pixelArt: false,
    },
  };
}
