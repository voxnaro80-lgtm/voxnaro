// Figma 1:534 — Section H: Brand Manifesto
const PILLARS = [
  { n: '01', title: 'VOICE', body: 'Unfiltered, loud, and unapologetic self-assertion in every seam.' },
  { n: '02', title: 'FLUIDITY', body: 'Motion ergonomics built to adapt to shifting city topographies.' },
  { n: '03', title: 'ENDURANCE', body: 'Industrial-strength stitchwork and all-weather fabric membranes.' },
  { n: '04', title: 'IDENTITY', body: 'No generic trends. Exclusive numbered drops crafted for the archive.' },
]

export default function Manifesto() {
  return (
    <section id="manifesto" className="bg-[#fcfaec] pt-[64px] pb-[65px]">
      <div className="w-[896px] max-w-[calc(100%-64px)] mx-auto text-center">
        <p className="pt-[8px] font-mono text-[9px] leading-[12px] tracking-[0.9px] text-[#747875] uppercase">
          VOXNARO PHILOSOPHY
        </p>
        <h2 className="mt-[17px] font-display font-bold text-[48px] leading-[53.5px] tracking-[-1.2px] text-[#0a0d0b] uppercase">
          BORN FROM CHAOS.
          <br />
          BUILT TO MOVE.
        </h2>
        <p className="mt-[16px] font-sans text-[16px] leading-[26px] text-[#444845]">
          We do not design for stillness. VOXNARO was conceived at the collision point of urban noise and
          hydrodynamics. We believe self-expression is not passive — it is a surging current, carving paths through
          concrete, undefeated by routine. The voice of a new generation.
        </p>
        <div className="mt-[56px] grid grid-cols-4 gap-[16px] text-left">
          {PILLARS.map((p) => (
            <div key={p.n} className="h-[144px] bg-[#f6f4e6] border-t-[2px] border-[#0a0d0b] px-[16px] pt-[29px]">
              <p className="font-mono font-medium text-[9px] leading-[12px] tracking-[0.9px] text-[#747875] uppercase">
                PILLAR {p.n}
              </p>
              <h4 className="mt-[1px] font-display font-bold text-[18px] leading-[27px] text-[#0a0d0b] uppercase">{p.title}</h4>
              <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#444845]">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
