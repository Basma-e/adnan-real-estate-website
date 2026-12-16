import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header, HeaderFallback } from "@/components/header";
import { SiteModals } from "@/components/site-modals";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteModals>
      <div className="flex min-h-screen flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Suspense fallback={<HeaderFallback />}>
          <Header />
        </Suspense>
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
      </div>
    </SiteModals>
  );
}
