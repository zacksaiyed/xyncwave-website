import { useRef, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { SmartLink } from "./app-link";
import { Button } from "./ui/button";

// The company portfolio video: one source of truth for the file, poster and caption.
export const PORTFOLIO_VIDEO = {
  src: "/media/portfolio-video.mp4", // served with byte ranges by src/routes/media.portfolio-video[.]mp4.ts
  poster: "/videos/xwc-portfolio-poster.jpg",
  title: "See what Xyncwave builds",
  caption:
    "A short look at what Xyncwave builds: working digital systems for operations, healthcare and finance, delivered end to end by our team.",
  duration: "1:17",
  isoDuration: "PT1M17S",
  uploadDate: "2026-12-04",
} as const;

/** Native player. Nothing but the poster is downloaded until the visitor presses play. */
export function PortfolioPlayer() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black shadow-[0_28px_60px_-40px_rgba(11,13,18,0.55)]">
      <video
        ref={video}
        className="h-full w-full"
        src={PORTFOLIO_VIDEO.src}
        poster={PORTFOLIO_VIDEO.poster}
        preload="none"
        controls={started}
        playsInline
        onPlay={() => setStarted(true)}
        aria-label="Xyncwave portfolio video"
      />
      {!started && (
        <button
          type="button"
          onClick={() => { setStarted(true); void video.current?.play(); }}
          className="group absolute inset-0 flex items-end justify-center pb-6 sm:pb-10"
          aria-label={`Play the Xyncwave portfolio video (${PORTFOLIO_VIDEO.duration})`}
        >
          <span className="flex items-center gap-3 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-transform duration-300 group-hover:scale-105">
            <Play className="size-4 fill-current" aria-hidden="true" /> Play video · {PORTFOLIO_VIDEO.duration}
          </span>
        </button>
      )}
    </div>
  );
}

/** Home page section. The hero link scrolls here. */
export function PortfolioSection() {
  return (
    <section id="portfolio-video" className="scroll-mt-20 py-section">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-8">
        <div>
          <p className="mb-5 flex items-center gap-3 text-xs font-medium text-foreground before:h-0.5 before:w-6 before:bg-primary">Portfolio video</p>
          <h2 className="editorial-title">{PORTFOLIO_VIDEO.title}.</h2>
          <p className="mt-6 max-w-xl leading-7 text-muted-foreground">{PORTFOLIO_VIDEO.caption}</p>
          <Button variant="outline" className="mt-8" asChild>
            <SmartLink to="/portfolio">Open the video page <ArrowRight /></SmartLink>
          </Button>
        </div>
        <PortfolioPlayer />
      </div>
    </section>
  );
}
