export interface GlobePin {
  id: number;
  name: string;
  category: string;
  placeName: string;
  lat: number;
  lng: number;
}

export interface GlobeProps {
  /** Listings to pin. Already filtered by the page. */
  pins: GlobePin[];
  /** The page's "where" filter: "all", "outside" or a province value. The globe flies there. */
  where?: string;
  /** A listing hovered in the list; its pin lights up. */
  hoveredId?: number | null;
  onSelect?: (id: number) => void;
  onPickProvince?: (where: string) => void;
  /**
   * "full": the directory globe, with controls and scroll zoom.
   * "hero": the home page globe. It tours the pins by itself until touched.
   */
  variant?: "full" | "hero";
}
