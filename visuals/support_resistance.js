const SR_GREEN = "#26a69a";
const SR_RED = "#ef5350";
const SR_BG = "#131722";
const SR_TEXT = "#ffffff";
const SIGMA = 0.059;

function createRandom(seed) {
  let value = seed >>> 0;
  return function random() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function gaussianRandom(mean, sigma, random) {
  const u1 = Math.max(random(), 1e-9);
  const u2 = random();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z0 * sigma;
}

function bridgeSegment(nSteps, startVal, endVal, sigma, random) {
  if (nSteps <= 1) {
    return [startVal, endVal].slice(0, nSteps + 1);
  }

  const steps = Array.from({ length: nSteps }, () => gaussianRandom(0, sigma, random));
  const walk = [0];
  for (const step of steps) {
    walk.push(walk[walk.length - 1] + step);
  }

  return walk.map((w, index) => {
    const t = index / nSteps;
    return startVal + (w - t * walk[walk.length - 1]) + t * (endVal - startVal);
  });
}

function buildPath(pivots, sigma, random) {
  let path = [pivots[0][1]];
  for (let index = 0; index < pivots.length - 1; index++) {
    const [idx0, val0] = pivots[index];
    const [idx1, val1] = pivots[index + 1];
    const segment = bridgeSegment(idx1 - idx0, val0, val1, sigma, random);
    path.push(...segment.slice(1));
  }
  return path;
}

function clampPrice(value) {
  return Math.max(0.08, Math.min(0.92, value));
}

function pathToCandles(path, random) {
  return path.map((close, index) => {
    const open = index > 0 ? path[index - 1] : close + gaussianRandom(0, 0.3 * SIGMA, random);
    const pad = Math.abs(close - open) * 0.15 + 0.004;
    const top = Math.min(open, close) - pad / 2;
    const bot = Math.max(open, close) + pad / 2;
    const wickTop = top - Math.abs(gaussianRandom(0, 0.4 * SIGMA, random));
    const wickBot = bot + Math.abs(gaussianRandom(0, 0.4 * SIGMA, random));
    const color = close < open ? SR_GREEN : SR_RED;
    return {
      i: index,
      open: clampPrice(open),
      close: clampPrice(close),
      top: clampPrice(top),
      bot: clampPrice(bot),
      wickTop: clampPrice(wickTop),
      wickBot: clampPrice(wickBot),
      color,
    };
  });
}

function buildCandles(pivots, seed) {
  const random = createRandom(seed);
  const path = buildPath(pivots, SIGMA, random).map(clampPrice);
  return pathToCandles(path, random);
}

function getLevels(candles, supportTouchIndices, resistanceTouchIndices) {
  const wickBottoms = candles.map((candle) => candle.wickBot);
  const wickTops = candles.map((candle) => candle.wickTop);
  const fullRange = Math.max(...wickBottoms) - Math.min(...wickTops);
  const bandHalf = Math.max(0.0375 * fullRange, 0.02);

  return {
    bandHalf,
    supportLevel: supportTouchIndices.length
      ? Math.max(...supportTouchIndices.map((index) => candles[index].wickBot))
      : null,
    resistanceLevel: resistanceTouchIndices.length
      ? Math.min(...resistanceTouchIndices.map((index) => candles[index].wickTop))
      : null,
  };
}

function drawRoundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function SupportResistanceChart({
  pivots,
  seed,
  supportTouchIndices = [],
  resistanceTouchIndices = [],
  bullReactionIndex = null,
  bearReactionIndex = null,
  showSupportLabel = false,
  showResistanceLabel = false,
  animate = false,
}) {
  const canvasRef = React.useRef(null);
  const candles = React.useMemo(() => buildCandles(pivots, seed), [pivots, seed]);
  const frameRef = React.useRef(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let animationFrame = null;
    const startedAt = performance.now();

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = SR_BG;
      ctx.fillRect(0, 0, rect.width, rect.height);

      const chartX = 24;
      const chartY = 18;
      const chartWidth = rect.width - chartX * 2;
      const chartHeight = rect.height - 36;
      const pitch = chartWidth / candles.length;
      const bodyWidth = pitch * 0.446;
      const levels = getLevels(candles, supportTouchIndices, resistanceTouchIndices);
      const progress = animate
        ? Math.min(((performance.now() - startedAt) % 4600) / 3800, 1)
        : 1;
      const visibleCount = Math.max(1, Math.ceil(candles.length * progress));

      function xFor(index) {
        return chartX + pitch * index + pitch / 2;
      }

      function yFor(value) {
        return chartY + value * chartHeight;
      }

      function drawZone(level, color) {
        const yTop = yFor(level - levels.bandHalf);
        const height = chartHeight * levels.bandHalf * 2;
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = color;
        ctx.fillRect(chartX, yTop, chartWidth, height);
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.strokeRect(chartX, yTop, chartWidth, height);
        ctx.globalAlpha = 1;
      }

      function drawZoneLabel(text, level, color, xFrac, side) {
        const x = chartX + chartWidth * xFrac;
        const zoneEdge = side === "support" ? yFor(level + levels.bandHalf) : yFor(level - levels.bandHalf);
        const labelY = side === "support" ? zoneEdge + 28 : zoneEdge - 48;
        const labelWidth = text === "Support" ? 64 : 86;
        const labelHeight = 22;

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(x, zoneEdge);
        ctx.lineTo(x, labelY + (side === "support" ? 0 : labelHeight));
        ctx.stroke();
        ctx.restore();

        drawRoundRect(ctx, x - labelWidth / 2, labelY, labelWidth, labelHeight, 5);
        ctx.fillStyle = SR_BG;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = SR_TEXT;
        ctx.font = "600 11px Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, x, labelY + labelHeight / 2);
      }

      function drawCandle(candle, index) {
        if (index >= visibleCount) {
          return;
        }

        const x = xFor(index);
        const bodyTop = yFor(candle.top);
        const bodyBottom = yFor(candle.bot);

        ctx.strokeStyle = candle.color;
        ctx.fillStyle = candle.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, yFor(candle.wickTop));
        ctx.lineTo(x, yFor(candle.wickBot));
        ctx.stroke();
        ctx.fillRect(x - bodyWidth / 2, bodyTop, bodyWidth, Math.max(bodyBottom - bodyTop, 2));
      }

      function drawReaction(kind, index, level) {
        if (index == null || index >= visibleCount) {
          return;
        }

        const isBull = kind === "bull";
        const color = isBull ? SR_GREEN : SR_RED;
        const text = isBull ? "Bull" : "Bear";
        const x = xFor(index);
        const candle = candles[index];
        const wickY = isBull ? yFor(candle.wickBot) : yFor(candle.wickTop);
        const zoneEdge = isBull ? yFor(level + levels.bandHalf) : yFor(level - levels.bandHalf);
        const tipY = isBull ? Math.max(wickY - 2, zoneEdge + 3) : Math.min(wickY + 2, zoneEdge - 3);
        const baseY = isBull ? tipY + 13 : tipY - 13;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, tipY);
        ctx.lineTo(x - 7, baseY);
        ctx.lineTo(x + 7, baseY);
        ctx.closePath();
        ctx.fill();

        ctx.font = "600 11px Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = isBull ? "top" : "bottom";
        ctx.fillText(text, x, isBull ? baseY + 4 : baseY - 4);
      }

      if (levels.supportLevel != null) {
        drawZone(levels.supportLevel, SR_GREEN);
      }
      if (levels.resistanceLevel != null) {
        drawZone(levels.resistanceLevel, SR_RED);
      }

      candles.forEach(drawCandle);

      if (showSupportLabel && levels.supportLevel != null) {
        drawZoneLabel("Support", levels.supportLevel, SR_GREEN, 0.24, "support");
      }
      if (showResistanceLabel && levels.resistanceLevel != null) {
        drawZoneLabel("Resistance", levels.resistanceLevel, SR_RED, 0.72, "resistance");
      }
      if (levels.supportLevel != null) {
        drawReaction("bull", bullReactionIndex, levels.supportLevel);
      }
      if (levels.resistanceLevel != null) {
        drawReaction("bear", bearReactionIndex, levels.resistanceLevel);
      }

      frameRef.current += 1;
      if (animate) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    }

    draw();
    window.addEventListener("resize", draw);

    return () => {
      window.removeEventListener("resize", draw);
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, [
    animate,
    bearReactionIndex,
    bullReactionIndex,
    candles,
    resistanceTouchIndices,
    showResistanceLabel,
    showSupportLabel,
    supportTouchIndices,
  ]);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "260px", display: "block" }} />;
}

const SR_INTRO_PIVOTS = [
  [0, 0.46],
  [5, 0.36],
  [10, 0.57],
  [16, 0.42],
  [22, 0.62],
  [29, 0.48],
];

const SR_SUPPORT_PIVOTS = [
  [0, 0.42],
  [5, 0.64],
  [10, 0.38],
  [15, 0.66],
  [21, 0.44],
  [26, 0.67],
  [33, 0.34],
];

const SR_RESISTANCE_PIVOTS = [
  [0, 0.58],
  [5, 0.34],
  [10, 0.61],
  [15, 0.32],
  [21, 0.56],
  [26, 0.31],
  [33, 0.68],
];

const SR_FLIP_PIVOTS = [
  [0, 0.58],
  [5, 0.70],
  [10, 0.42],
  [15, 0.69],
  [21, 0.36],
  [26, 0.33],
  [32, 0.61],
  [38, 0.70],
  [45, 0.46],
  [52, 0.31],
];

function SrIntroVisual() {
  return <SupportResistanceChart pivots={SR_INTRO_PIVOTS} seed={1101} />;
}

function SrSupportVisual() {
  return (
    <SupportResistanceChart
      pivots={SR_SUPPORT_PIVOTS}
      seed={2202}
      supportTouchIndices={[5, 15, 26]}
      bullReactionIndex={26}
      showSupportLabel={true}
    />
  );
}

function SrResistanceVisual() {
  return (
    <SupportResistanceChart
      pivots={SR_RESISTANCE_PIVOTS}
      seed={3303}
      resistanceTouchIndices={[5, 15, 26]}
      bearReactionIndex={26}
      showResistanceLabel={true}
    />
  );
}

function SrFlipVisual() {
  return (
    <SupportResistanceChart
      pivots={SR_FLIP_PIVOTS}
      seed={4404}
      supportTouchIndices={[5, 15, 38]}
      resistanceTouchIndices={[21, 26]}
      bullReactionIndex={38}
      bearReactionIndex={26}
      showSupportLabel={true}
      showResistanceLabel={true}
      animate={true}
    />
  );
}

window.VisualRegistry = window.VisualRegistry || {};
Object.assign(window.VisualRegistry, {
  sr_intro: SrIntroVisual,
  sr_support: SrSupportVisual,
  sr_resistance: SrResistanceVisual,
  sr_flip: SrFlipVisual,
});
