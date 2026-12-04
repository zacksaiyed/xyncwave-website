import { createFileRoute } from "@tanstack/react-router";
import { CTASection } from "../components/page-sections";
import { PORTFOLIO_VIDEO, PortfolioPlayer } from "../components/portfolio-video";
import { pageHead } from "../lib/seo";
import { SITE_ORIGIN } from "../lib/site-origin";

// Dedicated watch page: the stable link to share (for example on marketplace profiles).
export const Route = createFileRoute("/portfolio")({
  head: () => ({
    ...pageHead("Portfolio video", "Watch the Xyncwave portfolio video: product walkthroughs, delivery approach and the team behind the work.", "/portfolio"),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: "Xyncwave portfolio video",
          description: PORTFOLIO_VIDEO.caption,
          thumbnailUrl: [`${SITE_ORIGIN}${PORTFOLIO_VIDEO.poster}`],
          contentUrl: `${SITE_ORIGIN}${PORTFOLIO_VIDEO.src}`,
          uploadDate: PORTFOLIO_VIDEO.uploadDate,
          duration: PORTFOLIO_VIDEO.isoDuration,
        }),
      },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <p className="mb-4 flex items-center gap-3 text-xs font-medium text-foreground before:h-0.5 before:w-6 before:bg-primary">Portfolio video</p>
          <h1 className="text-3xl font-medium sm:text-4xl">{PORTFOLIO_VIDEO.title}</h1>
          <div className="mt-6">
            <PortfolioPlayer />
          </div>
          <p className="mt-6 leading-7 text-muted-foreground">{PORTFOLIO_VIDEO.caption}</p>
        </div>
      </section>
      <CTASection title="Have something similar to build?" body="Bring the operating problem, product idea or delivery constraint. We will help you frame the next step." cta="Start a Conversation" />
    </>
  );
}
