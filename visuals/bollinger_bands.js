const BB_CLOSES = [
  104, 106, 109, 113, 118, 123, 126, 128, 131, 134, 137, 139,
  140, 141, 140, 139, 140, 141, 140, 141, 140, 142, 143, 146,
  154, 165, 178, 190, 202, 213, 221, 218, 224, 229, 225, 214,
  203, 190, 178, 169, 160, 154,
];

const BB_CHART = (() => {
  const width = 350;
  const height = 360;
  const padX = 16;
  const padTop = 24;
  const padBottom = 24;
  const plotHeight = height - padTop - padBottom;
  const bandPeriod = 10;
  const values = [];

  const candles = BB_CLOSES.map((close, index) => {
    const open = index === 0 ? close + 2 : BB_CLOSES[index - 1];
    const wick = 3 + (index % 4) * 1.4;
    const high = Math.max(open, close) + wick;
    const low = Math.min(open, close) - wick;
    values.push(open, close, high, low);
    return { open, close, high, low };
  });

  const stats = BB_CLOSES.map((close, index) => {
    const start = Math.max(0, index - bandPeriod + 1);
    const sample = BB_CLOSES.slice(start, index + 1);
    const average = sample.reduce((sum, value) => sum + value, 0) / sample.length;
    const variance = sample.reduce((sum, value) => sum + (value - average) ** 2, 0) / sample.length;
    const deviation = Math.sqrt(variance);
    const spread = Math.max(deviation * 2, 5);
    values.push(average + spread, average - spread, average);
    return { upper: average + spread, lower: average - spread, average };
  });

  const min = Math.min(...values) - 4;
  const max = Math.max(...values) + 4;
  const xStep = (width - padX * 2) / (BB_CLOSES.length - 1);

  function x(index) {
    return Number((padX + index * xStep).toFixed(1));
  }

  function y(value) {
    return Number((padTop + ((max - value) / (max - min)) * plotHeight).toFixed(1));
  }

  function path(points) {
    return points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x},${point.y}`).join(" ");
  }

  const upper = stats.map((item, index) => ({ x: x(index), y: y(item.upper) }));
  const lower = stats.map((item, index) => ({ x: x(index), y: y(item.lower) }));
  const average = stats.map((item, index) => ({ x: x(index), y: y(item.average) }));
  const fill = `${path(upper)} ${lower.slice().reverse().map((point) => `L ${point.x},${point.y}`).join(" ")} Z`;

  return {
    candles: candles.map((candle, index) => ({
      x: x(index),
      wickTop: y(candle.high),
      wickBottom: y(candle.low),
      bodyTop: y(Math.max(candle.open, candle.close)),
      bodyBottom: y(Math.min(candle.open, candle.close)),
      color: candle.close >= candle.open ? "#16b884" : "#ef5350",
    })),
    upperPath: path(upper),
    lowerPath: path(lower),
    averagePath: path(average),
    bandFillPath: fill,
  };
})();

const BB_ZOOM_STAGES = {
  intro: { x: 0, y: 0, w: 350, h: 360 },
  neutral: { x: 45, y: 80, w: 250, h: 257 },
  upper: { x: 145, y: 18, w: 205, h: 212 },
  lower: { x: 0, y: 170, w: 205, h: 212 },
  squeeze: { x: 95, y: 172, w: 165, h: 170 },
  ma: { x: 82, y: 155, w: 215, h: 222 },
  recap: { x: 0, y: 0, w: 350, h: 360 },
  upperBull: { x: 178, y: 20, w: 158, h: 164 },
  upperBear: { x: 145, y: 68, w: 205, h: 212 },
  lowerBull: { x: 0, y: 232, w: 132, h: 118 },
  lowerBear: { x: 240, y: 118, w: 110, h: 150 },
  bull: { x: 178, y: 20, w: 158, h: 164 },
  bear: { x: 145, y: 68, w: 205, h: 212 },
};

function BollingerCandle({ x, wickTop, wickBottom, bodyTop, bodyBottom, color }) {
  return (
    <g>
      <line x1={x} y1={wickTop} x2={x} y2={wickBottom} stroke={color} strokeWidth="1.35" />
      <rect x={x - 3.6} y={bodyTop} width="7.2" height={Math.max(bodyBottom - bodyTop, 1.4)} fill={color} />
    </g>
  );
}

function BollingerCallout({ groupRef, x, y, w, h, color, title, subtitle, anchor, textX, titleSize, subtitleSize }) {
  const tx = textX !== undefined ? textX : x + 7;
  const mainSize = titleSize || 10.5;
  const detailSize = subtitleSize || 7.6;
  const hasSubtitle = Boolean(subtitle);
  return (
    <g ref={groupRef} data-bb-callout={title} opacity="0">
      <rect x={x} y={y} width={w} height={h} rx="5" fill="#0e1420" opacity="0.94" stroke={color} strokeWidth="1" />
      <text x={tx} y={y + (hasSubtitle ? 15 : 14)} fill={color} fontSize={mainSize} fontWeight="bold" textAnchor={anchor || "start"}>{title}</text>
      {hasSubtitle ? (
        <text x={tx} y={y + 26} fill={color} fontSize={detailSize} opacity="0.9" textAnchor={anchor || "start"}>{subtitle}</text>
      ) : null}
    </g>
  );
}

function BollingerMarker({ x, y, color, label, dy, anchor }) {
  const textAnchor = anchor || "middle";
  const labelY = y + dy;
  return (
    <g data-bb-marker={label}>
      <circle cx={x} cy={y} r="8.2" fill="#0e1420" stroke="#07101d" strokeWidth="4.4" opacity="0.96" />
      <circle cx={x} cy={y} r="6.1" fill="none" stroke="#ffffff" strokeWidth="2" filter="url(#bb-soft-glow)" />
      <circle cx={x} cy={y} r="3.1" fill={color} opacity="0.95" />
      <text
        x={x}
        y={labelY}
        fill={color}
        fontSize="7.2"
        fontWeight="bold"
        textAnchor={textAnchor}
        paintOrder="stroke"
        stroke="#0e1420"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        {label}
      </text>
    </g>
  );
}

function BollingerChartVisual({ part }) {
  const svgRef = React.useRef(null);
  const viewBoxState = React.useRef({ ...BB_ZOOM_STAGES.intro });
  const upperRef = React.useRef(null);
  const lowerRef = React.useRef(null);
  const squeezeRef = React.useRef(null);
  const maRef = React.useRef(null);
  const bullRef = React.useRef(null);
  const bearRef = React.useRef(null);
  const lowerBullRef = React.useRef(null);
  const lowerBearRef = React.useRef(null);
  const neutralRef = React.useRef(null);
  const upperGlowRef = React.useRef(null);
  const lowerGlowRef = React.useRef(null);
  const squeezeGlowRef = React.useRef(null);
  const maGlowRef = React.useRef(null);
  const bullGlowRef = React.useRef(null);
  const bearGlowRef = React.useRef(null);
  const lowerBullGlowRef = React.useRef(null);
  const lowerBearGlowRef = React.useRef(null);
  const recapUpperRef = React.useRef(null);
  const recapLowerRef = React.useRef(null);
  const recapSqueezeRef = React.useRef(null);
  const recapMaRef = React.useRef(null);

  React.useEffect(() => {
    if (!window.anime || !svgRef.current) {
      return undefined;
    }

    const stage = (part && part.zoomStage) || "intro";
    const visualStage = stage === "bull" ? "upperBull" : stage === "bear" ? "upperBear" : stage;
    const target = BB_ZOOM_STAGES[visualStage] || BB_ZOOM_STAGES.intro;
    const labelRefs = {
      upper: upperRef,
      lower: lowerRef,
      squeeze: squeezeRef,
      ma: maRef,
      upperBull: bullRef,
      upperBear: bearRef,
      lowerBull: lowerBullRef,
      lowerBear: lowerBearRef,
      neutral: neutralRef,
    };
    const highlightRefs = {
      upper: upperGlowRef,
      lower: lowerGlowRef,
      squeeze: squeezeGlowRef,
      ma: maGlowRef,
      upperBull: bullGlowRef,
      upperBear: bearGlowRef,
      lowerBull: lowerBullGlowRef,
      lowerBear: lowerBearGlowRef,
    };
    const allLabels = Object.keys(labelRefs)
      .map((key) => labelRefs[key].current)
      .concat([recapUpperRef.current, recapLowerRef.current, recapSqueezeRef.current, recapMaRef.current])
      .filter(Boolean);
    const allHighlights = Object.keys(highlightRefs)
      .map((key) => highlightRefs[key].current)
      .filter(Boolean);

    window.anime.remove([viewBoxState.current].concat(allLabels, allHighlights));
    window.anime.set(allLabels, { opacity: 0 });
    window.anime.set(allHighlights, { opacity: 0 });

    const zoomAnim = window.anime({
      targets: viewBoxState.current,
      x: target.x,
      y: target.y,
      w: target.w,
      h: target.h,
      duration: 700,
      easing: "easeInOutQuad",
      update: () => {
        const v = viewBoxState.current;
        if (svgRef.current) {
          svgRef.current.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
        }
      },
    });

    const visibility = {
      intro: { upper: 0, lower: 0, squeeze: 0, ma: 0, bull: 0, bear: 0, recap: 0 },
      upper: { upper: 1, lower: 0, squeeze: 0, ma: 0, bull: 0, bear: 0, recap: 0 },
      lower: { upper: 0, lower: 1, squeeze: 0, ma: 0, bull: 0, bear: 0, recap: 0 },
      squeeze: { upper: 0, lower: 0, squeeze: 1, ma: 0, bull: 0, bear: 0, recap: 0 },
      ma: { upper: 0, lower: 0, squeeze: 0, ma: 1, bull: 0, bear: 0, recap: 0 },
      recap: { upper: 0, lower: 0, squeeze: 0, ma: 0, bull: 0, bear: 0, recap: 1 },
      upperBull: { upper: 0, lower: 0, squeeze: 0, ma: 0, upperBull: 1, upperBear: 0, lowerBull: 0, lowerBear: 0, recap: 0 },
      upperBear: { upper: 0, lower: 0, squeeze: 0, ma: 0, upperBull: 0, upperBear: 1, lowerBull: 0, lowerBear: 0, recap: 0 },
      lowerBull: { upper: 0, lower: 0, squeeze: 0, ma: 0, upperBull: 0, upperBear: 0, lowerBull: 1, lowerBear: 0, recap: 0 },
      lowerBear: { upper: 0, lower: 0, squeeze: 0, ma: 0, upperBull: 0, upperBear: 0, lowerBull: 0, lowerBear: 1, recap: 0 },
      neutral: { upper: 0, lower: 0, squeeze: 0, ma: 0, upperBull: 0, upperBear: 0, lowerBull: 0, lowerBear: 0, neutral: 1, recap: 0 },
    }[visualStage] || {};

    Object.keys(labelRefs).forEach((key) => {
      window.anime({
        targets: labelRefs[key].current,
        opacity: visibility[key] || 0,
        duration: 260,
        delay: visibility[key] ? 340 : 0,
        easing: "easeOutQuad",
      });
    });

    Object.keys(highlightRefs).forEach((key) => {
      window.anime({
        targets: highlightRefs[key].current,
        opacity: visibility[key] ? 1 : 0,
        duration: 420,
        delay: visibility[key] ? 240 : 0,
        easing: "easeOutQuad",
      });
    });

    [recapUpperRef, recapLowerRef, recapSqueezeRef, recapMaRef].forEach((ref) => {
      window.anime({
        targets: ref.current,
        opacity: visibility.recap || 0,
        duration: 260,
        delay: visibility.recap ? 340 : 0,
        easing: "easeOutQuad",
      });
    });

    return () => {
      zoomAnim.pause();
      window.anime.remove([viewBoxState.current].concat(allLabels, allHighlights));
    };
  }, [part && part.zoomStage]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 350 360"
      style={{ width: "100%", height: "100%", minHeight: "300px", display: "block", background: "#131722" }}
    >
      <defs>
        <filter id="bb-soft-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect x="0" y="0" width="350" height="360" fill="#131722" />
      <path d={BB_CHART.bandFillPath} fill="#3d7fd6" opacity="0.10" />
      <g ref={upperGlowRef} data-bb-highlight="Upper Band" opacity="0">
        <path d={BB_CHART.upperPath} fill="none" stroke="#ff6b6b" strokeWidth="7" opacity="0.44" strokeLinecap="round" strokeLinejoin="round" filter="url(#bb-soft-glow)" />
        <path d={BB_CHART.upperPath} fill="none" stroke="#ffd1d1" strokeWidth="2.2" opacity="0.9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g ref={lowerGlowRef} data-bb-highlight="Lower Band" opacity="0">
        <path d={BB_CHART.lowerPath} fill="none" stroke="#ff6b6b" strokeWidth="7" opacity="0.44" strokeLinecap="round" strokeLinejoin="round" filter="url(#bb-soft-glow)" />
        <path d={BB_CHART.lowerPath} fill="none" stroke="#ffd1d1" strokeWidth="2.2" opacity="0.9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g ref={squeezeGlowRef} data-bb-highlight="Squeeze" opacity="0">
        <ellipse cx="166" cy="248" rx="67" ry="33" fill="#ffd54f" opacity="0.11" filter="url(#bb-soft-glow)" />
        <ellipse cx="166" cy="248" rx="67" ry="33" fill="none" stroke="#ffd54f" strokeWidth="1.5" opacity="0.78" />
      </g>
      <g ref={maGlowRef} data-bb-highlight="Middle Band" opacity="0">
        <path d={BB_CHART.averagePath} fill="none" stroke="#42a5f5" strokeWidth="7" opacity="0.36" strokeLinecap="round" strokeLinejoin="round" filter="url(#bb-soft-glow)" />
        <path d={BB_CHART.averagePath} fill="none" stroke="#d8ecff" strokeWidth="2" opacity="0.86" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d={BB_CHART.upperPath} fill="none" stroke="#ef5350" strokeWidth="1.8" />
      <path d={BB_CHART.lowerPath} fill="none" stroke="#ef5350" strokeWidth="1.8" />
      <path d={BB_CHART.averagePath} fill="none" stroke="#42a5f5" strokeWidth="1.8" />

      {BB_CHART.candles.map((candle, index) => (
        <BollingerCandle key={index} {...candle} />
      ))}

      <g ref={bullGlowRef} data-bb-highlight="Bull Signal" opacity="0">
        <path d="M 270 50 L 248 94" fill="none" stroke="#26a69a" strokeWidth="1.2" opacity="0.8" strokeLinecap="round" />
        <ellipse cx="246" cy="101" rx="17" ry="24" fill="#26a69a" opacity="0.16" filter="url(#bb-soft-glow)" />
        <ellipse cx="246" cy="101" rx="13" ry="19" fill="none" stroke="#26a69a" strokeWidth="1.8" opacity="0.92" />
      </g>
      <g ref={bearGlowRef} data-bb-highlight="Bear Signal" opacity="0">
        <path d="M 194 91 L 285 95" fill="none" stroke="#ef5350" strokeWidth="1.2" opacity="0.78" strokeLinecap="round" />
        <ellipse cx="286" cy="96" rx="17" ry="24" fill="#ef5350" opacity="0.16" filter="url(#bb-soft-glow)" />
        <ellipse cx="286" cy="96" rx="13" ry="19" fill="none" stroke="#ef5350" strokeWidth="1.8" opacity="0.92" />
      </g>
      <g ref={lowerBullGlowRef} data-bb-highlight="Lower Band Bull Signal" opacity="0">
        <path d="M 72 250 L 34 315" fill="none" stroke="#26a69a" strokeWidth="1.2" opacity="0.78" strokeLinecap="round" />
        <ellipse cx="34" cy="315" rx="17" ry="20" fill="#26a69a" opacity="0.16" filter="url(#bb-soft-glow)" />
        <ellipse cx="34" cy="315" rx="13" ry="16" fill="none" stroke="#26a69a" strokeWidth="1.8" opacity="0.92" />
      </g>
      <g ref={lowerBearGlowRef} data-bb-highlight="Lower Band Bear Signal" opacity="0">
        <path d="M 264 132 L 318 191" fill="none" stroke="#ef5350" strokeWidth="1.2" opacity="0.78" strokeLinecap="round" />
        <ellipse cx="318" cy="191" rx="18" ry="26" fill="#ef5350" opacity="0.16" filter="url(#bb-soft-glow)" />
        <ellipse cx="318" cy="191" rx="14" ry="20" fill="none" stroke="#ef5350" strokeWidth="1.8" opacity="0.92" />
      </g>
      <g ref={neutralRef} data-bb-highlight="Neutral Examples" opacity="0">
        <BollingerMarker x={93.8} y={297.3} color="#26a69a" label="Touch + Bounce" dy={16} />
        <BollingerMarker x={256.2} y={125.7} color="#ef5350" label="Riding Down" dy={-12} />
      </g>

      <BollingerCallout groupRef={upperRef} x={152} y={26} w={82} h={22} color="#ef5350" title="Upper Band" titleSize="7.4" />
      <BollingerCallout groupRef={lowerRef} x={116} y={342} w={82} h={22} color="#ef5350" title="Lower Band" titleSize="7.4" />
      <BollingerCallout groupRef={squeezeRef} x={106} y={188} w={72} h={22} color="#ffd54f" title="Squeeze" titleSize="7.4" />
      <BollingerCallout groupRef={maRef} x={92} y={318} w={132} h={32} color="#42a5f5" title="Middle Band" subtitle="Moving average" />
      <BollingerCallout groupRef={bullRef} x={260} y={36} w={58} h={22} color="#26a69a" title="Continuation" titleSize="4.6" />
      <BollingerCallout groupRef={bearRef} x={150} y={78} w={54} h={22} color="#ef5350" title="Rejection" titleSize="4.8" />
      <BollingerCallout groupRef={lowerBullRef} x={58} y={238} w={46} h={20} color="#26a69a" title="Bounce" titleSize="4.8" />
      <BollingerCallout groupRef={lowerBearRef} x={286} y={126} w={58} h={20} color="#ef5350" title="Continuation" titleSize="3.7" />

      <BollingerCallout groupRef={recapUpperRef} x={7} y={8} w={112} h={30} color="#ef5350" title="Upper Band" subtitle="Overbought" />
      <BollingerCallout groupRef={recapLowerRef} x={7} y={322} w={112} h={30} color="#ef5350" title="Lower Band" subtitle="Oversold" />
      <BollingerCallout groupRef={recapSqueezeRef} x={122} y={8} w={112} h={30} color="#ffd54f" title="Squeeze" subtitle="Quiet market" anchor="middle" textX={178} />
      <BollingerCallout groupRef={recapMaRef} x={230} y={322} w={112} h={30} color="#42a5f5" title="Middle Band" subtitle="Average" />
    </svg>
  );
}

window.VisualRegistry = window.VisualRegistry || {};
Object.assign(window.VisualRegistry, {
  bollinger_intro: BollingerChartVisual,
  bollinger_upper: BollingerChartVisual,
  bollinger_lower: BollingerChartVisual,
  bollinger_squeeze: BollingerChartVisual,
  bollinger_ma: BollingerChartVisual,
  bollinger_recap: BollingerChartVisual,
  bollinger_upper_bull: BollingerChartVisual,
  bollinger_upper_bear: BollingerChartVisual,
  bollinger_lower_bull: BollingerChartVisual,
  bollinger_lower_bear: BollingerChartVisual,
  bollinger_bull: BollingerChartVisual,
  bollinger_bear: BollingerChartVisual,
});
