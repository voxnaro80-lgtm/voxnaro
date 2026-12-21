import { PILLARS, PILLARS_TAGLINE } from '../../../lib/pillars'

// Figma 1:534 — Section H: Brand Manifesto — the five pillars of VOXNARO.
export default function Manifesto() {
  return (
    <section id="manifesto" className="bg-[#fcfaec] pt-[64px] pb-[65px]">
      <div className="w-[1120px] max-w-[calc(100%-64px)] mx-auto text-center">
        <p className="pt-[8px] font-mono text-[9px] leading-[12px] tracking-[0.9px] text-[#747875] uppercase">
          VOXNARO PHILOSOPHY
        </p>
        <h2 className="mt-[24px] flex justify-center">
          <img loading="lazy" src="/assets/brand/logo-dark.png" alt="VOXNARO — Born from chaos" width={698} height={207} className="block h-[96px] w-auto" />
        </h2>
        <div className="mt-[56px] grid grid-cols-5 gap-[16px] text-left">
          {PILLARS.map((p) => (
            <div key={p.n} className="min-h-[144px] bg-[#f6f4e6] border-t-[2px] border-[#0a0d0b] px-[16px] pt-[29px] pb-[16px]">
              <p className="font-mono font-medium text-[9px] leading-[12px] tracking-[0.9px] text-[#747875] uppercase">
                PILLAR {p.n}
              </p>
              <h4 className="mt-[1px] font-display font-bold text-[15px] leading-[24px] xl:text-[18px] xl:leading-[27px] text-[#0a0d0b] uppercase">{p.title}</h4>
              <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#444845]">{p.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-[40px] font-sans italic text-[20px] leading-[28px] text-[#0a0d0b]">{PILLARS_TAGLINE}</p>
      </div>
    </section>
  )
}
