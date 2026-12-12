export type Locale = "uz" | "ru" | "en";

export type Season = "winter" | "spring" | "summer" | "autumn";

export type CategorySlug =
  | "nature"
  | "parks"
  | "hotels"
  | "dining"
  | "entertainment"
  | "historical"
  | "local"
  | "international";

export type PriceTier = "free" | "budget" | "mid" | "premium" | "unverified";

export type UserRole = "guest" | "user" | "admin";

export interface LocalizedText {
  uz: string;
  ru: string;
  en: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: LocalizedText;
  city: LocalizedText;
  region: LocalizedText;
  country: LocalizedText;
  regionKey: string;
  category: CategorySlug;
  isInternational?: boolean;
  description: LocalizedText;
  address: LocalizedText;
  directions: LocalizedText;
  bestSeason: Season;
  travelTips: LocalizedText;
  openingHours?: LocalizedText;
  verifiedPrice?: {
    label: LocalizedText;
    minUzs?: number;
    isFree?: boolean;
  };
  priceTier: PriceTier;
  contact?: {
    phone?: string;
    website?: string;
  };
  tags: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  altitudeMeters: number;
  winterTempC?: number;
  coverImage: string;
  gallery: string[];
  videoUrl?: string;
  rating: number | null;
  reviewsCount: number;
  viewsCount: number;
  lastUpdated: string;
  isTrending?: boolean;
  isWinterPick?: boolean;
  isTashkentTop?: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  bio: LocalizedText;
  homeCity: string;
  travelNote: string;
  role: Exclude<UserRole, "guest">;
  accountType?: "traveler" | "organizer";
  followersCount: number;
}

export interface FriendContact {
  id: string;
  username: string;
  fullName: string;
  avatar: string;
  city: string;
  roleTag: "traveler" | "organizer";
  isOnline: boolean;
  lastSeen: string;
  roomId: string;
}

export interface FollowRequestItem {
  username: string;
  fullName: string;
  avatar: string;
  city: string;
  createdAt: string;
}

export interface ActivityNotification {
  id: string;
  type:
    | "like"
    | "comment"
    | "follow"
    | "follow_request"
    | "follow_accepted"
    | "invite"
    | "tour"
    | "booking";
  actorUsername: string;
  actorAvatar: string;
  targetUsername?: string;
  text: string;
  href: string;
  createdAt: string;
  read: boolean;
}

export interface ReelItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  destinationSlug: string;
  destinationName: LocalizedText;
  regionName: LocalizedText;
  thumbnailUrl: string;
  videoUrl?: string;
  caption: LocalizedText;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  createdAtMs?: number;
  accentGradient: string;
}

export interface PostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  destinationSlug: string;
  latitude?: number;
  longitude?: number;
  placeName?: string;
  address?: string;
  locationSource?: "catalog" | "map_pick" | "search";
  locationVerified?: boolean;
  imageUrl: string;
  galleryUrls?: string[];
  caption: LocalizedText;
  likesCount: number;
  commentsCount?: number;
  createdAt: string;
  createdAtMs?: number;
}

export interface TourItem {
  id: string;
  organizerId: string;
  organizerName: string;
  organizerUsername: string;
  organizerPhone: string;
  destinationSlug: string;
  title: LocalizedText;
  description: LocalizedText;
  priceUzs: number;
  departureCity: string;
  departureDate: string;
  durationLabel: LocalizedText;
  seatsTotal: number;
  seatsLeft: number;
  includes: LocalizedText;
  coverImage: string;
  isPromoted: boolean;
  promotedLabel?: string;
  status?: "active" | "closed";
  createdAtMs?: number;
}

export interface TourBookingItem {
  id: string;
  tourId: string;
  userId: string;
  username: string;
  fullName: string;
  phone: string;
  seats: number;
  note: string;
  createdAt: string;
}

export interface CommentItem {
  id: string;
  targetType: "destination" | "reel" | "post" | "tour";
  targetId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  body: string;
  rating?: number;
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  badge: string;
  membersCount: number;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  body: string;
  placeSlug?: string;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  targetType: "reel" | "post" | "comment" | "tour";
  targetId: string;
  targetPreview: string;
  reporterUsername: string;
  reason: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: string;
}
