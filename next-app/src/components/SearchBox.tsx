import { useRef, type CSSProperties } from "react";
import { useText } from "@/lib/lang-store";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBox({ value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const { search } = useText();

  return (
    <>
      <div className={value ? "search rise has" : "search rise"} style={{ "--i": 1 } as CSSProperties}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={input}
          id="q"
          type="search"
          autoComplete="off"
          placeholder={search.placeholder}
          aria-label={search.label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          id="clr"
          type="button"
          aria-label={search.clear}
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
        >
          ×
        </button>
      </div>
      <div className="hint rise" style={{ "--i": 1 } as CSSProperties}>
        {search.hint}
      </div>
    </>
  );
}
