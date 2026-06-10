/* eslint-disable @next/next/no-img-element */
// Official CrossFit BUX mark — transparent deer roundel in public/brand/.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function BuxLogo({
  size = 48,
  withWordmark = true,
}: {
  size?: number;
  withWordmark?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={`${basePath}/brand/logo-icon.png`}
        alt="CrossFit BUX"
        height={size}
        style={{ height: size, width: 'auto' }}
        className="select-none"
        draggable={false}
      />
      {withWordmark && (
        <div className="leading-none">
          <div className="text-2xl font-black tracking-tight text-bux-green">
            BUX <span className="text-bux-yellow drop-shadow-sm">MOBILITY</span>
          </div>
          <div className="text-[11px] font-bold text-bux-green-light tracking-widest">
            LET&rsquo;S GO BUX 🦌
          </div>
        </div>
      )}
    </div>
  );
}
