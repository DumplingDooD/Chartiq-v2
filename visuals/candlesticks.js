function CandleIntroVisual() {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = "#131722";
      ctx.fillRect(0, 0, rect.width, rect.height);

      const highY = 20;
      const bodyTopY = 72;
      const bodyBottomY = 156;
      const lowY = 208;
      const bodyWidth = 42;
      const candleTop = bodyTopY;
      const candleHeight = bodyBottomY - bodyTopY;
      const groupLeft = (rect.width - 304) / 2;
      const greenX = groupLeft + 42;
      const redX = groupLeft + 202;
      const greenColor = "#26a69a";
      const redColor = "#ef5350";
      const labelColor = "#d1d4dc";

      function drawPanel(x, y, width, height) {
        const radius = 8;
        ctx.fillStyle = "#171b26";
        ctx.strokeStyle = "#2a2e39";
        ctx.lineWidth = 1;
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
        ctx.fill();
        ctx.stroke();
      }

      function drawCandle(centerX, color) {
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(centerX, highY);
        ctx.lineTo(centerX, lowY);
        ctx.stroke();
        ctx.fillRect(centerX - bodyWidth / 2, candleTop, bodyWidth, candleHeight);
      }

      function drawLabel(text, y, lineStartX, lineEndX, labelX) {
        ctx.strokeStyle = labelColor;
        ctx.fillStyle = labelColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(lineStartX, y);
        ctx.lineTo(lineEndX, y);
        ctx.stroke();
        ctx.font = "10px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillText(text, labelX, y);
      }

      drawPanel(groupLeft + 10, 8, 134, 238);
      drawPanel(groupLeft + 170, 8, 134, 238);

      drawCandle(greenX, greenColor);
      drawCandle(redX, redColor);

      drawLabel("High", highY, groupLeft + 64, groupLeft + 78, groupLeft + 84);
      drawLabel("Close", bodyTopY, groupLeft + 64, groupLeft + 78, groupLeft + 84);
      drawLabel("Open", bodyBottomY, groupLeft + 64, groupLeft + 78, groupLeft + 84);
      drawLabel("Low", lowY, groupLeft + 64, groupLeft + 78, groupLeft + 84);

      drawLabel("High", highY, groupLeft + 224, groupLeft + 238, groupLeft + 244);
      drawLabel("Open", bodyTopY, groupLeft + 224, groupLeft + 238, groupLeft + 244);
      drawLabel("Close", bodyBottomY, groupLeft + 224, groupLeft + 238, groupLeft + 244);
      drawLabel("Low", lowY, groupLeft + 224, groupLeft + 238, groupLeft + 244);

      ctx.fillStyle = labelColor;
      ctx.font = "11px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Green candle", greenX, 232);
      ctx.fillText("Red candle", redX, 232);
      ctx.textAlign = "start";

      ctx.strokeStyle = labelColor;
      ctx.lineWidth = 3;
    }

    draw();
    window.addEventListener("resize", draw);

    return () => window.removeEventListener("resize", draw);
  }, []);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "260px", display: "block" }} />;
}

window.ChartiqDrawOhlcCandle = window.ChartCore.drawOhlcCandle;

function drawCandleVolumeBar(ctx, candle, bounds) {
  if (!Number.isFinite(candle.volume) || candle.volume < 0 || bounds.maxVolume <= 0) {
    return;
  }

  const height = (candle.volume / bounds.maxVolume) * (bounds.bottom - bounds.top);
  const color = candle.close > candle.open ? "#26a69a" : "#ef5350";
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = color;
  ctx.fillRect(bounds.left, bounds.bottom - height, bounds.right - bounds.left, height);
  ctx.restore();
}

function CandleSeriesVisual({ candles, featuredIndex }) {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = "#131722";
      ctx.fillRect(0, 0, rect.width, rect.height);

      const PADDING = { top: 16, bottom: 16, left: 8, right: 8 };
      const bounds = window.ChartCore.boundsFromCandles(candles);
      const priceScale = window.ChartCore.createPriceScale({
        minPrice: bounds.minPrice,
        maxPrice: bounds.maxPrice,
        top: PADDING.top,
        bottom: rect.height - PADDING.bottom,
      });
      window.ChartCore.drawCandleSeries(ctx, candles, {
        left: PADDING.left,
        right: rect.width - PADDING.right,
        top: PADDING.top,
        bottom: rect.height - PADDING.bottom,
        minPrice: priceScale.minPrice,
        maxPrice: priceScale.maxPrice,
        bodyRatio: 0.6,
        wickWidth: 1,
        minimumBodyHeight: 2,
        alphaFor: (_candle, i) => i === featuredIndex ? 1 : 0.25,
      });
    }

    draw();
    window.addEventListener("resize", draw);

    return () => window.removeEventListener("resize", draw);
  }, [candles, featuredIndex]);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
}

const BULL_DATA = [
  { open:97276.48, high:98270.00, low:94256.54, close:96593.00 },
  { open:96593.00, high:101888.00, low:95658.24, close:101125.00 },
  { open:101125.00, high:102540.00, low:99311.64, close:100004.29 },
  { open:100004.29, high:101895.26, low:99205.00, close:101424.25 },
  { open:101424.24, high:102650.00, low:100609.41, close:101420.00 },
  { open:101420.00, high:105250.00, low:101237.14, close:104463.99 },
  { open:104463.99, high:107793.07, low:103333.00, close:106058.66 },
  { open:106058.65, high:108353.00, low:105321.49, close:106133.74 },
  { open:106133.74, high:106524.98, low:100000.00, close:100204.01 },
  { open:100204.01, high:102800.11, low:95700.00, close:97461.86 },
  { open:97461.86, high:98233.00, low:92232.54, close:97805.44 },
  { open:97805.44, high:99540.61, low:96398.39, close:97291.99 },
  { open:97292.00, high:97448.08, low:94250.35, close:95186.27 },
  { open:95186.28, high:96538.92, low:92520.00, close:94881.47 },
  { open:94881.47, high:99487.99, low:93569.02, close:98663.58 },
  { open:98663.58, high:99569.15, low:97632.02, close:99429.60 },
  { open:99429.61, high:99963.70, low:95199.14, close:95791.60 },
  { open:95791.60, high:97544.58, low:93500.01, close:94299.03 },
  { open:94299.03, high:95733.99, low:94135.66, close:95300.00 },
  { open:95300.00, high:95340.00, low:93009.52, close:93738.20 },
  { open:93738.19, high:95024.50, low:91530.45, close:92792.05 },
];
const BULL_FEATURED = 10;

const BEAR_DATA = [
  { open:92552.49, high:95836.00, low:92206.02, close:94726.11 },
  { open:94726.10, high:95050.94, low:93831.73, close:94599.99 },
  { open:94599.99, high:95450.10, low:93711.19, close:94545.06 },
  { open:94545.07, high:95940.00, low:89256.69, close:94536.10 },
  { open:94536.11, high:97371.00, low:94346.22, close:96560.86 },
  { open:96560.85, high:100681.94, low:96500.00, close:100497.35 },
  { open:100497.35, high:100866.66, low:97335.13, close:99987.30 },
  { open:99987.30, high:105865.22, low:99950.77, close:104077.48 },
  { open:104077.47, high:104988.88, low:102277.55, close:104556.23 },
  { open:104556.23, high:106422.43, low:99651.60, close:101331.57 },
  { open:101331.57, high:109588.00, low:99550.00, close:102260.01 },
  { open:102260.00, high:107240.81, low:100119.04, close:106143.82 },
  { open:106143.82, high:106394.46, low:103339.12, close:103706.66 },
  { open:103706.66, high:106850.00, low:101262.28, close:103910.34 },
  { open:103910.35, high:107120.00, low:102750.00, close:104870.50 },
  { open:104870.51, high:105286.52, low:104106.09, close:104746.85 },
  { open:104746.86, high:105500.00, low:102520.44, close:102620.00 },
  { open:102620.01, high:103260.00, low:97777.77, close:102082.83 },
  { open:102082.83, high:103800.00, low:100272.68, close:101335.52 },
  { open:101335.52, high:104782.68, low:101328.01, close:103733.24 },
  { open:103733.25, high:106457.44, low:103278.54, close:104722.94 },
];
const BEAR_FEATURED = 10;

function CandleBullVisual() {
  return <CandleSeriesVisual candles={BULL_DATA} featuredIndex={BULL_FEATURED} />;
}

function CandleBearVisual() {
  return <CandleSeriesVisual candles={BEAR_DATA} featuredIndex={BEAR_FEATURED} />;
}

const RANGE_DATA = [
  { open:43576.12, high:43592.68, low:41637.60, close:42508.93 },
  { open:42508.93, high:43677.00, low:42098.69, close:43428.85 },
  { open:43428.86, high:43787.57, low:42241.79, close:42563.76 },
  { open:42563.76, high:43111.00, low:41300.00, close:42066.95 },
  { open:42066.94, high:42612.32, low:41520.30, close:42140.28 },
  { open:42140.29, high:42899.00, low:41965.84, close:42283.58 },
  { open:42283.58, high:44184.10, low:42180.77, close:44179.55 },
  { open:44179.55, high:45879.63, low:44148.34, close:44946.91 },
  { open:44946.91, high:45500.00, low:40750.00, close:42845.23 },
  { open:42845.23, high:44729.58, low:42613.77, close:44151.10 },
  { open:44151.10, high:44357.46, low:42450.00, close:44145.11 },
  { open:44145.12, high:44214.42, low:43397.05, close:43968.32 },
  { open:43968.32, high:44480.59, low:43572.09, close:43929.02 },
  { open:43929.01, high:47248.99, low:43175.00, close:46951.04 },
  { open:46951.04, high:47972.00, low:44748.67, close:46110.00 },
  { open:46110.00, high:47695.93, low:44300.36, close:46653.99 },
  { open:46654.00, high:48969.48, low:45606.06, close:46339.16 },
  { open:46339.16, high:46515.53, low:41500.00, close:42782.73 },
  { open:42782.74, high:43257.00, low:42436.12, close:42847.99 },
  { open:42847.99, high:43079.00, low:41720.00, close:41732.35 },
  { open:41732.35, high:43400.43, low:41718.05, close:42511.10 },
];
const RANGE_FEATURED = 10;

const FALL_DATA = [
  { open:95780.01, high:96753.91, low:93388.09, close:95671.74 },
  { open:95671.74, high:96899.99, low:95029.99, close:96644.37 },
  { open:96644.37, high:98711.36, low:96415.09, close:98305.00 },
  { open:98305.01, high:99475.00, low:94871.95, close:96181.98 },
  { open:96181.99, high:96980.00, low:95770.49, close:96551.01 },
  { open:96551.01, high:96650.00, low:95227.94, close:96258.00 },
  { open:96258.00, high:96500.00, low:91349.26, close:91552.88 },
  { open:91552.88, high:92540.69, low:86050.99, close:88680.40 },
  { open:88680.39, high:89414.15, low:82256.01, close:84250.09 },
  { open:84250.09, high:87078.46, low:82716.49, close:84708.58 },
  { open:84708.57, high:85120.00, low:78258.52, close:84349.94 },
  { open:84349.95, high:86558.00, low:83824.78, close:86064.53 },
  { open:86064.54, high:95000.00, low:85050.60, close:94270.00 },
  { open:94269.99, high:94416.46, low:85117.11, close:86220.61 },
  { open:86221.16, high:88967.52, low:81500.00, close:87281.98 },
  { open:87281.98, high:91000.00, low:86334.53, close:90606.01 },
];
const FALL_FEATURED = 10;

function CandleContextVisual() {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = "#131722";
      ctx.fillRect(0, 0, rect.width, rect.height);

      const horizontalPadding = 12;
      const panelGap = Math.max(24, rect.width * 0.08);
      const panelWidth = (rect.width - horizontalPadding * 2 - panelGap) / 2;
      const leftPanel = {
        left: horizontalPadding,
        right: horizontalPadding + panelWidth,
      };
      const rightPanel = {
        left: horizontalPadding + panelWidth + panelGap,
        right: rect.width - horizontalPadding,
      };
      const labelY = 16;
      const plotTop = 32;
      const plotBottom = rect.height - 12;
      const rangeBounds = window.ChartCore.boundsFromCandles(RANGE_DATA);
      const fallBounds = window.ChartCore.boundsFromCandles(FALL_DATA);

      window.ChartCore.drawCandleSeries(ctx, RANGE_DATA, {
        ...leftPanel,
        top: plotTop,
        bottom: plotBottom,
        minPrice: rangeBounds.minPrice,
        maxPrice: rangeBounds.maxPrice,
        bodyRatio: 0.55,
        wickWidth: 1,
        minimumBodyHeight: 2,
        alphaFor: (_candle, index) => index === RANGE_FEATURED ? 1 : 0.25,
      });
      window.ChartCore.drawCandleSeries(ctx, FALL_DATA, {
        ...rightPanel,
        top: plotTop,
        bottom: plotBottom,
        minPrice: fallBounds.minPrice,
        maxPrice: fallBounds.maxPrice,
        bodyRatio: 0.55,
        wickWidth: 1,
        minimumBodyHeight: 2,
        alphaFor: (_candle, index) => index === FALL_FEATURED ? 1 : 0.25,
      });

      ctx.fillStyle = "#d1d4dc";
      ctx.font = "11px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("In a range", (leftPanel.left + leftPanel.right) / 2, labelY);
      ctx.fillText("After a fall", (rightPanel.left + rightPanel.right) / 2, labelY);
    }

    draw();
    window.addEventListener("resize", draw);

    return () => window.removeEventListener("resize", draw);
  }, []);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "260px", display: "block" }} />;
}

function CandleStrip({ part, state }) {
  const canvasRef = React.useRef(null);
  const chartData = part && part.chartData ? part.chartData : {};
  const context = Array.isArray(chartData.context) ? chartData.context : [];
  const continuation = Array.isArray(chartData.continuation) ? chartData.continuation : [];
  const target = chartData.target || null;
  const run = Array.isArray(chartData.run) ? chartData.run : [];
  const focusCandles = target ? [target] : run;
  const allExerciseCandles = context.concat(focusCandles, continuation);
  const hasVolumeData = allExerciseCandles.some((candle) =>
    Number.isFinite(Number(candle.volume))
  );
  const maxVolume = hasVolumeData
    ? Math.max(
        ...allExerciseCandles
          .filter((candle) => Number.isFinite(Number(candle.volume)))
          .map((candle) => Number(candle.volume))
      )
    : 0;
  const isRevealed = state === "revealed";

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !focusCandles.length) {
      return undefined;
    }

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = "#131722";
      ctx.fillRect(0, 0, rect.width, rect.height);

      const candles = context.concat(focusCandles, isRevealed ? continuation : []);
      const validCandles = candles.filter((candle) =>
        ["open", "high", "low", "close"].every((field) => Number.isFinite(Number(candle[field])))
      );
      if (!validCandles.length) {
        return;
      }

      const normalizedCandles = validCandles.map((candle) => ({
        open: Number(candle.open),
        high: Number(candle.high),
        low: Number(candle.low),
        close: Number(candle.close),
      }));
      const { minPrice, maxPrice } = window.ChartCore.boundsFromCandles(normalizedCandles, 0.06);
      const horizontalPadding = 8;
      const verticalPadding = 10;
      const candleBottom = hasVolumeData ? rect.height * 0.7 : rect.height - verticalPadding;
      const volumeTop = rect.height * 0.76;
      const volumeBottom = rect.height - verticalPadding;
      const stripWidth = Math.max(1, rect.width - horizontalPadding * 2);
      const pitch = stripWidth / validCandles.length;
      const bodyWidth = Math.max(2, Math.min(12, pitch * 0.55));
      const focusStartIndex = Math.min(context.length, validCandles.length - 1);
      const focusLength = Math.max(1, Math.min(focusCandles.length, validCandles.length - focusStartIndex));
      const focusStartX = horizontalPadding + pitch * (focusStartIndex + 0.05);
      const focusWidth = pitch * (focusLength - 0.1);

      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = "#d1d4dc";
      ctx.fillRect(
        focusStartX,
        verticalPadding,
        focusWidth,
        Math.max(1, rect.height - verticalPadding * 2)
      );
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = "#d1d4dc";
      ctx.lineWidth = 1;
      ctx.strokeRect(
        focusStartX + 0.5,
        verticalPadding + 0.5,
        Math.max(1, focusWidth - 1),
        Math.max(1, rect.height - verticalPadding * 2 - 1)
      );
      ctx.restore();

      window.ChartCore.drawCandleSeries(ctx, normalizedCandles, {
        left: horizontalPadding,
        right: horizontalPadding + stripWidth,
        top: verticalPadding,
        bottom: candleBottom,
        minPrice,
        maxPrice,
        bodyRatio: bodyWidth / pitch,
        wickWidth: 1.5,
        minimumBodyHeight: 1,
      });

      if (hasVolumeData) {
        validCandles.forEach((candle, index) => {
          const centerX = horizontalPadding + pitch * (index + 0.5);
          drawCandleVolumeBar(
            ctx,
            {
              open: Number(candle.open),
              close: Number(candle.close),
              volume: Number(candle.volume),
            },
            {
              left: centerX - bodyWidth / 2,
              right: centerX + bodyWidth / 2,
              top: volumeTop,
              bottom: volumeBottom,
              maxVolume,
            }
          );
        });
      }
    }

    draw();
    window.addEventListener("resize", draw);

    return () => window.removeEventListener("resize", draw);
  }, [context, continuation, hasVolumeData, isRevealed, maxVolume, run, target]);

  const captionDate = target
    ? target.date || ""
    : run.length
      ? `${run[0].date || ""} – ${run[run.length - 1].date || ""}`
      : "";

  return (
    <section
      style={{
        width: "100%",
        height: "100%",
        minHeight: 0,
        display: "grid",
        gridTemplateRows: isRevealed || hasVolumeData ? "1fr auto" : "1fr",
        gap: isRevealed || hasVolumeData ? "4px" : 0,
        padding: "8px",
        background: "#131722",
      }}
    >
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", minHeight: 0, display: "block" }} />
      {isRevealed || hasVolumeData ? (
        <p
          aria-hidden={!isRevealed}
          style={{
            margin: 0,
            color: "#d1d4dc",
            fontSize: "13px",
            lineHeight: 1.2,
            textAlign: "center",
          }}
        >
          {isRevealed ? `${chartData.ticker || ""} ${captionDate}` : "\u00a0"}
        </p>
      ) : null}
    </section>
  );
}

function CandleLabelVisual(props) {
  const canvasRef = React.useRef(null);
  const animFrameRef = React.useRef(null);
  const startTimeRef = React.useRef(null);
  const completionCalledRef = React.useRef(false);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const CANDLES = [
      { open:96593.00, high:101888.00, low:95658.24, close:101125.00 },
      { open:104556.23, high:106422.43, low:99651.60, close:101331.57 },
      { open:106058.65, high:108353.00, low:105321.49, close:106133.74 },
      { open:94726.10, high:95050.94, low:93831.73, close:94599.99 },
    ];
    const PADDING = { top: 28, bottom: 28, left: 20, right: 20 };

    function startAnimation() {
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }

      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      const prices = CANDLES.flatMap((candle) => [
        candle.open,
        candle.high,
        candle.low,
        candle.close,
      ]);
      const rawMin = Math.min(...prices);
      const rawMax = Math.max(...prices);
      const rawRange = Math.max(rawMax - rawMin, Number.EPSILON);
      const minPrice = rawMin - rawRange * 0.08;
      const maxPrice = rawMax + rawRange * 0.08;
      const priceScale = window.ChartCore.createPriceScale({
        minPrice,
        maxPrice,
        top: PADDING.top,
        bottom: rect.height - PADDING.bottom,
      });
      const colWidth = (rect.width - 40) / 4;

      startTimeRef.current = null;

      function drawFrame(now) {
        if (startTimeRef.current === null) {
          startTimeRef.current = now;
        }

        ctx.fillStyle = "#131722";
        ctx.fillRect(0, 0, rect.width, rect.height);

        CANDLES.forEach((candle, index) => {
          const elapsed = now - startTimeRef.current - index * 1200;
          if (elapsed < 0) {
            return;
          }

          const alpha = elapsed < 400 ? elapsed / 400 : 1;
          const colLeft = PADDING.left + index * colWidth;
          const candleCenterX = colLeft + colWidth * 0.35;

          window.ChartCore.drawOhlcCandle(ctx, candle, {
            left: candleCenterX - 6,
            right: candleCenterX + 6,
            top: PADDING.top,
            bottom: rect.height - PADDING.bottom,
            minPrice,
            maxPrice,
            wickWidth: 1.5,
            minimumBodyHeight: 2,
            alpha,
          });

          const upperBodyLabel = candle.close > candle.open ? "Close" : "Open";
          const lowerBodyLabel = candle.close > candle.open ? "Open" : "Close";
          const levels = [
            { label: "High", price: candle.high },
            { label: upperBodyLabel, price: Math.max(candle.open, candle.close) },
            { label: lowerBodyLabel, price: Math.min(candle.open, candle.close) },
            { label: "Low", price: candle.low },
          ];

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = "#d1d4dc";
          ctx.fillStyle = "#d1d4dc";
          ctx.lineWidth = 1;
          ctx.font = "10px sans-serif";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          const drawnYs = [];
          levels.forEach(({ label, price }) => {
            const y = priceScale.projectY(price);
            if (drawnYs.some((drawnY) => Math.abs(drawnY - y) < 3)) {
              return;
            }
            drawnYs.push(y);
            ctx.beginPath();
            ctx.moveTo(candleCenterX + 7, y);
            ctx.lineTo(candleCenterX + 12, y);
            ctx.stroke();
            ctx.fillText(label, candleCenterX + 15, y);
          });
          ctx.restore();
        });

        const lastElapsed = now - startTimeRef.current - 3 * 1200;
        if (lastElapsed >= 400) {
          if (!completionCalledRef.current) {
            completionCalledRef.current = true;
            props.state?.complete?.();
          }
          window.cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = null;
          return;
        }

        animFrameRef.current = window.requestAnimationFrame(drawFrame);
      }

      animFrameRef.current = window.requestAnimationFrame(drawFrame);
    }

    startAnimation();
    window.addEventListener("resize", startAnimation);

    return () => {
      window.removeEventListener("resize", startAnimation);
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  return React.createElement("canvas", { ref: canvasRef, style: { width: "100%", height: "100%" } });
}

window.VisualRegistry = window.VisualRegistry || {};
Object.assign(window.VisualRegistry, {
  candle_intro: CandleIntroVisual,
  candle_bull: CandleBullVisual,
  candle_bear: CandleBearVisual,
  candle_context: CandleContextVisual,
  candle_strip: CandleStrip,
});
window.VisualRegistry["candle_labels"] = CandleLabelVisual;
