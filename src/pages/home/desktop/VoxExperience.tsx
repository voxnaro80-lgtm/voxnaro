import { useEffect, useState } from 'react'

// Figma 1:257 — Section D: The Vox Experience (voice, sound & expression)
const imgRiverCurve = '/assets/59b86691638d1d02.svg'
const imgSoundIcon = '/assets/9b4b4b14261514c5.svg'
const imgDisc = '/assets/5dd06db39b4334cd.svg'
const imgPlay = '/assets/f1e8464de067d2d2.svg'

// Waveform bars exactly as drawn in Figma (height px, color)
const bars: Array<[number, string]> = [
  [24, '#d2e9ce'], [48, '#d2e9ce'], [32, '#fcfaec'], [56, '#fcfaec'], [20, '#d2e9ce'],
  [64, '#fcfaec'], [40, '#fcfaec'], [56, '#d2e9ce'], [28, '#fcfaec'], [48, '#fcfaec'],
  [64, '#d2e9ce'], [16, '#fcfaec'], [36, '#d2e9ce'], [56, '#fcfaec'], [24, '#fcfaec'],
]

const TOTAL = 45 * 60 + 20 // 34:18 elapsed + 11:02 remaining in the design
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function VoxExperience() {
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(34 * 60 + 18)

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setPos((p) => (p + 1 >= TOTAL ? 0 : p + 1)), 1000)
    return () => clearInterval(t)
  }, [playing])

  return (
    <section
      id="vox-experience"
      className="bg-[#202321] border-b border-[#dcdacd] overflow-hidden pb-[65px] pt-[64px] px-[32px] relative"
    >
      <img loading="lazy" decoding="async" alt="" src={imgRiverCurve} className="absolute inset-y-0 left-[64px] right-[64px] h-full w-[calc(100%-128px)] pointer-events-none" />
      <div className="relative mx-auto max-w-[1440px] grid grid-cols-12 gap-[40px] items-center">
        <div className="col-span-7 flex flex-col gap-[16px] pt-[2px]">
          <div className="self-start bg-[#fcfaec1a] flex gap-[4px] items-center px-[4px] py-[2px]">
            <span className="relative h-[14px] w-[14.02px] shrink-0">
              <img loading="lazy" decoding="async" alt="" src={imgSoundIcon} className="absolute inset-[8.33%_12.62%_8.33%_12.48%] block size-auto max-w-none" />
            </span>
            <p className="font-mono font-medium text-[#ffb596] text-[9px] leading-[12px] tracking-[0.9px] uppercase whitespace-nowrap">
              {'SONIC FLUVIAL ARCHIVE // FREQ 108.4'}
            </p>
          </div>
          <h2 className="pt-[4px] font-display font-bold text-[#fcfaec] text-[48px] leading-[52px] tracking-[-1.2px] uppercase">
            MAKE SOME
            <br />
            <span className="text-[#d2e9ce]">NOISE</span>
          </h2>
          <p className="max-w-[576px] font-sans text-[#dcdacd] text-[16px] leading-[26px] tracking-[-0.16px]">
            VOX is the resonance of the street — unfiltered voice, raw tempo, relentless ambition. We engineer garments that amplify
            your frequency while embracing the natural momentum of the cityscape.
          </p>
          <div className="backdrop-blur-[4px] bg-[#fcfaec0d] border border-[#fcfaec1a] flex flex-col gap-[8px] p-[17px] w-full">
            <div className="flex gap-[6px] items-end h-[64px] max-w-[448px]">
              {bars.map(([h, c], i) => (
                <span
                  key={i}
                  className="w-[6px] shrink-0 origin-bottom"
                  style={{
                    height: h,
                    background: c,
                    animation: playing ? `vox-bar ${0.6 + (i % 5) * 0.12}s ease-in-out ${i * 0.05}s infinite alternate` : undefined,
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

        <div className="col-span-5 relative backdrop-blur-[12px] bg-[#fcfaec1a] border border-[#fcfaec33] flex flex-col p-[25px] shadow-[0px_25px_50px_-12px_#00000040]">
          <div className="border-b border-[#fcfaec1a] flex items-center justify-between pb-[9px]">
            <div className="flex gap-[6px] items-center">
              <span className={`bg-[#d2e9ce] rounded-full size-[8px] ${playing ? 'animate-pulse' : ''}`} />
              <p className="font-mono font-medium text-[#d2e9ce] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">LIVE STREAM</p>
            </div>
            <p className="font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">
              VOX RUNWAY ARCHIVE #03
            </p>
          </div>
          <div className="flex gap-[16px] items-center pt-[16px]">
            <div className="bg-[#ebe8db] flex items-center justify-center shrink-0 size-[64px]">
              <img loading="lazy" decoding="async" alt="" src={imgDisc} className={`block size-[32px] ${playing ? 'animate-spin [animation-duration:3s]' : ''}`} />
            </div>
            <div className="flex flex-col pb-[3px] min-w-0">
              <h4 className="font-display font-bold text-[#fcfaec] text-[18px] leading-[24px] uppercase">CURRENT FREQUENCY 03</h4>
              <p className="pb-[9px] font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.72px] uppercase">
                {'124 BPM // MIXED BY TECTONIC SOUND LAB'}
              </p>
              <p className="font-mono font-medium text-[#d2e9ce] text-[9px] leading-[12px] tracking-[0.72px]">45:12 / 60:00 • HIGH FIDELITY STEREO</p>
            </div>
          </div>
          <div className="flex flex-col gap-[4px] pt-[16px]">
            <div
              className="bg-[#fcfaec33] h-[4px] relative w-full cursor-pointer"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                setPos(Math.round(((e.clientX - r.left) / r.width) * TOTAL))
              }}
            >
              <div className="absolute bg-[#d2e9ce] inset-y-0 left-0" style={{ width: `${(pos / TOTAL) * 100}%` }} />
            </div>
            <div className="flex items-start justify-between">
              <p className="font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.72px]">{fmt(pos)}</p>
              <p className="font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.72px]">-{fmt(TOTAL - pos)}</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-[20px]">
            <button type="button" onClick={() => setPlaying((p) => !p)} className="flex gap-[4px] items-center hover:opacity-80">
              <img loading="lazy" decoding="async" alt="" src={imgPlay} className="block h-[24px] w-[24.02px]" />
              <span className="font-mono font-bold text-[#fcfaec] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">
                {playing ? 'PAUSE TRACK' : 'STREAM TRACK'}
              </span>
            </button>
            <a
              href="https://open.spotify.com"
              target="_blank"
              rel="noreferrer"
              className="font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.72px] uppercase underline whitespace-nowrap hover:text-white"
            >
              LISTEN ON SPOTIFY
            </a>
          </div>
        </div>
      </div>
      <style>{`@keyframes vox-bar { from { transform: scaleY(1) } to { transform: scaleY(0.35) } }`}</style>
    </section>
  )
}
