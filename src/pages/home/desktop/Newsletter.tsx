import { useState, type FormEvent } from 'react'

// Figma 1:566 — Section I: Newsletter & VIP Current Club
const PERKS = ['NO SPAM PROMISE', 'INSTANT 10% DISCOUNT CODE', '1-CLICK OPT-OUT']

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? 'done' : 'error')
  }

  return (
    <section id="newsletter" className="bg-[#f6f4e6] pt-[64px] pb-[64px]">
      <div className="max-w-[1280px] mx-auto px-[32px]">
        <div className="relative h-[368px] overflow-hidden bg-[#202321] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] px-[64px] pt-[64px]">
          {/* decorative topographic rings (1:569, 1:568) */}
          <span aria-hidden className="absolute left-[928px] top-[80px] size-[384px] rounded-full border border-[#fcfaec]/10" />
          <span aria-hidden className="absolute left-[1008px] top-[160px] size-[256px] rounded-full border border-[#fcfaec]/10" />

          <div className="relative w-[672px]">
            <p className="pt-[8px] flex items-center gap-[4px] font-mono font-medium text-[9px] leading-[12px] tracking-[0.9px] text-[#ffb596] uppercase">
              <span className="size-[8px] rounded-full bg-[#ffb596]" />
              VIP ARCHIVE ACCESS // DROP PRIORITY
            </p>
            <h2 className="mt-[16px] font-display font-bold text-[48px] leading-[56px] tracking-[-1.2px] text-[#fcfaec] uppercase">
              STAY IN THE CURRENT
            </h2>
            <p className="mt-[16px] font-sans text-[16px] leading-[24px] text-[#dcdacd]">
              Receive private drop access 2 hours before general release, unreleased lookbooks, and invitations to VOX
              underground listening sessions in Berlin, Tokyo, and New York.
            </p>

            {state === 'done' ? (
              <div role="status" className="mt-[20px] h-[32px] flex items-center gap-[8px] font-mono font-bold text-[11px] leading-[14px] tracking-[1px] text-[#d2e9ce] uppercase">
                <span className="size-[8px] rounded-full bg-[#d2e9ce]" />
                YOU'RE IN THE CURRENT — CHECK YOUR INBOX FOR 10% OFF.
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="mt-[20px] w-[512px] flex gap-[4px]">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (state === 'error') setState('idle')
                  }}
                  aria-label="Email address"
                  aria-invalid={state === 'error'}
                  placeholder="ENTER YOUR EMAIL FOR 10% OFF FIRST DROP..."
                  className={`w-[336px] h-[32px] px-[16px] bg-[#363936] border text-[#fcfaec] font-mono text-[11px] tracking-[0.8px] placeholder:text-[#8b8d88] placeholder:uppercase outline-none focus:border-[#ffb596] ${
                    state === 'error' ? 'border-[#ffb596]' : 'border-[#5d605a]'
                  }`}
                />
                <button
                  type="submit"
                  className="w-[172px] h-[32px] bg-[#fcfaec] text-[#0a0d0b] font-mono font-bold text-[11px] leading-[14px] tracking-[1px] uppercase hover:bg-white active:scale-[0.98] transition"
                >
                  JOIN CURRENT
                </button>
              </form>
            )}

            <div className="mt-[16px] h-[16px] flex items-center gap-[16px]">
              {state === 'error' ? (
                <span className="font-mono text-[9px] leading-[12px] tracking-[0.66px] text-[#ffb596] uppercase">
                  ENTER A VALID EMAIL ADDRESS TO JOIN.
                </span>
              ) : (
                PERKS.map((p) => (
                  <span key={p} className="font-mono font-medium text-[9px] leading-[12px] tracking-[0.66px] text-[#dcdacd] uppercase">
                    • {p}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
