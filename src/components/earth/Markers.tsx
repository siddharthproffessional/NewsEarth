"use client";

import { useMemo } from "react";
import { NewsMarkers, type NewsMarkerInput } from "./NewsMarkers";
import type { CountryActivity } from "@/lib/types";

interface MarkersProps {
  countries: CountryActivity[];
  accent: string;
  onSelect: (country: CountryActivity) => void;
  selectedCode?: string;
}

/**
 * Adapter from aggregated country activity to individual news-style globe pins.
 * Each marker is fed by latitude, longitude, and a headline title.
 */
export function Markers({ countries, accent, onSelect, selectedCode }: MarkersProps) {
  const markers = useMemo<NewsMarkerInput<CountryActivity>[]>(
    () =>
      countries.map((country) => {
        const headline = country.articles[0]?.title;
        return {
          id: country.countryCode,
          latitude: country.lat,
          longitude: country.lng,
          title: headline ?? `${country.count} active stories in ${country.countryName}`,
          meta: `${country.countryName} · ${country.count} ${
            country.count === 1 ? "story" : "stories"
          }`,
          intensity: country.intensity,
          payload: country,
        };
      }),
    [countries]
  );

  return (
    <NewsMarkers
      markers={markers}
      accent={accent}
      selectedId={selectedCode}
      onSelect={(marker) => {
        if (marker.payload) onSelect(marker.payload);
      }}
    />
  );
}
