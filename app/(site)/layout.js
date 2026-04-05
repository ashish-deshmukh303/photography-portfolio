import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSiteSettingsPublic } from "@/lib/queries/siteSettings";

/**
 * Site shell: Navbar → page content → Footer only.
 * No route-specific sections belong here.
 */
export default async function SiteLayout({ children }) {
  const site = await getSiteSettingsPublic();
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar site={site} />
      <main className="page-transition w-full flex-1">{children}</main>
      <Footer site={site} />
    </div>
  );
}
