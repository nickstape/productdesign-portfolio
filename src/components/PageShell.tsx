import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { MobileHeader } from "./MobileHeader";
import { NavLoader } from "./NavLoader";
import { PhotoBand } from "./PhotoBand";
import { Sidebar } from "./Sidebar";
import { SiteLogo } from "./SiteLogo";
import { pageGutter } from "./gutter";

/**
 * Site chrome for every page (applied once in the root layout).
 * Pages render their content only; they must not add their own <main>.
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-image bg-surface px-2 py-1 font-sans text-ui text-text focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:inline-flex focus:min-h-11 focus:items-center"
      >
        Skip to content
      </a>
      {/* Banner landmark ≥ 1194px. Both children are position: fixed, so this box is empty and
          takes no space. Below 1194 <MobileHeader> is the banner. */}
      <header data-site-header className="hidden desktop:block">
        <SiteLogo />
        <Sidebar />
      </header>
      <MobileHeader />
      <main id="main" tabIndex={-1} className={`flex-1 focus:outline-none ${pageGutter}`}>
        {children}
      </main>
      {/* The halo loader on slow navigations, over the content area only. After <main>, so a
          loading.tsx fallback registers before it on hydration. */}
      <NavLoader />
      <Footer />
    </div>
    {/* Home only: the photo band, directly below the footer. Outside the box above so Home's
        one-screen rule (100dvh, overflow hidden; <OneScreenLayout>) keeps the first screen as
        it is, and the page scrolls on past it to the band. */}
    <PhotoBand />
    </>
  );
}
