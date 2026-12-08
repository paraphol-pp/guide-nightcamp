import BossFinder from "@/components/BossFinder";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { BOSSES } from "@/data";

const withMap = BOSSES.filter((b) => b.maps.length > 0).length;

export default function Home() {
  return (
    <div className="app">
      <SiteHeader total={BOSSES.length} withMap={withMap} />
      <BossFinder />
      <SiteFooter />
    </div>
  );
}
