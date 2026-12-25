const WIDTH = 64;
const HEIGHT = 24;

export function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) {
    return (
      <svg width={WIDTH} height={HEIGHT} aria-hidden className="shrink-0">
        <line
          x1={0}
          y1={HEIGHT / 2}
          x2={WIDTH}
          y2={HEIGHT / 2}
          stroke="currentColor"
          className="text-zinc-800"
          strokeWidth={1}
          strokeDasharray="2 3"
        />
      </svg>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const coords = values.map((v, i) => {
    const x = (i / (values.length - 1)) * WIDTH;
    const y = HEIGHT - ((v - min) / range) * HEIGHT;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });
  const points = coords.map(([x, y]) => `${x},${y}`).join(" ");
  const fillPath = `M${coords[0][0]},${HEIGHT} L${points} L${coords[coords.length - 1][0]},${HEIGHT} Z`;

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden
      className="shrink-0 overflow-visible"
    >
      <path d={fillPath} fill={color} fillOpacity={0.1} stroke="none" />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
