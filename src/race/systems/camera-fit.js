const isPoint = (value) =>
  value &&
  typeof value === "object" &&
  Number.isFinite(value.x) &&
  Number.isFinite(value.y);

function boundsFromPoints(points) {
  if (!Array.isArray(points) || points.length === 0) return null;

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

  if (!Number.isFinite(minX) || !Number.isFinite(minY) || !Number.isFinite(maxX) || !Number.isFinite(maxY)) {
    return null;
  }

  return { minX, minY, maxX, maxY };
}

function normalizeBounds(bounds) {
  if (!bounds || typeof bounds !== "object") return null;
  if (
    Number.isFinite(bounds.x) &&
    Number.isFinite(bounds.y) &&
    Number.isFinite(bounds.width) &&
    Number.isFinite(bounds.height)
  ) {
    return {
      minX: bounds.x,
      minY: bounds.y,
      maxX: bounds.x + bounds.width,
      maxY: bounds.y + bounds.height,
    };
  }
  if (
    Number.isFinite(bounds.minX) &&
    Number.isFinite(bounds.minY) &&
    Number.isFinite(bounds.maxX) &&
    Number.isFinite(bounds.maxY)
  ) {
    return {
      minX: bounds.minX,
      minY: bounds.minY,
      maxX: bounds.maxX,
      maxY: bounds.maxY,
    };
  }
  return null;
}

function unionBounds(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  return {
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
  };
}

function getLaneGeometryBounds(lanesData) {
  const points = [];
  (lanesData?.lanes || []).forEach((lane) => {
    (lane?.points || []).forEach((point) => {
      if (isPoint(point)) points.push(point);
    });
  });

  const maybePushLine = (line) => {
    if (!line) return;
    if (isPoint(line.a)) points.push(line.a);
    if (isPoint(line.b)) points.push(line.b);
  };
  maybePushLine(lanesData?.startLine);
  maybePushLine(lanesData?.finishLine);
  return boundsFromPoints(points);
}

function resolvePaddingPx(options = {}) {
  return Number.isFinite(options.paddingPx) ? Math.max(0, options.paddingPx) : 0;
}

export function computeTrackCameraFit(lanesData, viewport, options = {}) {
  const declaredBounds = normalizeBounds(lanesData?.bounds);
  const geometryBounds = getLaneGeometryBounds(lanesData);
  const sourceBounds = unionBounds(declaredBounds, geometryBounds);

  if (!sourceBounds) {
    return {
      sourceBounds: null,
      transform: null,
      renderFrame: null,
      paddingPx: 0,
      scale: 1,
    };
  }

  const sourceWidth = Math.max(sourceBounds.maxX - sourceBounds.minX, 1);
  const sourceHeight = Math.max(sourceBounds.maxY - sourceBounds.minY, 1);
  const mode = String(options.mode || "fill").toLowerCase();
  const paddingPx = resolvePaddingPx(options);
  const availableWidth = Math.max(1, viewport.width - paddingPx * 2);
  const availableHeight = Math.max(1, viewport.height - paddingPx * 2);
  const fillScaleX = availableWidth / sourceWidth;
  const fillScaleY = availableHeight / sourceHeight;

  let scaleX = fillScaleX;
  let scaleY = fillScaleY;
  if (mode === "contain") {
    const uniform = Math.min(fillScaleX, fillScaleY);
    scaleX = uniform;
    scaleY = uniform;
  } else if (mode === "cover") {
    const uniform = Math.max(fillScaleX, fillScaleY);
    scaleX = uniform;
    scaleY = uniform;
  }

  const frameWidth = sourceWidth * scaleX;
  const frameHeight = sourceHeight * scaleY;
  const frameX = (viewport.width - frameWidth) / 2;
  const frameY = (viewport.height - frameHeight) / 2;
  const transform = {
    sourceMinX: sourceBounds.minX,
    sourceMinY: sourceBounds.minY,
    sourceWidth,
    sourceHeight,
    scale: (scaleX + scaleY) / 2,
    scaleX,
    scaleY,
    offsetX: frameX - sourceBounds.minX * scaleX,
    offsetY: frameY - sourceBounds.minY * scaleY,
  };

  return {
    sourceBounds,
    transform,
    renderFrame: {
      x: frameX,
      y: frameY,
      width: frameWidth,
      height: frameHeight,
    },
    paddingPx,
    mode,
    scale: transform.scale,
  };
}
