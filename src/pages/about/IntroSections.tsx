const imgVox = "/assets/c7d04fb27be6e460.png";
const imgNaro = "/assets/65583e2792ab3f81.png";
const imgVector = "/assets/060a4e576d5da615.svg";
const imgVector1 = "/assets/5ddd4e5a7f95ec40.svg";
const imgVector2 = "/assets/b0f817aafa586e4f.svg";
const imgVector3 = "/assets/d09d2f7fca7d6205.svg";
const imgVector4 = "/assets/1d936f0c7f8e08f5.svg";
const imgVector5 = "/assets/bfc9a10a16ffadbb.svg";
const imgVector6 = "/assets/036b6f0a0c34f07d.svg";

/* 1:3297 — Topographic frequency coordinates bar */
export function CoordinatesBar() {
  return (
    <section className="bg-[#ebe8db] px-4 md:px-[32px] py-[8px] w-full overflow-x-auto [scrollbar-width:none]">
      <div className="flex items-center justify-between gap-x-6 gap-y-[8px] max-w-[1440px] w-max min-w-full mx-auto">
        <div className="flex gap-[16px] items-center shrink-0">
          <div className="flex gap-[4px] items-center">
            <span className="bg-[#c47653] shrink-0 size-[8px]" />
            <p className="font-mono font-bold leading-[12px] text-[#0a0d0b] text-[9px] tracking-[0.9px] uppercase whitespace-nowrap">
              {`LAB SPEC // 2025-ARCHIVE`}
            </p>
          </div>
          <p className="font-mono font-medium leading-[12px] text-[#c4c7c3] text-[9px] tracking-[0.9px] uppercase">/</p>
          <p className="font-mono font-medium leading-[12px] text-[#444845] text-[9px] tracking-[0.9px] uppercase whitespace-nowrap">
            {`ORIGIN: PACIFIC RIM [45°31'N 122°40'W]`}
          </p>
        </div>
        <div className="flex gap-[24.01px] items-center shrink-0">
          <p className="font-mono font-medium leading-[12px] text-[#5c5f5c] text-[9px] tracking-[0.72px] uppercase whitespace-nowrap">
            {`GEO-TOPOGRAPHY // SONIC PROTOCOL`}
          </p>
          <p className="bg-[#0a0d0b] px-[4px] py-[2px] font-mono font-bold leading-[12px] text-[#fcfaec] text-[9px] tracking-[0.72px] uppercase whitespace-nowrap">
            COLLECTION 01 ARCHIVE
          </p>
        </div>
      </div>
    </section>
  );
}

/* 1:3312 — Editorial hero header */
export function HeroHeader() {
  return (
    <section className="bg-[#fcfaec] px-5 md:px-[32px] pt-10 pb-6 md:py-[64px] w-full">
      <div className="flex flex-col lg:flex-row gap-8 lg:items-end lg:justify-between pb-[40px] max-w-[1440px] mx-auto">
        <div className="flex flex-col gap-[16px] max-w-[896px] min-w-0">
          <div className="flex gap-[8px] items-center flex-wrap">
            <p className="font-mono font-medium leading-[14px] text-[#4f644f] text-[11px] tracking-[0.55px] uppercase whitespace-nowrap">
              ARCHIVE MANIFESTO VOL. 01
            </p>
            <span className="bg-[#c4c7c3] h-px shrink-0 w-[48px]" />
            <p className="font-mono font-medium leading-[12px] text-[#747875] text-[9px] tracking-[0.72px] uppercase whitespace-nowrap">
              PACIFIC TECTONICS
            </p>
          </div>
          <h1 className="font-display font-bold text-[#0a0d0b] uppercase text-[44px] leading-[44px] tracking-[-2.2px] md:text-[60px] md:leading-[60px] md:tracking-[-3px] xl:text-[72px] xl:leading-[72px] xl:tracking-[-3.6px]">
            THE ESSENCE
            <br />
            OF VOXNARO
          </h1>
          <p className="max-w-[672px] pt-[4px] font-sans font-normal leading-[24px] text-[#444845] text-[16px] tracking-[-0.16px]">
            The collision of concrete streets and natural currents. An independent fashion laboratory born along the
            rain-swept tectonic ridges of the Pacific Rim, dedicated to heavy-duty urban transit and natural fluid
            adaptation.
          </p>
        </div>
        <aside className="bg-[#f0eee1] drop-shadow-[0px_1px_1px_#0000000d] flex flex-col justify-end p-[24px] shrink-0 w-full lg:w-[320px]">
          <div className="flex items-baseline justify-between text-[9px] tracking-[0.72px] uppercase w-full whitespace-nowrap">
            <p className="font-mono font-medium leading-[12px] text-[#747875]">FOUNDATION</p>
            <p className="font-mono font-bold leading-[12px] text-[#0a0d0b]">01.CURRENT</p>
          </div>
          <blockquote className="pt-[16px] font-sans font-normal leading-[18px] text-[#1c1c14] text-[12px] tracking-[0.12px] lg:pr-[22px]">
            “Water does not surrender to rock; it routes around, cuts through, and carves monoliths over time.”
          </blockquote>
          <p className="pt-[20px] font-mono font-bold leading-[12px] text-[#4f644f] text-[9px] tracking-[0.9px] uppercase">
            TACTICAL SPEC 350GSM
          </p>
        </aside>
      </div>
    </section>
  );
}

/* 1:3336 — The duality etymology (split columns) */
type Column = {
  tag: string;
  tagBg: string;
  tagColor: string;
  latin: string;
  img: string;
  overlay: string;
  overlayBg: string;
  overlayColor: string;
  title: string;
  body: string;
  chartLabel: string;
  chartValue: string;
  chartValueColor: string;
  bullet: string;
  items: string[];
  extraPb?: boolean;
  chart: React.ReactNode;
};

const VoxChart = (
  <div className="h-[40px] overflow-clip relative shrink-0 w-full">
    <div className="absolute inset-[-38.77%_0_-39.75%_0]">
      <div className="absolute inset-[-1.53%_0_-1.54%_-0.12%]">
        <img loading="lazy" decoding="async" alt="" className="block max-w-none size-full" src={imgVector} />
      </div>
    </div>
    <div className="absolute inset-[87.5%_64.25%_-2.5%_34.25%]">
      <img loading="lazy" decoding="async" alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector1} />
    </div>
    <div className="absolute inset-[72.5%_29.25%_12.5%_69.25%]">
      <img loading="lazy" decoding="async" alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector2} />
    </div>
  </div>
);

const NaroChart = (
  <div className="h-[40px] overflow-clip relative shrink-0 w-full">
    <div className="absolute bottom-1/4 left-0 right-0 top-1/4">
      <div className="absolute inset-[-5.48%_0_-5.47%_0]">
        <img loading="lazy" decoding="async" alt="" className="block max-w-none size-full" src={imgVector3} />
      </div>
    </div>
    <div className="absolute inset-[12.5%_0]">
      <div className="absolute inset-[-1.83%_0]">
        <img loading="lazy" decoding="async" alt="" className="block max-w-none size-full" src={imgVector4} />
      </div>
    </div>
    <div className="absolute inset-[67.5%_69.25%_17.5%_29.25%]">
      <img loading="lazy" decoding="async" alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector5} />
    </div>
    <div className="absolute inset-[30%_39.25%_55%_59.25%]">
      <img loading="lazy" decoding="async" alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector6} />
    </div>
  </div>
);

const COLUMNS: Column[] = [
  {
    tag: "01 // VOX",
    tagBg: "bg-[#ebe8db]",
    tagColor: "text-[#0a0d0b]",
    latin: "[LATIN: VOX — THE VOICE]",
    img: imgVox,
    overlay: "METRO SPEC // SUBWAY REVERB",
    overlayBg: "bg-[#202321e6]",
    overlayColor: "text-[#fcfaec]",
    title: "THE VOICE // STREET CULTURE & SONIC TENSION",
    body: "VOX is the sonic friction of metropolitan asphalt: basement dub systems rattling train tunnels, pirate radio relays, concrete amphitheaters, and the collective noise of independent protest. It represents aggressive self-determination and unyielding youth assertion in the face of bureaucratic uniformity.",
    chartLabel: "SUB-BASS RESONANCE",
    chartValue: "108.4 HZ PEAK",
    chartValueColor: "text-[#0a0d0b]",
    bullet: "bg-[#0a0d0b]",
    items: [
      "SUB-SURFACE FREQUENCY ACOUSTIC SHIELDING",
      "TACTICAL DROP-POCKET ARRAY FOR RECORDING RIGS",
      "REFLECTIVE GRAPHIC TYPOGRAPHY FOR NIGHT MOVEMENT",
    ],
    chart: VoxChart,
  },
  {
    tag: "02 // NARO",
    tagBg: "bg-[#d2e9ce]",
    tagColor: "text-[#4f644f]",
    latin: "[PROTO-CELTIC: NARO — TO FLOW / CURRENT]",
    img: imgNaro,
    overlay: "FLUVIAL DYNAMICS // TORRENT SPEC",
    overlayBg: "bg-[#4f644fe6]",
    overlayColor: "text-white",
    title: "THE FLOW // FLUVIAL GEOMORPHOLOGY",
    body: "NARO embodies the ancient patience of water tearing ravines through sheer granite. It governs our ergonomic silhouette patterns: dynamic kinetic darts, hydrostatic barrier membranes, and articulated panels that move seamlessly with human anatomy whether scaling subway stairs or storm-drenched coastlines.",
    chartLabel: "FLOW DISCHARGE PROFILE",
    chartValue: "342 M³/SEC TURBULENT",
    chartValueColor: "text-[#4f644f]",
    bullet: "bg-[#4f644f]",
    items: [
      "HYDROSTATIC 20,000MM WATER COLUMN RESISTANCE",
      "ERGONOMIC 4-WAY DIAGONAL ARM-SWING ARTICULATION",
      "BIO-MIMETIC MOISTURE CAPILLARY EVACUATION FIBERS",
    ],
    extraPb: true,
    chart: NaroChart,
  },
];

export function DualityEtymology() {
  return (
    <section id="etymology" className="bg-[#f6f4e6] px-4 md:px-[32px] py-12 md:py-[64px] w-full">
      <div className="flex flex-col gap-8 md:gap-[40px] max-w-[1440px] mx-auto">
        <div className="flex flex-col gap-3 lg:flex-row lg:justify-between lg:items-start uppercase">
          <div className="flex flex-col gap-[7px] lg:pt-[9px]">
            <p className="font-mono font-bold leading-[12px] text-[#c47653] text-[9px] tracking-[0.9px]">
              {`ETYMOLOGY & PHILOSOPHY`}
            </p>
            <h2 className="font-display font-semibold text-[#0a0d0b] text-[26px] leading-[32px] md:text-[32px] md:leading-[38px] tracking-[-0.8px]">
              THE DUAL ARCHETYPE
            </h2>
          </div>
          <p className="font-mono font-medium leading-[14px] text-[#747875] text-[11px] tracking-[0.55px] lg:pt-[7px] lg:whitespace-nowrap">
            VOX [METROPOLITAN NOISE] + NARO [FLUVIAL VELOCITY]
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-[40px] items-start">
          {COLUMNS.map((c) => (
            <article
              key={c.tag}
              className={`bg-[#fcfaec] min-w-0 overflow-clip p-5 md:p-[40px] ${c.extraPb ? "lg:pb-[70px]" : ""} shadow-[0px_1px_2px_0px_#0000000d]`}
            >
              <div className="flex flex-col gap-[24px] w-full">
                <div className="flex items-center justify-between gap-3 w-full">
                  <p className={`${c.tagBg} ${c.tagColor} px-[8px] py-[4px] font-mono font-bold leading-[16px] text-[13px] tracking-[0.65px] uppercase whitespace-nowrap`}>
                    {c.tag}
                  </p>
                  <p className="font-mono font-medium leading-[12px] text-[#747875] text-[9px] tracking-[0.9px] uppercase text-right">
                    {c.latin}
                  </p>
                </div>
                <div className="bg-[#ebe8db] aspect-[406/320] lg:aspect-auto lg:h-[320px] overflow-clip relative w-full">
                  <img loading="lazy" decoding="async" alt="" className="absolute inset-0 size-full object-cover" src={c.img} />
                  <p className={`absolute ${c.overlayBg} ${c.overlayColor} bottom-[8px] left-[8px] px-[8px] py-[4px] font-mono font-medium leading-[12px] text-[9px] tracking-[0.9px] uppercase whitespace-nowrap`}>
                    {c.overlay}
                  </p>
                </div>
                <div className="flex flex-col gap-[8px] pt-[4px] w-full">
                  <h3 className="font-display font-semibold leading-[26px] md:leading-[30px] text-[#0a0d0b] text-[20px] md:text-[24px] tracking-[-0.24px] uppercase">
                    {c.title}
                  </h3>
                  <p className="font-sans font-normal leading-[21px] text-[#444845] text-[14px]">{c.body}</p>
                </div>
                <div className="bg-white flex flex-col gap-[4px] p-[16px] w-full">
                  <div className="flex items-center justify-between gap-3 w-full">
                    <p className="font-mono font-medium leading-[12px] text-[#747875] text-[9px] tracking-[0.72px] uppercase whitespace-nowrap">
                      {c.chartLabel}
                    </p>
                    <p className={`font-mono font-bold leading-[12px] ${c.chartValueColor} text-[9px] tracking-[0.72px] uppercase whitespace-nowrap`}>
                      {c.chartValue}
                    </p>
                  </div>
                  {c.chart}
                </div>
                <ul className="flex flex-col gap-[4px] pt-[4px] w-full">
                  {c.items.map((it) => (
                    <li key={it} className="flex gap-[8px] items-start lg:items-center w-full">
                      <span className={`${c.bullet} shrink-0 size-[6px] mt-[4px] lg:mt-0`} />
                      <span className="font-mono font-medium leading-[14px] text-[#444845] text-[11px] tracking-[0.66px] uppercase lg:whitespace-nowrap">
                        {it}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
