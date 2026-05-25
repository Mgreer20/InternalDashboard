import React from 'react';

// SVG symbols drawn inside each room element
export default function RoomSymbol({ el, def }) {
  const { x, y, w, h, type } = el;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const color = def.stroke;
  const alpha = 0.5;

  // Don't draw if too small
  if (w < 50 || h < 40) return null;

  const scale = Math.min(w, h) / 140;
  const s = Math.max(0.4, Math.min(1.2, scale));

  const g = (content) => (
    <g transform={`translate(${cx},${cy - 8}) scale(${s})`} style={{ pointerEvents: 'none' }} opacity={alpha}>
      {content}
    </g>
  );

  switch (type) {
    case 'master_bed':
    case 'bedroom':
      return g(<>
        <rect x={-30} y={-25} width={60} height={45} rx={4} fill="none" stroke={color} strokeWidth={2} />
        <rect x={-30} y={-25} width={60} height={18} rx={4} fill={color} opacity={0.4} />
        <circle cx={-16} cy={-16} r={6} fill={color} opacity={0.7} />
        <circle cx={16} cy={-16} r={6} fill={color} opacity={0.7} />
      </>);

    case 'living':
      return g(<>
        <rect x={-35} y={5} width={70} height={22} rx={8} fill="none" stroke={color} strokeWidth={2} />
        <rect x={-35} y={5} width={15} height={22} rx={8} fill={color} opacity={0.3} />
        <rect x={20} y={5} width={15} height={22} rx={8} fill={color} opacity={0.3} />
        <rect x={-28} y={-20} width={56} height={22} rx={4} fill="none" stroke={color} strokeWidth={2} />
      </>);

    case 'kitchen':
      return g(<>
        <rect x={-30} y={-25} width={60} height={15} rx={2} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={-15} cy={-17} r={5} fill="none" stroke={color} strokeWidth={1.5} />
        <circle cx={0} cy={-17} r={5} fill="none" stroke={color} strokeWidth={1.5} />
        <circle cx={15} cy={-17} r={5} fill="none" stroke={color} strokeWidth={1.5} />
        <rect x={-10} y={0} width={20} height={16} rx={2} fill="none" stroke={color} strokeWidth={1.5} />
      </>);

    case 'dining':
      return g(<>
        <ellipse cx={0} cy={0} rx={22} ry={15} fill="none" stroke={color} strokeWidth={2} />
        {[-18,18].map((dx,i) => <circle key={i} cx={dx} cy={0} r={6} fill="none" stroke={color} strokeWidth={1.5} />)}
        {[-10,10].map((dy,i) => <circle key={i} cx={0} cy={dy*1.3} r={6} fill="none" stroke={color} strokeWidth={1.5} />)}
      </>);

    case 'office':
      return g(<>
        <rect x={-28} y={-20} width={56} height={30} rx={3} fill="none" stroke={color} strokeWidth={2} />
        <rect x={-20} y={-8} width={40} height={20} rx={2} fill="none" stroke={color} strokeWidth={1.5} />
        <rect x={-4} y={12} width={8} height={4} rx={1} fill={color} opacity={0.5} />
      </>);

    case 'garage':
      return g(<>
        <rect x={-35} y={-20} width={70} height={40} rx={3} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={-20} cy={0} r={12} fill="none" stroke={color} strokeWidth={1.5} />
        <circle cx={20} cy={0} r={12} fill="none" stroke={color} strokeWidth={1.5} />
        <circle cx={-20} cy={0} r={3} fill={color} opacity={0.5} />
        <circle cx={20} cy={0} r={3} fill={color} opacity={0.5} />
      </>);

    case 'master_bath':
      return g(<>
        <rect x={-28} y={-20} width={35} height={22} rx={8} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={10} cy={-6} r={9} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={10} cy={-6} r={2} fill={color} opacity={0.5} />
        <rect x={-26} y={5} width={20} height={12} rx={2} fill="none" stroke={color} strokeWidth={1.5} />
      </>);

    case 'full_bath':
      return g(<>
        <rect x={-22} y={-18} width={44} height={22} rx={8} fill="none" stroke={color} strokeWidth={2} />
        <rect x={-15} y={7} width={16} height={10} rx={2} fill="none" stroke={color} strokeWidth={1.5} />
        <circle cx={12} cy={10} r={8} fill="none" stroke={color} strokeWidth={1.5} />
      </>);

    case 'half_bath':
      return g(<>
        <circle cx={0} cy={-8} r={10} fill="none" stroke={color} strokeWidth={2} />
        <rect x={-8} y={5} width={16} height={12} rx={3} fill="none" stroke={color} strokeWidth={1.5} />
      </>);

    case 'laundry':
      return g(<>
        <circle cx={-10} cy={0} r={12} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={-10} cy={0} r={5} fill="none" stroke={color} strokeWidth={1.5} />
        <circle cx={12} cy={0} r={12} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={12} cy={0} r={5} fill="none" stroke={color} strokeWidth={1.5} />
      </>);

    case 'walkin_closet':
    case 'closet':
      return g(<>
        <line x1={-25} y1={0} x2={25} y2={0} stroke={color} strokeWidth={2} />
        {[-20,-10,0,10,20].map(dx => (
          <line key={dx} x1={dx} y1={0} x2={dx} y2={14} stroke={color} strokeWidth={1.5} />
        ))}
        <rect x={-28} y={-18} width={56} height={32} rx={2} fill="none" stroke={color} strokeWidth={1.5} />
      </>);

    case 'pantry':
      return g(<>
        <rect x={-20} y={-20} width={40} height={40} rx={2} fill="none" stroke={color} strokeWidth={1.5} />
        {[-8,0,8].map(dy => <line key={dy} x1={-16} y1={dy} x2={16} y2={dy} stroke={color} strokeWidth={1} />)}
      </>);

    case 'washer':
      return g(<>
        <rect x={-18} y={-18} width={36} height={36} rx={4} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={0} cy={2} r={12} fill="none" stroke={color} strokeWidth={1.5} />
        <circle cx={0} cy={2} r={4} fill={color} opacity={0.4} />
      </>);

    case 'dryer':
      return g(<>
        <rect x={-18} y={-18} width={36} height={36} rx={4} fill="none" stroke={color} strokeWidth={2} />
        <circle cx={0} cy={2} r={12} fill="none" stroke={color} strokeWidth={1.5} />
        {[0,45,90,135,180,225,270,315].map(a => {
          const r1 = 5, r2 = 10;
          const rad = a * Math.PI / 180;
          return <line key={a} x1={Math.cos(rad)*r1} y1={2+Math.sin(rad)*r1} x2={Math.cos(rad)*r2} y2={2+Math.sin(rad)*r2} stroke={color} strokeWidth={1.5} />;
        })}
      </>);

    case 'ac_unit':
      return g(<>
        <rect x={-22} y={-16} width={44} height={32} rx={4} fill="none" stroke={color} strokeWidth={2} />
        {[-12,-4,4,12].map(dx => <line key={dx} x1={dx} y1={-10} x2={dx} y2={10} stroke={color} strokeWidth={1.5} />)}
        <line x1={-20} y1={0} x2={20} y2={0} stroke={color} strokeWidth={2} />
      </>);

    case 'water_heater':
      return g(<>
        <ellipse cx={0} cy={0} rx={14} ry={18} fill="none" stroke={color} strokeWidth={2} />
        <line x1={0} y1={-18} x2={0} y2={-24} stroke={color} strokeWidth={2} />
        <line x1={-6} y1={-22} x2={6} y2={-22} stroke={color} strokeWidth={2} />
        <ellipse cx={0} cy={0} rx={8} ry={10} fill={color} opacity={0.2} />
      </>);

    case 'stairs':
      return g(<>
        {[0,1,2,3,4,5,6,7].map(i => (
          <rect key={i} x={-22} y={-28+i*8} width={44} height={8}
            fill="none" stroke={color} strokeWidth={1.5}
          />
        ))}
        <line x1={-22} y1={-28} x2={22} y2={28} stroke={color} strokeWidth={1.5} strokeDasharray="4,2" />
      </>);

    case 'porch':
      return g(<>
        <rect x={-35} y={-15} width={70} height={28} rx={2} fill="none" stroke={color} strokeWidth={2} strokeDasharray="6,3" />
        {[-24,-8,8,24].map(dx => <circle key={dx} cx={dx} cy={0} r={4} fill={color} opacity={0.4} />)}
      </>);

    default:
      return null;
  }
}
