import {
  CaseStudyShell,
  CaseStudyTopBar,
  CaseStudyHero,
  CaseStudySection,
  CaseStudyStage,
  CaseStudyNextProject,
} from "@/components/CaseStudyLayout";

export const metadata = {
  title: {
    absolute: "WILL · Bineet Barthwal",
  },
  description:
    "A two-sided mobile marketplace connecting urban homeowners with skilled daily-wage workers—built around low-literacy accessibility, transparent pricing, and reliable on-site verification.",
  alternates: { canonical: "https://bineet.in/will" },
};

const WILL_META = [
  { label: "ROLE", value: "Product Designer" },
  { label: "TIMELINE", value: "2 Weeks" },
  { label: "PLATFORM", value: "Android" },
  { label: "STATUS", value: "Shipped" },
];

const CONSTRAINTS = [
  {
    title: "Literacy & language gap",
    detail:
      "Workers need a Hindi-first interface with voice cues rather than dense English forms.",
  },
  {
    title: "Two-sided commitment risk",
    detail:
      "Homeowners fear fake bookings and surprise markups; workers fear unpaid travel and last-minute cancellations.",
  },
  {
    title: "Decision fatigue",
    detail:
      "Slow profile browsing during urgent home repairs stalls bookings and introduces selection bias.",
  },
];

const LOOP_STEPS = [
  { step: "01", label: "Select Trade" },
  { step: "02", label: "Auto-Match" },
  { step: "03", label: "₹20 Token Lock" },
  { step: "04", label: "Dual-OTP Release" },
];

const EDGE_CARDS = [
  {
    eyebrow: "NON-HAPPY PATHS",
    title: "Token Refund & OTP Fallbacks",
    rules: [
      {
        label: "Worker cancel / no-show",
        detail:
          "Automatic instant refund of the ₹20 token plus priority re-match to the next nearest verified worker.",
      },
      {
        label: "Homeowner late cancel",
        detail:
          "Covers the worker's wasted transit once dispatched; clearly surfaced before payment so expectations stay transparent.",
      },
      {
        label: "OTP mismatch on-site",
        detail:
          "Provides a 3-attempt fallback paired with one-tap masked calling so neither side gets stranded at the door.",
      },
    ],
  },
  {
    eyebrow: "SYSTEM DISCIPLINE",
    title: "Bilingual UI Rules",
    rules: [
      {
        label: "Devanagari-safe line height",
        detail:
          "Expanded vertical spacing and single-line action containers keep Hindi matras legible on compact Android screens.",
      },
      {
        label: "One primary action per state",
        detail:
          "Sequential worker triggers (Online toggle → Arrived → Arrival OTP) remove multi-button decision fatigue.",
      },
      {
        label: "Icon + text redundancy",
        detail:
          "Explicit rupee totals, time stamps, and verified badges pair color cues with unmistakable icons and labels.",
      },
    ],
  },
];

export default function WillCaseStudy() {
  return (
    <CaseStudyShell>
      <CaseStudyTopBar backHref="/" backLabel="Back to home" category="PRODUCT · ANDROID APP" />

      <CaseStudyHero
        title="WILL — Trust-first home service booking"
        titleAccent="."
        lead="A two-sided mobile marketplace connecting urban homeowners with skilled daily-wage workers—built around low-literacy accessibility, transparent pricing, and reliable on-site verification."
        meta={WILL_META}
      />

      {/* Hero Visual */}
      <CaseStudyStage
        frameClassName="p-3 sm:p-5"
        caption="WILL customer experience: splash identity, duration-based booking confirmation, and upfront masonry rate overview."
      >
        <div className="rounded-[10px] overflow-hidden border border-black/[0.06] bg-[#164A3B]">
          <img
            src="/images/will-image-1.webp"
            alt="WILL Android app showcase displaying onboarding, booking scheduler, and masonry service screen"
            draggable={false}
            className="w-full h-auto block"
          />
        </div>
      </CaseStudyStage>

      {/* Context & Constraints */}
      <CaseStudySection
        eyebrow="CONTEXT & CONSTRAINTS"
        title="Designing trust across two very different phones."
      >
        <p>
          Urban homeowners hesitate to book daily-wage workers because pricing feels opaque and no-shows waste half a workday. Meanwhile, skilled masons, plumbers, and electricians lose earnings to middlemen and get shut out by English-first apps built for white-collar users.
        </p>

        <ul className="pt-1 space-y-3">
          {CONSTRAINTS.map((item) => (
            <li
              key={item.title}
              className="flex items-start gap-3 text-[14.5px] sm:text-[15px] leading-[1.6]"
            >
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0268BF] shrink-0"
              />
              <span>
                <strong className="font-semibold text-[#111111]">{item.title}:</strong>{" "}
                {item.detail}
              </span>
            </li>
          ))}
        </ul>
      </CaseStudySection>

      {/* System Overview */}
      <CaseStudySection
        eyebrow="SYSTEM OVERVIEW"
        title="One synchronized loop from booking to settlement."
      >
        <p>
          Every booking moves both apps through the same four-stage state machine—translating intent from the homeowner&apos;s English flow into unambiguous Hindi actions for the worker.
        </p>
      </CaseStudySection>

      <CaseStudyStage caption="End-to-end state progression and synchronized home views across the customer and worker apps.">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4 sm:mb-6">
          {LOOP_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-white border border-zinc-200/80 rounded-[10px] px-3 py-2.5"
            >
              <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#0268BF] block">
                {item.step}
              </span>
              <span className="mt-0.5 text-[13px] font-medium text-[#111111] block leading-snug">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-[10px] overflow-hidden border border-black/[0.06] bg-white max-w-[680px] mx-auto">
          <img
            src="/images/decision-1.png"
            alt="Dual-app home screens showing customer trade categories alongside the Hindi worker online availability view"
            draggable={false}
            loading="lazy"
            className="w-full h-auto block"
          />
        </div>
      </CaseStudyStage>

      {/* Decision 01 */}
      <CaseStudySection
        eyebrow="DECISION 01"
        title="Auto-matching over manual browsing."
      >
        <p>
          Browsing endless lists of worker profiles adds choice paralysis during urgent repairs and introduces booking bias. Instead of forcing homeowners to compare dozens of similar cards, WILL builds confidence through upfront base rates (₹600/Day), verified trade badges, and a visual workflow preview—then automatically pairs the nearest verified worker.
        </p>
      </CaseStudySection>

      <CaseStudyStage caption="Upfront pricing and workflow transparency (left) paired with proximity-based auto-assignment replacing manual directories (right).">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[10px] overflow-hidden border border-black/[0.06] bg-white">
            <img
              src="/images/decision-6.png"
              alt="Masonry service detail screen with upfront ₹600 day rate, reviews, and Know how Will Works diagram"
              draggable={false}
              loading="lazy"
              className="w-full h-auto block"
            />
          </div>
          <div className="rounded-[10px] overflow-hidden border border-black/[0.06] bg-white">
            <img
              src="/images/decision-5.png"
              alt="Proximity matching radar notifying nearby masons followed by automatic worker assignment confirmation"
              draggable={false}
              loading="lazy"
              className="w-full h-auto block"
            />
          </div>
        </div>
      </CaseStudyStage>

      {/* Decision 02 */}
      <CaseStudySection
        eyebrow="DECISION 02"
        title="Refundable ₹20 token & Dual-OTP loop."
      >
        <p>
          Demanding full upfront payment drops booking conversion in Indian home services, while zero-deposit requests leave workers absorbing travel costs on fake bookings. A nominal ₹20 token filters out casual requests under a visible 100% Refundable promise, and separate start and completion OTPs protect both sides on-site.
        </p>
      </CaseStudySection>

      <CaseStudyStage caption="100% refundable ₹20 commitment checkout paired with the live Arrival OTP verification gate.">
        <div className="rounded-[10px] overflow-hidden border border-black/[0.06] bg-white max-w-[660px] mx-auto">
          <img
            src="/images/decision-3.png"
            alt="Refundable ₹20 commitment booking review paired with Track Status Arrival OTP screen"
            draggable={false}
            loading="lazy"
            className="w-full h-auto block"
          />
        </div>
      </CaseStudyStage>

      {/* Decision 03 */}
      <CaseStudySection
        eyebrow="DECISION 03"
        title="Hindi-first worker UI with voice cues."
      >
        <p>
          English-heavy interfaces shut out the tradespeople who power the marketplace. The worker app defaults to crisp Hindi job cards, supports voice-note context and one-tap audio readouts for incoming tasks, and relies on high-contrast binary Accept/Decline and single-step execution controls to keep cognitive load low.
        </p>
      </CaseStudySection>

      <CaseStudyStage caption="Hindi job execution, binary primary actions, and verified profile (left) alongside voice-note task capture and completion payout confirmation (right).">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[10px] overflow-hidden border border-black/[0.06] bg-white">
            <img
              src="/images/decision-4.png"
              alt="Hindi worker active job screen with map directions, arrival CTA, OTP boxes, and verified profile"
              draggable={false}
              loading="lazy"
              className="w-full h-auto block"
            />
          </div>
          <div className="rounded-[10px] overflow-hidden border border-black/[0.06] bg-white">
            <img
              src="/images/decision-2.png"
              alt="Customer voice-note task description screen paired with Hindi completion and ₹200 payout received confirmation"
              draggable={false}
              loading="lazy"
              className="w-full h-auto block"
            />
          </div>
        </div>
      </CaseStudyStage>

      {/* Edge States & System Craft */}
      <CaseStudySection
        eyebrow="EDGE STATES & SYSTEM CRAFT"
        title="Handling cancellations, OTP mismatches, and bilingual scale."
      >
        <p>
          Reliability shows outside the happy path. The final system specifies exact fallback behaviors for ₹20 commitment refunds, mismatched handshakes at the gate, and Devanagari layout discipline across budget Android devices.
        </p>
      </CaseStudySection>

      <CaseStudyStage caption="Edge-state recovery rules and bilingual UI component standards.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EDGE_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-white border border-zinc-200/80 rounded-[10px] p-5"
            >
              <p className="font-mono text-[10.5px] tracking-[0.08em] uppercase text-[#0268BF]">
                {card.eyebrow}
              </p>
              <h3
                style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
                className="font-display font-bold text-[17px] text-[#111111] mt-1 mb-3.5"
              >
                {card.title}
              </h3>

              <ul className="space-y-3">
                {card.rules.map((rule) => (
                  <li key={rule.label} className="text-[13.5px] leading-[1.55] text-[#52525B]">
                    <span className="font-semibold text-[#111111] block">
                      {rule.label}
                    </span>
                    {rule.detail}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </CaseStudyStage>

      {/* Next Project Footer */}
      <CaseStudyNextProject
        href="/studio"
        title="ISBACON 2026"
        description="National summit identity and 40+ asset visual system"
      />
    </CaseStudyShell>
  );
}
