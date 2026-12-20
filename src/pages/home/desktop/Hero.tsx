import { Link } from 'react-router-dom'
import { ROUTES } from '../../../lib/routes'

const imgHero = "/assets/c477632d72187eeb.png";
const imgPlus = "/assets/995237a83f575df0.svg";
const imgArrowDownRight = "/assets/2b79cd16aa00970e.svg";
const imgWave = "/assets/08aec6a9339b34da.svg";
const imgCheck = "/assets/0e15928f0e4d99d1.svg";
const imgDrop = "/assets/3f3d1f1732033b7d.svg";
const imgStar = "/assets/3c4102d3942c7103.svg";

const specs = [
  { icon: imgCheck, label: '100% HEAVYWEIGHT ORGANIC 480GSM COTTON' },
  { icon: imgDrop, label: 'WATER-REPELLENT MEMBRANE' },
  { icon: imgStar, label: 'LIMITED RUN 500 UNITS' },
]

export default function Hero() {
  return (
    <section id="hero" className="bg-[#f6f4e6] border-b border-[#dcdacd] pb-[25px] pt-[24px] px-[32px]">
      <div className="mx-auto max-w-[1440px] grid grid-cols-12 gap-[24px]">
        {/* Left: content */}
        <div className="col-[1/span_5] flex flex-col items-start justify-center self-center">
          <div className="flex gap-[4px] items-center">
            <div className="bg-[#411400] size-[10px]" />
            <p className="font-mono font-bold text-[#411400] text-[11px] leading-[14px] tracking-[1.1px] uppercase whitespace-nowrap">
              COLLECTION 03 // URBAN CURRENT
            </p>
          </div>
          <h1 className="pt-[16px] font-display font-bold text-[#0a0d0b] text-[56px] leading-[58px] tracking-[-2.8px] xl:text-[72px] xl:leading-[72px] xl:tracking-[-3.6px] uppercase">
            FIND YOUR
            <br />
            <span className="bg-clip-text bg-gradient-to-r from-[#0a0d0b] via-[#444845] to-[#4f644f] text-transparent">FLOW</span>
          </h1>
          <div className="pt-[16px] w-full">
            <div className="bg-[#ebe8db] border-l-2 border-[#0a0d0b] flex flex-col gap-[4px] pl-[10px] pr-[8px] py-[8px] w-full">
              <p className="font-mono font-semibold text-[#0a0d0b] text-[11px] leading-[14px] tracking-[0.55px] uppercase">
                BORN FROM CHAOS. MADE TO MOVE.
              </p>
              <p className="font-sans font-normal text-[#444845] text-[14px] leading-[21px]">
                Metropolitan pavement colliding with fluvial geomorphology. Tectonic garments engineered for unpredictable urban density.
              </p>
            </div>
          </div>
          <div className="pt-[16px] w-full">
            <div className="flex flex-wrap gap-[8px] items-center pt-[4px]">
              <Link
                to={ROUTES.shop}
                className="bg-[#202321] flex gap-[4px] items-center px-[40px] py-[16px] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] hover:bg-[#0a0d0b] transition-colors"
              >
                <span className="font-mono font-bold text-[#fcfaec] text-[11px] leading-[14px] tracking-[1.1px] uppercase whitespace-nowrap">
                  SHOP THE COLLECTION
                </span>
                <img loading="lazy" decoding="async" alt="" className="block size-[18px]" src={imgArrowDownRight} />
              </Link>
              <Link
                to={ROUTES.about}
                className="border border-[#0a0d0b] flex gap-[4px] items-center px-[25px] py-[17px] hover:bg-[#ebe8db] transition-colors"
              >
                <img loading="lazy" decoding="async" alt="" className="block size-[18px]" src={imgWave} />
                <span className="font-mono font-semibold text-[#0a0d0b] text-[11px] leading-[14px] tracking-[0.55px] uppercase whitespace-nowrap">
                  EXPLORE CAMPAIGN
                </span>
              </Link>
            </div>
          </div>
          <div className="pt-[16px] w-full">
            <ul className="min-h-[48px] flex flex-wrap content-center items-center gap-x-[8px] gap-y-[6px]">
              {specs.map((s, i) => (
                <li key={s.label} className="flex gap-[8px] items-center">
                  <span className="flex gap-[4px] items-center">
                    <img loading="lazy" decoding="async" alt="" className="block h-[14px] w-[14.02px]" src={s.icon} />
                    <span className="font-mono font-medium text-[#747875] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">
                      {s.label}
                    </span>
                  </span>
                  {i < specs.length - 1 && (
                    <span className="font-mono font-medium text-[#747875] text-[9px] leading-[12px] px-[4px]">•</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: campaign visual */}
        <div className="col-[6/span_7] relative bg-[#f0eee1] overflow-hidden h-[400px] xl:h-[480.8px] shadow-[0px_20px_25px_-5px_#0000001a,0px_8px_10px_-6px_#0000001a]">
          <img fetchPriority="high" decoding="async"
            alt="Model in oversized hoodie on wet asphalt with steel bridge reflection"
            className="absolute inset-0 size-full object-cover"
            src={imgHero}
          />
          <Link
            to={ROUTES.hoodie}
            className="absolute left-[53.36%] top-[33.33%] backdrop-blur-[12px] bg-[#fcfaecf2] flex gap-[4px] items-center px-[8px] py-[6px] shadow-[0px_10px_15px_-3px_#0000001a,0px_4px_6px_-4px_#0000001a] hover:bg-white transition-colors"
          >
            <span className="bg-[#411400] rounded-full size-[8px]" />
            <span className="font-mono font-bold text-[#0a0d0b] text-[9px] leading-[12px] tracking-[0.45px] uppercase whitespace-nowrap">
              C-03 HOODIE • $165
            </span>
            <img loading="lazy" decoding="async" alt="" className="block h-[14px] w-[14.02px]" src={imgPlus} />
          </Link>
          <div className="absolute bottom-[16px] left-[16px] max-w-[calc(100%-32px)] backdrop-blur-[12px] bg-[#202321e6] border-l-2 border-[#ffb596] flex gap-[16px] items-center pl-[10px] pr-[8px] py-[8px]">
            <div className="flex flex-col">
              <p className="font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.9px] uppercase whitespace-nowrap">
                LOCATION // TECTONIC REFLECT
              </p>
              <p className="font-mono font-bold text-[#fcfaec] text-[11px] leading-[14px] tracking-[0.55px]">
                PORTLAND RIVERFRONT 45.5152° N, 122.6784° W
              </p>
            </div>
            <div className="flex flex-col items-end">
              <p className="font-mono font-medium text-[#d2e9ce] text-[9px] leading-[12px] tracking-[0.72px] text-right whitespace-nowrap">ELEVATION: 15M</p>
              <p className="font-mono font-medium text-[#d2e9ce] text-[9px] leading-[12px] tracking-[0.72px] text-right whitespace-nowrap">TIDE: SURGING</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
