import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import mapboxgl, { Map as MbMap, Marker, Popup } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import Supercluster from "supercluster";
import type { Feature, FeatureCollection, Point } from "geojson";
import { ArrowRight, Expand, LocateFixed, Minus, Plus, RotateCcw, Shrink, X } from "lucide-react";
import provincesJson from "./data/canada-provinces.json";
import { categoryConfig, categoryNameById } from "@/lib/categoryDisplay";
import { PROVINCES } from "@/lib/regions";
import { addProvinceLayers, FOG, STANDARD_CONFIG, STYLE_URL } from "./style";
import { fitZoom, VIEWS } from "./views";
import type { GlobePin, GlobeProps } from "./types";

// A public token (pk.): it ships to every browser by design. Lock it to the
// site's addresses in the Mapbox account so nobody else can spend it.
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN ?? "";

const PROVINCE_SHAPES = provincesJson as unknown as FeatureCollection;

const MAX_ZOOM = 16;
const provinceValue = new Map(PROVINCES.map((p) => [p.code as string, p.value]));
const provinceCode = new Map(PROVINCES.map((p) => [p.value, p.code as string]));

type PinPoint = Feature<Point, { pin: GlobePin }>;
/** What supercluster hands back: one pin, or a cluster with an id. */
type ClusterProps = { pin?: GlobePin; cluster?: boolean; cluster_id?: number };

/** Camera for a "where" value, sized to the panel the map is in. */
function viewFor(el: HTMLElement, where: string, extra = 0) {
  const v = VIEWS[where] ?? VIEWS.all;
  return {
    center: v.center,
    zoom: fitZoom(el.clientWidth, el.clientHeight, v.center[1], 0.9) + v.zoomIn + extra,
  };
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A pushpin, or a numbered badge for several listings in one spot. */
function pinElement(leaves: GlobePin[]): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  const many = leaves.length > 1;
  el.className = many ? "gpin gpin--cluster" : "gpin";
  el.setAttribute(
    "aria-label",
    many
      ? `${leaves.length} opportunities in this area`
      : `${leaves[0].name}, ${leaves[0].placeName}`,
  );
  const color = many ? "#0f1222" : (categoryConfig[leaves[0].category]?.color ?? "#dc2f26");
  el.style.setProperty("--pin", color);
  const inner = document.createElement("span");
  inner.className = "gpin-inner";
  if (many) {
    inner.textContent = String(leaves.length);
  } else if (leaves[0].logo) {
    const img = document.createElement("img");
    img.src = leaves[0].logo;
    img.alt = "";
    img.width = img.height = 96;
    img.decoding = "async";
    inner.append(img);
  } else {
    inner.classList.add("gpin-inner--mono");
    inner.textContent = leaves[0].mark;
  }
  el.append(inner);
  return el;
}

export default function GlobeMap({
  pins,
  where = "all",
  hoveredId = null,
  onSelect,
  onPickProvince,
  variant = "full",
}: GlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MbMap | null>(null);
  const markersRef = useRef(new Map<string, Marker>());
  const elByPinRef = useRef(new Map<number, HTMLElement>());
  const touchedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoomStep, setZoomStep] = useState(0);
  const [full, setFull] = useState(false);
  const [popup, setPopup] = useState<{ pins: GlobePin[]; lng: number; lat: number } | null>(null);
  const popupBox = useMemo(() => document.createElement("div"), []);

  // Latest callbacks for handlers that are attached once.
  const cb = useRef({ onSelect, onPickProvince });
  cb.current = { onSelect, onPickProvince };

  /* ── Create the map once ── */
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const hero = variant === "hero";
    const start = viewFor(el, where, hero ? 0.05 : 0);
    let map: MbMap;
    try {
      map = new MbMap({
        container: el,
        style: STYLE_URL,
        config: { basemap: STANDARD_CONFIG },
        projection: "globe",
        center: start.center,
        zoom: start.zoom,
        minZoom: 0,
        maxZoom: MAX_ZOOM,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        scrollZoom: !hero,
        // On touch screens one finger scrolls the page and two move the globe.
        cooperativeGestures: !hero && window.matchMedia("(pointer: coarse)").matches,
      });
    } catch {
      setFailed(true); // no WebGL2
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    // Mapbox requires its credit on the map; compact keeps it to a small (i) button.
    map.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-left");
    map.on("style.load", () => {
      map.setFog(FOG);
      addProvinceLayers(map, PROVINCE_SHAPES);
    });
    map.on("load", () => setReady(true));
    map.on("zoom", () => setZoomStep(Math.floor(map.getZoom() + 0.15)));
    const touch = () => {
      touchedRef.current = true;
    };
    map.on("dragstart", touch);
    map.on("wheel", touch);
    map.on("touchstart", touch);

    if (!hero) {
      let hovered: string | null = null;
      const setHover = (code: string | null) => {
        if (hovered === code) return;
        if (hovered) map.setFeatureState({ source: "provinces", id: hovered }, { hover: false });
        hovered = code;
        if (code) map.setFeatureState({ source: "provinces", id: code }, { hover: true });
        map.getCanvas().style.cursor = code ? "pointer" : "";
      };
      map.on("mousemove", "province-fill", (e) => setHover(String(e.features?.[0]?.id ?? "")));
      map.on("mouseleave", "province-fill", () => setHover(null));
      map.on("click", "province-fill", (e) => {
        const value = provinceValue.get(String(e.features?.[0]?.id ?? ""));
        if (value) cb.current.onPickProvince?.(value);
      });
    }

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(el);
    const markers = markersRef.current;
    return () => {
      ro.disconnect();
      markers.clear();
      elByPinRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
    // The map is created once; later prop changes are handled by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Pins: cluster, then add, keep or remove markers ── */
  const index = useMemo(() => {
    const sc = new Supercluster<{ pin: GlobePin }>({ radius: 44, maxZoom: 12 });
    sc.load(
      pins.map(
        (pin): PinPoint => ({
          type: "Feature",
          properties: { pin },
          geometry: { type: "Point", coordinates: [pin.lng, pin.lat] },
        }),
      ),
    );
    return sc;
  }, [pins]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const markers = markersRef.current;
    const seen = new Set<string>();
    const elByPin = new Map<number, HTMLElement>();

    for (const c of index.getClusters([-180, -85, 180, 85], zoomStep)) {
      const props = c.properties as ClusterProps;
      const clusterId = props.cluster ? (props.cluster_id ?? null) : null;
      const leaves =
        clusterId !== null
          ? index.getLeaves(clusterId, Infinity).map((l) => l.properties.pin)
          : [props.pin as GlobePin];
      const key = leaves
        .map((l) => l.id)
        .sort((a, b) => a - b)
        .join("-");
      seen.add(key);
      let marker = markers.get(key);
      if (!marker) {
        const [lng, lat] = c.geometry.coordinates;
        const el = pinElement(leaves);
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          touchedRef.current = true;
          const samePlace = leaves.every((l) => l.lat === leaves[0].lat && l.lng === leaves[0].lng);
          const expand = clusterId !== null ? index.getClusterExpansionZoom(clusterId) : 99;
          if (leaves.length > 1 && !samePlace && expand <= 12) {
            map.easeTo({ center: [lng, lat], zoom: expand + 0.4, duration: 600 });
            return;
          }
          setPopup({ pins: leaves, lng, lat });
          if (leaves.length === 1) cb.current.onSelect?.(leaves[0].id);
        });
        marker = new Marker({ element: el, anchor: "bottom", occludedOpacity: 0 })
          .setLngLat([lng, lat])
          .addTo(map);
        markers.set(key, marker);
      }
      for (const l of leaves) elByPin.set(l.id, marker.getElement());
    }
    for (const [key, marker] of markers) {
      if (seen.has(key)) continue;
      marker.remove();
      markers.delete(key);
    }
    elByPinRef.current = elByPin;
  }, [ready, index, zoomStep]);

  /* ── A card hovered in the list lights its pin ── */
  useEffect(() => {
    if (hoveredId === null) return;
    const el = elByPinRef.current.get(hoveredId);
    el?.classList.add("is-hot");
    return () => el?.classList.remove("is-hot");
  }, [hoveredId, zoomStep, index, ready]);

  /* ── The "where" filter flies the globe and tints the province ── */
  const firstWhere = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || variant === "hero") return;
    for (const p of PROVINCES) {
      map.setFeatureState({ source: "provinces", id: p.code }, { active: p.value === where });
    }
    if (firstWhere.current) {
      firstWhere.current = false;
      return;
    }
    map.flyTo({ ...viewFor(map.getContainer(), where), duration: 1400 });
    setPopup(null);
  }, [where, ready, variant]);

  /* ── Popup card on a pin ── */
  useEffect(() => {
    const map = mapRef.current;
    if (!popup || !map) return;
    const p = new Popup({ offset: 30, closeButton: false, maxWidth: "290px", className: "gpop" })
      .setLngLat([popup.lng, popup.lat])
      .setDOMContent(popupBox)
      .addTo(map);
    p.on("close", () => setPopup((cur) => (cur === popup ? null : cur)));
    return () => {
      p.remove();
    };
  }, [popup, popupBox]);

  /* ── Hero: tour the pins until someone touches the globe ── */
  useEffect(() => {
    const map = mapRef.current;
    if (variant !== "hero" || !ready || !map || pins.length === 0 || reducedMotion()) return;
    let i = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (boxRef.current) io.observe(boxRef.current);
    let showTimer = 0;
    const step = () => {
      if (touchedRef.current || !visible || document.hidden) return;
      const pin = pins[(i * 7) % pins.length];
      i++;
      setPopup(null);
      const box = map.getContainer();
      const zoom = fitZoom(box.clientWidth, box.clientHeight, pin.lat) + 0.55;
      map.flyTo({ center: [pin.lng, pin.lat], zoom, duration: 2400, essential: true });
      showTimer = window.setTimeout(() => {
        if (!touchedRef.current) setPopup({ pins: [pin], lng: pin.lng, lat: pin.lat });
      }, 2500);
    };
    const first = window.setTimeout(step, 900);
    const timer = window.setInterval(step, 5600);
    return () => {
      io.disconnect();
      clearTimeout(first);
      clearTimeout(showTimer);
      clearInterval(timer);
    };
  }, [variant, ready, pins]);

  /* ── Full screen (a fixed panel, so it also works on iPhone) ── */
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [full]);

  const locate = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) =>
        mapRef.current?.flyTo({
          center: [pos.coords.longitude, pos.coords.latitude],
          zoom: 5,
          duration: 1400,
        }),
      () => {},
      { maximumAge: 600_000, timeout: 8000 },
    );
  };

  if (failed) return null;

  const activeProvince = provinceCode.get(where);
  return (
    <div
      ref={wrapRef}
      className={`globe globe--${variant} ${full ? "is-full" : ""} ${ready ? "is-ready" : ""}`}
    >
      <div ref={boxRef} className="globe-canvas" />
      {variant === "full" && (
        <div className="globe-controls">
          <button type="button" onClick={() => setFull((f) => !f)} aria-pressed={full}>
            {full ? <Shrink size={17} /> : <Expand size={17} />}
            <span className="sr-only">{full ? "Exit full screen" : "Full screen"}</span>
          </button>
          <button type="button" onClick={() => mapRef.current?.zoomIn()}>
            <Plus size={18} />
            <span className="sr-only">Zoom in</span>
          </button>
          <button type="button" onClick={() => mapRef.current?.zoomOut()}>
            <Minus size={18} />
            <span className="sr-only">Zoom out</span>
          </button>
          <button type="button" onClick={locate}>
            <LocateFixed size={17} />
            <span className="sr-only">Go to my location</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const map = mapRef.current;
              if (map) map.flyTo({ ...viewFor(map.getContainer(), where), duration: 900 });
            }}
          >
            <RotateCcw size={16} />
            <span className="sr-only">Reset the view</span>
          </button>
        </div>
      )}
      {variant === "full" && activeProvince && (
        <button type="button" className="globe-clear" onClick={() => onPickProvince?.("all")}>
          {PROVINCES.find((p) => p.value === where)?.label}
          <X size={14} aria-hidden="true" />
          <span className="sr-only">Clear province</span>
        </button>
      )}
      {popup &&
        createPortal(
          <div className="gpop-card">
            {popup.pins.length > 1 && (
              <p className="gpop-place">
                {popup.pins.length} at {popup.pins[0].placeName}
              </p>
            )}
            <ul>
              {popup.pins.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link to="/opportunities/$id" params={{ id: String(p.id) }}>
                    <span
                      className="gpop-dot"
                      style={{ background: categoryConfig[p.category]?.color }}
                    />
                    <span>
                      <strong>{p.name}</strong>
                      <small>
                        {categoryNameById[p.category]}
                        {popup.pins.length === 1 ? ` · ${p.placeName}` : ""}
                      </small>
                    </span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            {popup.pins.length > 5 && (
              <p className="gpop-more">and {popup.pins.length - 5} more here</p>
            )}
          </div>,
          popupBox,
        )}
    </div>
  );
}
