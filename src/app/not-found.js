import Link from "next/link";

export const metadata = {
  title: "404 · Page Not Found",
  description: "The requested page could not be found on Bineet Barthwal's portfolio.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white text-[#141417] flex flex-col justify-center">
      <div className="max-w-[590px] mx-auto w-full px-6 py-20">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F6] text-[12px] font-medium text-[#3B5BFF] mb-6">
          <span className="w-2 h-2 rounded-full bg-[#3B5BFF]" />
          <span>404 · Page not found</span>
        </div>

        <h1
          style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
          className="font-display font-extrabold text-[40px] sm:text-[52px] text-[#3B5BFF] tracking-[-0.04em] leading-[1.02]"
        >
          This page doesn&apos;t exist.
        </h1>

        <p className="font-sans-custom text-[15.5px] text-[#52525B] mt-4 leading-[1.65] max-w-[480px]">
          The link you followed may have moved or been removed. Head back home or jump directly into product case studies and brand identity work.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-8">
          <Link href="/" className="btn-primary-pill">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Back to home</span>
          </Link>

          <Link href="/work" className="btn-secondary-pill">
            <span>Product &amp; UX Work</span>
          </Link>

          <Link href="/studio" className="btn-secondary-pill">
            <span>Brand &amp; Visuals</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
