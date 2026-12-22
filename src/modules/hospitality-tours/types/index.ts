export * from './destinations.types';
export * from './events.types';
export * from './parks.types';
export * from './hotels.types';
export * from './arts.types';
export * from './business.types';
export * from './timeline.types';
export * from './reviews.types';
export * from './explore.types';
export * from './favorites.types';
export * from './blogs.types';
export * from './calendar.types';
export * from './bookings.types';

export type BookingStatus = "Confirmed" | "Pending" | "Cancelled";
export type TransactionStatus = "Completed" | "Pending" | "Failed";
export type TransactionType = "Deposit" | "Withdraw";

export interface Booking {
  /** Booking display code (e.g. KDM-2026-0001) */
  id: string;
  /** Backend booking UUID */
  bookingUuid?: string;
  guest: string;
  email?: string;
  phoneNumber?: string | null;
  event: string;
  listingId?: string;
  listingType?: string;
  listingCategory?: string;
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
  nights?: number | null;
  tickets: number;
  guestsCount?: number | null;
  ticketTier?: string;
  unitPrice?: number;
  subtotal?: number;
  serviceFee?: number;
  amount: number;
  currency?: string;
  paymentMethod?: string;
  remarks?: string | null;
  status: BookingStatus;
  checkedIn?: boolean;
  checkedInAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  refundStatus?: 'pending' | 'refunded' | null;
  refundAmount?: number | null;
  refundedAt?: string | null;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string; // ISO datetime string
  amount: number;
  status: TransactionStatus;
}

export interface Review {
  id: string;
  author: string;
  listing: string;
  category: string;
  rating: number;
  body: string;
  date: string;
}

export interface TimelineComment {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatar?: string;
  postedAgo: string;
  body: string;
  likesCount?: number;
}

export interface TimelinePost {
  id: string;
  title: string;
  channel: string;
  channelAvatarUrl?: string;
  category: "Events" | "Festival" | "Season" | "Documentary" | "Gist" | "Interview";
  coverUrl: string;
  heroImages?: string[];
  views: number;
  postedAgo: string;
  durationLabel?: string;
  description?: string;
  likesCount?: number;
  commentsCount?: number;
  comments?: TimelineComment[];
  isWide?: boolean;
  isNew?: boolean;
}

export interface ListingType {
  id: string;
  title: string;
  description: string;
  icon: string; // icon key resolved by <Icon />
  accent: "purple" | "blue" | "sky" | "pink" | "green";
}

export interface CurrentUser {
  name: string;
  role: string;
  avatarUrl?: string;
}
