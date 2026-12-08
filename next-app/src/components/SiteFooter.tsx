"use client";

import { useText } from "@/lib/lang-store";
import Rich from "./Rich";

export default function SiteFooter() {
  const { footer } = useText();

  return (
    <footer className="foot">
      <span>
        <Rich text={footer.disclaimer} />
      </span>
      <details>
        <summary>{footer.about}</summary>
        <div className="foot-more">
          {footer.source}
          <br />
          {footer.usage}
        </div>
      </details>
    </footer>
  );
}
