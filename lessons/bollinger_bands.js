window.ChartiqLessons = window.ChartiqLessons || [];
window.ChartiqLessons.push(
{
  module: "bollinger_bands",
  part: 1,
  type: "whatitis",
  heading: "Bollinger Bands",
  explanation:
    "Important: Bollinger Bands show price position and volatility, not direction by themselves. A band touch is not automatically bullish or bearish. The signal depends on what price does next.",
  simplified:
    "Simple: touching a band is neutral. What price does after the touch gives the clue.",
  zoomStage: "intro",
  visualKey: "bollinger_intro",
},
{
  module: "bollinger_bands",
  part: 2,
  type: "whatitis",
  heading: "Upper Band",
  explanation:
    "The upper band means price is high compared with its recent average. If price keeps pushing upward, it can show bullish momentum. If price rejects and rolls down, it can warn of a bearish pullback.",
  simplified:
    "Simple: upper touch is neutral. Continuation is bullish; rejection is bearish.",
  zoomStage: "upper",
  visualKey: "bollinger_upper",
},
{
  module: "bollinger_bands",
  part: 3,
  type: "whatitis",
  heading: "Lower Band",
  explanation:
    "The lower band means price is low compared with its recent average. If price bounces upward, it can show bullish reversal risk. If price keeps riding lower, it can show bearish momentum.",
  simplified:
    "Simple: lower touch is neutral. Bounce is bullish; continuation is bearish.",
  zoomStage: "lower",
  visualKey: "bollinger_lower",
},
{
  module: "bollinger_bands",
  part: 4,
  type: "whatitis",
  heading: "The Squeeze",
  explanation:
    "A squeeze happens when the bands get tight around price. Watch for the bands to spread wider again; that means price is getting more active and a breakout may be starting.",
  simplified:
    "Simple: tight bands mean quiet price. When the bands spread wider, the move is waking up.",
  zoomStage: "squeeze",
  visualKey: "bollinger_squeeze",
},
{
  module: "bollinger_bands",
  part: 5,
  type: "whatitis",
  heading: "Moving Average",
  explanation:
    "The middle line is a moving average of price. It's the baseline the bands are built around, and it shows the general direction price has been drifting.",
  simplified:
    "Simple: the middle line is the average. The bands measure how far price stretches from it.",
  zoomStage: "ma",
  visualKey: "bollinger_ma",
},
{
  module: "bollinger_bands",
  part: 6,
  type: "whatitis",
  heading: "Band Touches Are Neutral",
  explanation:
    "Band touches can mean two different things depending on what happens next. Bands compare price with recent averages. Lower example: touch + wick + green bounce = bullish. Red candles closing near the lower band and riding downward = bearish.",
  simplified:
    "Lower band + bounce = bullish.\nLower band + continuation = bearish.\nThe touch itself is neutral.",
  zoomStage: "neutral",
  visualKey: "bollinger_intro",
},
{
  module: "bollinger_bands",
  part: 7,
  type: "whatitis",
  heading: "Upper Band Bull Signal",
  explanation:
    "An upper Bollinger Band touch can be bullish when price continues upward or rides the band. Strong candles closing near the upper band suggest buying pressure and trend continuation.",
  simplified:
    "Upper band + continuation = bullish.",
  zoomStage: "upperBull",
  visualKey: "bollinger_upper_bull",
},
{
  module: "bollinger_bands",
  part: 8,
  type: "whatitis",
  heading: "Upper Band Bear Signal",
  explanation:
    "An upper Bollinger Band touch can become bearish if price rejects the band, momentum fades, and candles roll over. The touch itself is not a sell signal.",
  simplified:
    "Upper band + rejection = bearish.",
  zoomStage: "upperBear",
  visualKey: "bollinger_upper_bear",
},
{
  module: "bollinger_bands",
  part: 9,
  type: "whatitis",
  heading: "Lower Band Bull Signal",
  explanation:
    "A lower Bollinger Band touch can become bullish if price rejects the lower band and bounces upward. This suggests selling pressure may be fading and buyers are stepping in.",
  simplified:
    "Lower band + bounce = bullish.",
  zoomStage: "lowerBull",
  visualKey: "bollinger_lower_bull",
},
{
  module: "bollinger_bands",
  part: 10,
  type: "whatitis",
  heading: "Lower Band Bear Signal",
  explanation:
    "A lower Bollinger Band touch can be bearish when price continues downward or rides the lower band. Strong candles closing near the lower band suggest selling pressure and trend continuation.",
  simplified:
    "Lower band + continuation = bearish.",
  zoomStage: "lowerBear",
  visualKey: "bollinger_lower_bear",
}
);
