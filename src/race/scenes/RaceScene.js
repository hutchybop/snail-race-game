import Phaser from "phaser";

export class RaceScene extends Phaser.Scene {
  constructor() {
    super("RaceScene");
    this.trackGraphics = null;
    this.titleText = null;
  }

  create() {
    this.trackGraphics = this.add.graphics();
    this.drawShellTrack();
    this.scale.on("resize", this.drawShellTrack, this);
  }

  drawShellTrack() {
    const { width, height } = this.scale;
    const laneCount = 8;
    const top = height * 0.18;
    const bottom = height * 0.86;
    const left = width * 0.08;
    const right = width * 0.92;
    const laneGap = (bottom - top) / laneCount;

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
    this.trackGraphics.fillRoundedRect(width * 0.5 - 230, height * 0.06, 460, 44, 18);
    if (!this.titleText) {
      this.titleText = this.add
        .text(width * 0.5, height * 0.06 + 22, "Phaser Shell Ready (Phase 1)", {
          fontFamily: "Ubuntu, Arial, sans-serif",
          fontSize: "22px",
          color: "#1f2937",
        })
        .setOrigin(0.5);
    } else {
      this.titleText.setPosition(width * 0.5, height * 0.06 + 22);
    }
  }
}
