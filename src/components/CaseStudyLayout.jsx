import Link from "next/link";

/**
 * Outer page shell matching the bineet.in light editorial system.
 */
export function CaseStudyShell({ children, className = "" }) {
  return (
    <main
      className={`min-h-screen bg-white text-[#111111] pb-20 sm:pb-24 overflow-x-clip ${className}`}
    >
      {children}
    </main>
  );
}

/**
 * Compact bordered secondary navigation button matching the homepage Resume button system.
 */
export function BackButton({
  href = "/",
  label = "Back to home",
  className = "",
}) {
  const cleanLabel = typeof label === "string" ? label.replace(/^←\s*/, "") : label;
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[13px] font-medium border border-zinc-200 bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0268BF] hover:text-[#0268BF] hover:bg-[#0268BF]/[0.04] transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF] focus-visible:ring-offset-2 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#0268BF] transition-[color,transform] duration-200 group-hover:-translate-x-0.5 shrink-0"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
      <span>{cleanLabel}</span>
    </Link>
  );
}

/**
 * Non-sticky top navigation bar constrained to the 590px editorial column.
 */
export function CaseStudyTopBar({
  backHref = "/",
  backLabel = "Back to home",
  category,
  rightSlot = null,
  className = "",
}) {
  return (
    <header
      className={`max-w-[590px] mx-auto w-full px-5 sm:px-6 pt-8 sm:pt-12 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <BackButton href={backHref} label={backLabel} />

        {rightSlot
          ? rightSlot
          : category && (
              <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-zinc-400">
                {category}
              </span>
            )}
      </div>
    </header>
  );
}

/**
 * Editorial case study hero with display title, thesis paragraph, and 4-column metadata strip.
 */
export function CaseStudyHero({
  eyebrow,
  title,
  titleAccent,
  lead,
  meta = [],
  actions,
  className = "",
}) {
  return (
    <section
      className={`max-w-[590px] mx-auto w-full px-5 sm:px-6 mt-10 sm:mt-12 ${className}`}
    >
      {eyebrow && (
        <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-[#0268BF] mb-2">
          {eyebrow}
        </p>
      )}

      <h1
        style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
        className="font-display font-extrabold text-[34px] leading-[1.06] sm:text-[46px] sm:leading-[1.03] tracking-tight text-[#111111]"
      >
        {title}
        {titleAccent && <span className="text-[#0268BF]">{titleAccent}</span>}
      </h1>

      {lead && (
        <p className="mt-4 font-sans-custom text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#52525B]">
          {lead}
        </p>
      )}

      {actions && <div className="mt-5 flex flex-wrap items-center gap-3">{actions}</div>}

      {meta.length > 0 && (
        <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-zinc-200/80">
          {meta.map((item) => (
            <div key={item.label} className="min-w-0">
              <dt className="font-mono text-[10px] tracking-[0.08em] uppercase text-zinc-400">
                {item.label}
              </dt>
              <dd className="mt-1 font-mono text-[12.5px] font-medium text-[#111111] leading-snug">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

/**
 * Reading-width editorial prose section (590px).
 */
export function CaseStudySection({
  eyebrow,
  title,
  children,
  className = "",
}) {
  return (
    <section
      className={`max-w-[590px] mx-auto w-full px-5 sm:px-6 mt-14 sm:mt-16 ${className}`}
    >
      {eyebrow && (
        <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-[#0268BF] mb-2">
          {eyebrow}
        </p>
      )}

      {title && (
        <h2
          style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
          className="font-display font-bold text-[22px] sm:text-[26px] tracking-tight leading-[1.18] text-[#111111]"
        >
          {title}
        </h2>
      )}

      <div className="mt-3.5 space-y-4 font-sans-custom text-[15px] sm:text-[15.5px] leading-[1.68] text-[#52525B]">
        {children}
      </div>
    </section>
  );
}

/**
 * Breakout visual showcase container (860px) with flat framed surface and optional caption.
 */
export function CaseStudyStage({
  children,
  caption,
  frameClassName = "",
  className = "",
}) {
  return (
    <figure
      className={`max-w-[860px] mx-auto w-full px-4 sm:px-6 mt-7 sm:mt-9 ${className}`}
    >
      <div
        className={`bg-[#F5F6F8] border border-[#EAEAEA] rounded-[14px] overflow-hidden p-4 sm:p-8 ${frameClassName}`}
      >
        {children}
      </div>

      {caption && (
        <figcaption className="mt-2.5 font-mono text-[11px] text-zinc-400 text-center px-2 leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Editorial next-project footer navigation constrained to the 590px column.
 */
export function CaseStudyNextProject({
  href,
  title,
  description,
  eyebrow = "NEXT PROJECT",
  className = "",
}) {
  return (
    <footer
      className={`max-w-[590px] mx-auto w-full px-5 sm:px-6 mt-16 sm:mt-20 ${className}`}
    >
      <div className="border-t border-zinc-200/80 pt-8 sm:pt-10">
        <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-zinc-400 mb-3">
          {eyebrow}
        </p>

        <Link
          href={href}
          className="group flex items-center justify-between gap-4 rounded-[12px] border border-zinc-200/90 bg-white px-5 py-4 hover:border-[#0268BF] hover:bg-[#0268BF]/[0.02] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF] focus-visible:ring-offset-2"
        >
          <div className="min-w-0">
            <h3
              style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
              className="font-display font-bold text-[19px] sm:text-[21px] tracking-tight text-[#111111] group-hover:text-[#0268BF] transition-colors"
            >
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-[14px] text-[#52525B] leading-snug">
                {description}
              </p>
            )}
          </div>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-4 h-4 shrink-0 text-zinc-400 group-hover:text-[#0268BF] group-hover:translate-x-1 transition-[color,transform] duration-200"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      </div>
    </footer>
  );
}
