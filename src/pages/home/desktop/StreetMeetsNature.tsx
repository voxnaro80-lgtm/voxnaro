import { Link } from 'react-router-dom'
import { ROUTES } from '../../../lib/routes'

// Figma 1:445 — Section F: Street Meets Nature (campaign storytelling)
const imgCampaign = '/assets/484da42289f38d57.png'
const imgArrow = '/assets/232ba3b3b14e2ae4.svg'

export default function StreetMeetsNature() {
  return (
    <section id="street-meets-nature" className="relative h-[550px] overflow-hidden bg-[#202321]">
      <img loading="lazy" decoding="async"
        alt="VOXNARO Street Meets Nature — split composition from brutalist concrete to a misty river gorge"
        src={imgCampaign}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#202321]/90 via-[#202321]/45 to-transparent" />
      <div className="relative max-w-[1280px] mx-auto h-full px-[32px] pt-[113px]">
        <div className="w-[576px] flex flex-col">
          <p className="pt-[7px] font-mono text-[11px] leading-[14px] tracking-[0.88px] text-[#d2e9ce] uppercase">
            COLLECTION 01 // VISUAL ESSAY • 45°28'N 09°11'E
          </p>
          <h2 className="mt-[16px] font-display font-bold text-[48px] leading-[61.5px] tracking-[-1.2px] uppercase">
            <span className="block text-[#fcfaec]">FOLLOW YOUR</span>
            <span className="block text-[#ffb596]">OWN CURRENT</span>
          </h2>
          <p className="mt-[16px] font-sans text-[16px] leading-[26px] text-[#e5e3d6]">
            Where raw brutalist monoliths dissolve into surging water. Designed for bodies in motion, forged for the
            unpredictable rhythm of city streets and natural waterways.
          </p>
          <div className="mt-[16px] pt-[4px]">
            <Link
              to={ROUTES.about}
              className="group inline-flex items-center justify-center gap-[8px] w-[229px] h-[50px] bg-[#fcfaec] text-[#0a0d0b] font-mono font-bold text-[11px] leading-[14px] tracking-[1.06px] uppercase shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] hover:bg-white transition-colors"
            >
              DISCOVER VOXNARO
              <img loading="lazy" decoding="async" alt="" src={imgArrow} className="block size-[12px] transition-transform group-hover:translate-x-[3px]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
