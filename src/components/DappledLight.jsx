// Soft spots of light that drift and breathe — the "komorebi" motif.
const DEFAULT_SPOTS = [
  { cx: 300, cy: 80, r: 46, o: 0.28 },
  { cx: 220, cy: 150, r: 22, o: 0.2 },
  { cx: 340, cy: 200, r: 14, o: 0.24 },
  { cx: 120, cy: 90, r: 30, o: 0.14 },
  { cx: 260, cy: 270, r: 36, o: 0.12 },
  { cx: 90, cy: 230, r: 10, o: 0.22 },
  { cx: 170, cy: 330, r: 18, o: 0.16 },
];

export default function DappledLight({ spots = DEFAULT_SPOTS, viewBox = '0 0 400 400' }) {
  const [, , vw, vh] = viewBox.split(' ').map(Number);
  return (
    <div className="dapple" aria-hidden="true">
      {spots.map((s, i) => (
        <span
          key={i}
          style={{
            left: `${(s.cx / vw) * 100}%`,
            top: `${(s.cy / vh) * 100}%`,
            width: `${((s.r * 2) / vw) * 100}%`,
            '--o': s.o,
            '--x': `${i % 2 ? 12 : -12}px`,
            '--y': `${i % 3 ? -8 : 8}px`,
            animationDuration: `${6 + i * 1.3}s`,
            animationDelay: `${i * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
}
