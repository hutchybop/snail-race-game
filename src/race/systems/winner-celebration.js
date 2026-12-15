import Phaser from "phaser";

const WINNER_HERO_DURATION_MS = 1500;
const WINNER_FINAL_ROTATION_RAD = Phaser.Math.DegToRad(-12);
const WINNER_FINAL_SCALE_MULTIPLIER = 4;
const WINNER_SPIN_TURNS = 1;

// Presents the winner selected by RaceScene. It never advances the race clock.
export class WinnerCelebration {
  constructor(scene) {
    this.scene = scene;
    this.winner = null;
    this.paused = false;
    this.winnerLayout = null;
    this.winnerDimOverlay = null;
    this.winnerPill = null;
    this.finishSequenceTweens = [];
    this.finishSequenceTimers = [];
    this.confettiPieces = [];
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onSceneEnd, this);
    scene.events.once(Phaser.Scenes.Events.DESTROY, this.onSceneEnd, this);
  }

  get active() {
    return this.winner !== null;
  }

  onSceneEnd() {
    this.clear();
    const { events } = this.scene;
    events.off(Phaser.Scenes.Events.SHUTDOWN, this.onSceneEnd, this);
    events.off(Phaser.Scenes.Events.DESTROY, this.onSceneEnd, this);
  }

  resize() {
    const { width, height } = this.scene.scale;
    this.winnerDimOverlay?.setPosition(width / 2, height / 2).setSize(width, height);
    this.layoutWinnerPresentation();
  }

  layoutWinnerPresentation() {
    if (!this.winnerLayout) return;
    const { width, height } = this.scene.scale;
    const { x, y, pillY } = this.winnerLayout;
    this.winner.setPosition(width * x, height * y);
    this.winnerPill?.setPosition(width * 0.5, height * pillY);
  }

  trackFinishTween(tween) {
    if (tween) this.finishSequenceTweens.push(tween);
    return tween;
  }

  trackFinishTimer(timer) {
    if (timer) this.finishSequenceTimers.push(timer);
    return timer;
  }

  setPaused(shouldPause) {
    this.paused = shouldPause;
    this.finishSequenceTweens.forEach((tween) => {
      if (!tween) return;
      if (shouldPause) tween.pause();
      else tween.resume();
    });
    this.finishSequenceTimers.forEach((timer) => {
      if (timer) timer.paused = shouldPause;
    });
  }

  clear() {
    this.finishSequenceTweens.forEach((tween) => tween?.remove?.());
    this.finishSequenceTweens = [];
    this.finishSequenceTimers.forEach((timer) => timer?.remove?.());
    this.finishSequenceTimers = [];
    this.confettiPieces.forEach((piece) => piece?.destroy?.());
    this.confettiPieces = [];
    if (this.winnerPill) {
      this.winnerPill.destroy(true);
      this.winnerPill = null;
    }
    if (this.winnerDimOverlay) {
      this.winnerDimOverlay.destroy();
      this.winnerDimOverlay = null;
    }
    this.winner = null;
    this.winnerLayout = null;
    this.paused = false;
  }

  launchConfettiBurst(pieceCount = 80) {
    const palette = [0xff4d6d, 0xffbe0b, 0x3ad29f, 0x4cc9f0, 0xb517f2, 0xffffff];
    const { width, height } = this.scene.scale;
    for (let i = 0; i < pieceCount; i += 1) {
      const size = Phaser.Math.Between(5, 11);
      const piece = this.scene.add
        .rectangle(
          Phaser.Math.Between(-80, width + 80),
          Phaser.Math.Between(-120, -20),
          size,
          Phaser.Math.Between(3, 7),
          Phaser.Utils.Array.GetRandom(palette)
        )
        .setDepth(310)
        .setAlpha(0.95);
      piece.setRotation(Phaser.Math.FloatBetween(-0.4, 0.4));
      this.confettiPieces.push(piece);
      this.trackFinishTween(
        this.scene.tweens.add({
          targets: piece,
          y: height + Phaser.Math.Between(50, 180),
          x: piece.x + Phaser.Math.Between(-140, 140),
          angle: Phaser.Math.Between(-540, 540),
          alpha: { from: 0.95, to: 0.5 },
          duration: Phaser.Math.Between(1900, 2900),
          ease: "Quad.easeIn",
          onComplete: () => {
            piece.destroy();
          },
        })
      );
    }
  }

  start(winner, winnerName) {
    this.winner = winner;
    this.paused = false;

    const { width, height } = this.scene.scale;
    this.winnerDimOverlay = this.scene.add
      .rectangle(width / 2, height / 2, width, height, 0x000000)
      .setAlpha(0)
      .setDepth(240);
    this.trackFinishTween(
      this.scene.tweens.add({
        targets: this.winnerDimOverlay,
        alpha: 0.38,
        duration: 260,
        ease: "Quad.easeOut",
      })
    );

    winner.setDepth(300);
    const winnerScaleStart = winner.scaleX || 1;
    const currentRotation = winner.rotation || 0;
    let normalizedDeltaToFinal = Phaser.Math.Angle.Wrap(WINNER_FINAL_ROTATION_RAD - currentRotation);
    if (normalizedDeltaToFinal < 0) {
      normalizedDeltaToFinal += Phaser.Math.TAU;
    }
    const winnerSpinTarget =
      currentRotation + Phaser.Math.TAU * WINNER_SPIN_TURNS + normalizedDeltaToFinal;
    // Keep the flight and pill in viewport fractions so resize can place them
    // at their current tween progress, even while the sequence is paused.
    const startX = winner.x / width;
    const startY = winner.y / height;
    this.winnerLayout = { x: startX, y: startY, pillY: 0.2 };
    this.trackFinishTween(
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: WINNER_HERO_DURATION_MS,
        ease: "Linear",
        onUpdate: (tween) => {
          const progress = tween.getValue();
          this.winnerLayout.x = Phaser.Math.Linear(startX, 0.5, progress);
          this.winnerLayout.y = Phaser.Math.Linear(startY, 0.5, progress);
          winner.setScale(Phaser.Math.Linear(
            winnerScaleStart, winnerScaleStart * WINNER_FINAL_SCALE_MULTIPLIER, progress
          ));
          winner.setRotation(Phaser.Math.Linear(currentRotation, winnerSpinTarget, progress));
          this.layoutWinnerPresentation();
        },
        onComplete: () => {
          this.winnerPill = this.scene.add.container(0, 0).setDepth(305).setAlpha(0);
          this.layoutWinnerPresentation();
          const winnerLabel = `🏆 Winner • ${winnerName}`;
          const text = this.scene.add
            .text(0, 0, winnerLabel, {
              fontFamily: "Ubuntu, Arial, sans-serif",
              fontSize: "24px",
              fontStyle: "700",
              color: "#111827",
            })
            .setOrigin(0.5);
          const bubbleWidth = text.width + 40;
          const bubbleHeight = text.height + 20;
          const bubble = this.scene.add.graphics();
          bubble.fillStyle(0xffffff, 0.96);
          bubble.fillRoundedRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 14);
          this.winnerPill.add([bubble, text]);

          this.trackFinishTween(
            this.scene.tweens.addCounter({
              from: 0,
              to: 1,
              duration: 280,
              ease: "Back.easeOut",
              onUpdate: (tween) => {
                const progress = tween.getValue();
                this.winnerPill.setAlpha(progress);
                this.winnerLayout.pillY = Phaser.Math.Linear(0.2, 0.16, progress);
                this.layoutWinnerPresentation();
              },
            })
          );

          const confettiScheduleMs = [180, 580, 980, 1380, 1780];
          const confettiPieces = [70, 55, 45, 40, 35];
          confettiScheduleMs.forEach((delayMs, index) => {
            this.trackFinishTimer(
              this.scene.time.delayedCall(delayMs, () => {
                this.launchConfettiBurst(confettiPieces[index] || 40);
              })
            );
          });
        },
      })
    );
  }
}
