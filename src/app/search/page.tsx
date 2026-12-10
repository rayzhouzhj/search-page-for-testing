import type { Metadata } from "next";
import SearchClient from "@/components/SearchClient";
import { getBugFlags } from "@/lib/bug-flags";

export const metadata: Metadata = {
  title: "Search Articles | QA Assessment",
};

export const dynamic = "force-dynamic";

/**
 * /search — the page candidates test.
 *
 * Bug flags are resolved on the server for every request, so the
 * interviewer can toggle bugs at runtime (admin API) or per deployment
 * (BUG_FLAGS env var) and the page picks them up on reload.
 */
export default function SearchPage() {
  const flags = getBugFlags();
  return (
    <SearchClient
      flags={{
        firefoxBlock: flags["firefox-block"],
        digitMangling: flags["digit-mangling"],
        xss: flags.xss,
        noEnterSubmit: flags["no-enter-submit"],
        fixedWidth: flags["fixed-width"],
        infiniteScrollHang: flags["infinite-scroll-hang"],
        imageStretch: flags["image-stretch"],
        dateContrast: flags["date-contrast"],
      }}
    />
  );
}
