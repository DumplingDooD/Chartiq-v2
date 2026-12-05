window.ChartCore = window.ChartCore || {
  boundsFromCandles(candles, padPct = 0.06) {
    const rawMin = Math.min(...candles.map((candle) => candle.low));
    const rawMax = Math.max(...candles.map((candle) => candle.high));
    const rawRange = Math.max(rawMax - rawMin, Number.EPSILON);

    return {
      minPrice: rawMin - padPct * rawRange,
      maxPrice: rawMax + padPct * rawRange,
    };
  },

  createPriceScale({ minPrice, maxPrice, top, bottom }) {
    const range = Math.max(maxPrice - minPrice, Number.EPSILON);
    const projectY = (price) =>
      bottom - ((price - minPrice) / range) * (bottom - top);

    return { projectY, minPrice, maxPrice, top, bottom };
  },

  createIndexScale({ count, left, right, bodyRatio }) {
    const pitch = (right - left) / count;
    const projectX = (index) => left + pitch * (index + 0.5);
    const bodyWidth = pitch * (bodyRatio || 0.6);

    return { projectX, pitch, bodyWidth };
  },

  drawOhlcCandle(ctx, candle, bounds) {
    const priceRange = Math.max(bounds.maxPrice - bounds.minPrice, Number.EPSILON);
    const projectY = (price) =>
      bounds.bottom - ((price - bounds.minPrice) / priceRange) * (bounds.bottom - bounds.top);
    const centerX = (bounds.left + bounds.right) / 2;
    const bodyTop = projectY(Math.max(candle.open, candle.close));
    const bodyBottom = projectY(Math.min(candle.open, candle.close));
    const bodyHeight = Math.max(bounds.minimumBodyHeight || 0, bodyBottom - bodyTop);
    const color = bounds.color === undefined
      ? (candle.close > candle.open ? "#26a69a" : "#ef5350")
      : bounds.color;

    ctx.globalAlpha = bounds.alpha === undefined ? 1 : bounds.alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = bounds.wickWidth;
    ctx.beginPath();
    ctx.moveTo(centerX, projectY(candle.high));
    ctx.lineTo(centerX, projectY(candle.low));
    ctx.stroke();
    ctx.fillRect(bounds.left, bodyTop, bounds.right - bounds.left, bodyHeight);
    ctx.globalAlpha = 1;
  },

  drawCandleSeries(ctx, candles, opts) {
    const priceScale = window.ChartCore.createPriceScale(opts);
    const indexScale = window.ChartCore.createIndexScale({
      count: candles.length,
      left: opts.left,
      right: opts.right,
      bodyRatio: opts.bodyRatio,
    });
    const alphaFor = opts.alphaFor || (() => 1);

    candles.forEach((candle, index) => {
      const centerX = indexScale.projectX(index);
      window.ChartCore.drawOhlcCandle(ctx, candle, {
        left: centerX - indexScale.bodyWidth / 2,
        right: centerX + indexScale.bodyWidth / 2,
        top: priceScale.top,
        bottom: priceScale.bottom,
        minPrice: priceScale.minPrice,
        maxPrice: priceScale.maxPrice,
        wickWidth: opts.wickWidth,
        minimumBodyHeight: opts.minimumBodyHeight,
        alpha: alphaFor(candle, index),
      });
    });
  },
};
