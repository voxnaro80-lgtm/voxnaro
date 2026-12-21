// Figma 1:257 — Section D: The Vox Experience (voice, sound & expression)
const imgRiverCurve = '/assets/59b86691638d1d02.svg'

// Waveform bars exactly as drawn in Figma (height px, color)
const bars: Array<[number, string]> = [
  [24, '#d2e9ce'], [48, '#d2e9ce'], [32, '#fcfaec'], [56, '#fcfaec'], [20, '#d2e9ce'],
  [64, '#fcfaec'], [40, '#fcfaec'], [56, '#d2e9ce'], [28, '#fcfaec'], [48, '#fcfaec'],
  [64, '#d2e9ce'], [16, '#fcfaec'], [36, '#d2e9ce'], [56, '#fcfaec'], [24, '#fcfaec'],
]

export default function VoxExperience() {
  return (
    <section
      id="vox-experience"
      className="bg-[#202321] border-b border-[#dcdacd] overflow-hidden pb-[65px] pt-[64px] px-[32px] relative"
    >
      <img loading="lazy" decoding="async" alt="" src={imgRiverCurve} className="absolute inset-y-0 left-[64px] right-[64px] h-full w-[calc(100%-128px)] pointer-events-none" />
      <div className="relative mx-auto max-w-[1440px] grid grid-cols-12 gap-[40px] items-center">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-[16px] pt-[2px]">
          <h2 className="pt-[4px] font-display font-bold text-[#fcfaec] text-[48px] leading-[52px] tracking-[-1.2px] uppercase">
            MAKE SOME
            <br />
            <span className="text-[#d2e9ce]">NOISE</span>
          </h2>
          <p className="max-w-[576px] font-sans text-[#dcdacd] text-[16px] leading-[26px] tracking-[-0.16px]">
            VOX is the resonance of the street — unfiltered voice, raw tempo, relentless ambition. We engineer garments that amplify
            your frequency while embracing the natural momentum of the cityscape.
          </p>
          <div className="backdrop-blur-[4px] bg-[#fcfaec0d] border border-[#fcfaec1a] flex flex-col gap-[8px] p-[17px] w-full max-w-[480px]">
            <div className="flex gap-[6px] items-end h-[64px] max-w-[448px]">
              {bars.map(([h, c], i) => (
                <span
                  key={i}
                  className="w-[6px] shrink-0 origin-bottom"
                  style={{
                    height: h,
                    background: c,
                    animation: `vox-bar ${0.6 + (i % 5) * 0.12}s ease-in-out ${i * 0.05}s infinite alternate`,
                  }}
                />
              ))}
            </div>
            <div className="border-t border-[#fcfaec1a] flex items-center justify-between pt-[5px]">
              <p className="font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">
                FREQUENCY SPECTRUM 40HZ - 22KHZ
              </p>
              <p className="font-mono font-medium text-[#ffb596] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">
                RESONANCE LOCKED
              </p>
            </div>
          </div>
        </div>

      </div>
      <style>{`@keyframes vox-bar { from { transform: scaleY(1) } to { transform: scaleY(0.35) } } @media (prefers-reduced-motion: reduce) { #vox-experience span { animation: none !important } }`}</style>
    </section>
  )
}
