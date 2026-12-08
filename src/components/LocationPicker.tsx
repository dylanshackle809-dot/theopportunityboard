import { useEffect, useId, useRef, useState } from "react";
import { Check, LocateFixed, MapPin } from "lucide-react";
import { buttonClass } from "@/components/Button";
import { hasGeocoder, placeAt, searchPlaces, type GeoPlace } from "@/lib/geo";

/**
 * "Where are you based?": type a city and pick it from the list, or use the
 * browser's location. The parent hears about a pick, a skip, or a cleared answer.
 */
export function LocationPicker({
  chosen,
  skipped = false,
  skipLabel = "Skip for now",
  compact = false,
  onPick,
  onSkip,
  onClear,
}: {
  /** The city already chosen, shown in the box and under it. */
  chosen: string | null;
  skipped?: boolean;
  skipLabel?: string;
  compact?: boolean;
  onPick: (place: GeoPlace) => void;
  onSkip: () => void;
  /** The text was edited after a pick, so that pick no longer stands. */
  onClear?: () => void;
}) {
  const uid = useId();
  const listId = `${uid}-list`;
  const [query, setQuery] = useState(chosen ?? "");
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const typed = useRef(false); // only search for text the student typed, not a pick we filled in

  // Look the city up shortly after they stop typing.
  useEffect(() => {
    const q = query.trim();
    if (!typed.current || q.length < 2) {
      setResults([]);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      searchPlaces(q, ctl.signal)
        .then((r) => {
          setResults(r);
          setActive(0);
          setOpen(true);
          setNote(r.length ? null : "No city found. Try another spelling.");
        })
        .catch((e: unknown) => {
          if ((e as Error).name === "AbortError") return;
          setResults([]);
          setNote("City search isn't available right now. You can skip this question.");
        });
    }, 250);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [query]);

  const pick = (place: GeoPlace) => {
    typed.current = false;
    setQuery(place.label);
    setResults([]);
    setOpen(false);
    setNote(null);
    onPick(place);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setNote("Your browser can't share its location. Type a city instead.");
      return;
    }
    setBusy(true);
    setNote(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const place = await placeAt(pos.coords.latitude, pos.coords.longitude);
          if (place) pick(place);
          else setNote("We couldn't tell which city that is. Type it instead.");
        } catch {
          setNote("We couldn't look up your city. Type it instead.");
        } finally {
          setBusy(false);
        }
      },
      () => {
        setBusy(false);
        setNote("We couldn't get your location. Type a city instead.");
      },
      { timeout: 10000, maximumAge: 600000 },
    );
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && results.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length) {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault(); // never submit the quiz from here
      if (open && results[active]) pick(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const status = skipped
    ? "Skipped. We'll show opportunities from everywhere."
    : chosen
      ? `Using ${chosen}`
      : null;

  return (
    <div className={`loc ${compact ? "loc--compact" : ""}`}>
      {!compact && (
        <span className="loc-icon" aria-hidden="true">
          <MapPin size={30} strokeWidth={2} />
        </span>
      )}
      <div className="loc-body">
        {!compact && (
          <>
            <h2 className="loc-title">Your city</h2>
            <p className="loc-sub">Type a city or use your current location.</p>
          </>
        )}
        <div className="loc-field">
          <input
            type="text"
            role="combobox"
            className="loc-input"
            placeholder="Type a city, e.g. Boston or London"
            aria-label="Your city"
            aria-expanded={open && results.length > 0}
            aria-controls={listId}
            aria-activedescendant={open && results[active] ? `${uid}-o${active}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              typed.current = true;
              setQuery(e.target.value);
              if (chosen) onClear?.();
            }}
            onKeyDown={onKeyDown}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onFocus={() => results.length && setOpen(true)}
          />
          {open && results.length > 0 && (
            <ul id={listId} role="listbox" className="loc-list">
              {results.map((r, i) => (
                <li
                  key={`${r.label}-${i}`}
                  id={`${uid}-o${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? "is-active" : ""}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(r);
                  }}
                  onMouseEnter={() => setActive(i)}
                >
                  <MapPin size={15} aria-hidden="true" />
                  {r.label}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="loc-actions">
          {hasGeocoder && (
            <button
              type="button"
              className={`${buttonClass("secondary", "md")} loc-here`}
              onClick={useMyLocation}
              disabled={busy}
            >
              <LocateFixed size={16} aria-hidden="true" />
              {busy ? "Finding you…" : "Use my location"}
            </button>
          )}
          <button
            type="button"
            className={buttonClass("secondary", "md")}
            onClick={() => {
              typed.current = false;
              setQuery("");
              setResults([]);
              setNote(null);
              onSkip();
            }}
          >
            {skipLabel}
          </button>
        </div>
        <p className="loc-status" role="status" aria-live="polite">
          {note ? (
            note
          ) : status ? (
            <>
              <Check size={14} aria-hidden="true" /> {status}
            </>
          ) : (
            <span className="loc-fine">Your location stays in this browser.</span>
          )}
        </p>
      </div>
    </div>
  );
}
