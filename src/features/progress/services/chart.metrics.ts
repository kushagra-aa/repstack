export type ChartPoint = { time: number; value: number };

export function chartCoordinates(points: ChartPoint[], width: number, height: number) {
  const max = points.reduce((highest, point) => Math.max(highest, point.value), 0);
  const first = points[0]?.time ?? 0;
  const last = points[points.length - 1]?.time ?? first;
  return {
    max,
    points: points.map((point, index) => ({
      x: last === first ? (points.length === 1 ? width / 2 : width * index / Math.max(1, points.length - 1)) :
        width * (point.time - first) / (last - first),
      y: max === 0 ? height : height - height * point.value / max,
    })),
  };
}
