import { searchDestinations } from "@/lib/search";
import { CommentItem, Destination, Locale, PostItem } from "@/types/hava";
import { LocationService } from "./LocationService";
import { Coordinates, LocationSource } from "./types";

export interface ResolvedLocationView {
  title: string;
  address: string;
  lat: number;
  lng: number;
  source: LocationSource;
  verified: boolean;
  destination?: Destination;
}

export function searchCatalogDestinations(
  destinations: Destination[],
  comments: CommentItem[],
  query: string,
  locale: Locale = "uz",
  userCoords?: Coordinates | null
): Destination[] {
  return searchDestinations(destinations, comments, {
    query,
    category: "all",
    region: "all",
    priceTier: "all",
    maxDistanceKm: null,
    minRating: 0,
    sortBy: userCoords ? "nearest" : "relevance",
    userCoords: userCoords ? { lat: userCoords.lat, lng: userCoords.lng } : null,
    locale,
  }).map((r) => r.destination);
}

export function resolvePostLocation(
  post: PostItem,
  destinations: Destination[],
  locale: Locale = "uz"
): ResolvedLocationView | null {
  const catalogDest = destinations.find(
    (d) => d.slug === post.destinationSlug
  );

  if (
    typeof post.latitude === "number" &&
    typeof post.longitude === "number" &&
    LocationService.validateCoordinates(post.latitude, post.longitude).valid
  ) {
    return {
      title:
        post.placeName?.trim() ||
        (catalogDest ? catalogDest.name[locale] : post.destinationSlug),
      address:
        post.address?.trim() ||
        (catalogDest ? catalogDest.address[locale] : "Koordinata orqali belgilangan"),
      lat: post.latitude,
      lng: post.longitude,
      source: post.locationSource ?? (catalogDest ? "catalog" : "map_pick"),
      verified: Boolean(post.locationVerified ?? catalogDest),
      destination: catalogDest,
    };
  }

  if (catalogDest) {
    return {
      title: catalogDest.name[locale],
      address: catalogDest.address[locale],
      lat: catalogDest.coordinates.lat,
      lng: catalogDest.coordinates.lng,
      source: "catalog",
      verified: true,
      destination: catalogDest,
    };
  }

  return null;
}

export const DestinationService = {
  searchCatalog: searchCatalogDestinations,
  resolvePostLocation,
};
