const colors = ["#0b1422", "#102b52", "#174a84", "#1c6cac", "#329bd0", "#79d9ed"];

const desktop = {
  left: [
    [80, 45, [[10, -1], [17, 2], [28, -2], [36, 1]]],
    [235, 29, [[8, 1], [15, -2], [23, 1]]],
    [390, 38, [[9, -2], [20, 1], [30, 2]]],
    [610, 23, [[6, 1], [14, -1], [19, 1]]],
    [735, 34, [[7, -1], [16, 2], [26, -1]]],
  ],
  right: [
    [113, 39, [[11, 1], [19, -2], [29, 1]]],
    [282, 27, [[8, -1], [15, 2], [21, -1]]],
    [455, 35, [[10, 2], [18, -1], [27, -2]]],
    [650, 22, [[5, -1], [12, 2], [18, -1]]],
    [810, 31, [[9, 1], [17, -2], [25, 1]]],
  ],
};

const mobile = {
  left: [
    [14, 11, [[4, -1], [8, 1]]],
    [43, 8, [[3, 1], [6, -1]]],
    [71, 10, [[4, -1], [7, 1]]],
  ],
  right: [
    [23, 9, [[3, 1], [6, -1]]],
    [53, 11, [[4, -1], [8, 1]]],
    [81, 8, [[3, 1], [6, -1]]],
  ],
};

function StreakField({ side, small, view }) {
  const size = small ? 5 : 7;
  const paths = (small ? mobile : desktop)[side];
  return <svg className={`streak-field streak-field--${small ? "mobile" : "desktop"} streak-field--${side}`} viewBox={`0 0 ${small ? 60 : 350} ${small ? 100 : 1000}`} shapeRendering="crispEdges" focusable="false">
    {paths.map(([y, length, turns], pathIndex) => <g className="streak-track" key={pathIndex}>{Array.from({ length }, (_, i) => {
      const offset = turns.reduce((sum, [at, shift]) => sum + (i >= at ? shift : 0), 0);
      const x = i * size;
      const cellY = (view === "projects" && !small ? Math.round(y * .48) : y) + offset * size;
      const color = colors[Math.min(5, Math.floor(i / length * colors.length))];
      const spark = i === Math.floor(length * .38) || i === Math.floor(length * .72);
      return <g key={`${pathIndex}-${i}`}>
        <rect x={x} y={cellY} width={size} height={size} fill={color} />
        {i < length * .28 && <rect x={x} y={cellY + size} width={size} height={size} fill={color} opacity=".72" />}
        {i < length * .1 && <rect x={x} y={cellY - size} width={size} height={size} fill={color} opacity=".55" />}
        {spark && <rect className="streak-flicker" x={x} y={cellY} width={size} height={size} fill="#b1f2f5" style={{ animationDelay: `${-(pathIndex * .73 + i * .19)}s`, animationDuration: `${3.5 + pathIndex * .55}s` }} />}
      </g>;
    })}</g>)}
  </svg>;
}

export default function EdgeStreaks({ view }) {
  return <div className={`edge-streaks edge-streaks--${view}`} aria-hidden="true">
    <StreakField side="left" view={view} />
    <StreakField side="right" view={view} />
    <StreakField side="left" small view={view} />
    <StreakField side="right" small view={view} />
  </div>;
}
