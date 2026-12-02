export interface CategoryGroup {
  name: string;
  subcategories: string[];
  image?: string;
}

export interface OpeningHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

export interface SeoSettings {
  title: string;
  description: string;
  baseUrl: string;
  googleSiteVerification?: string;
  googleAnalyticsId?: string;
}

export type HeaderDividerStyle = 
  | 'none'
  | 'mountains'
  | 'wave-smooth'
  | 'wave-asymmetric'
  | 'wave-flow'
  | 'slant-right'
  | 'slant-left'
  | 'curve'
  | 'peaks-gentle'
  | (string & {});

export interface CustomDividerLayer {
  pathData: string;
  opacity: number;
  color?: string;
}

export interface CustomDivider {
  id: string;
  name: string;
  description?: string;
  badge?: string;
  pathData: string;
  viewBox?: string;
  color?: string;
  opacity?: number;
  isMask?: boolean; // True transparency via CSS mask (cuts image without solid color)
  shadow?: 'none' | 'soft' | 'medium' | 'strong'; // Realistic drop shadow
  layers?: CustomDividerLayer[]; // Multi-layer shapes with depth
  flipHorizontal?: boolean;
  invert?: boolean;
  position?: 'bottom' | 'top';
  heightPx?: number;
  widthPercent?: number;
  createdAt?: number;
}

export interface HeaderDividerPageConfig {
  global?: HeaderDividerStyle;
  home?: HeaderDividerStyle;
  category?: HeaderDividerStyle;
  allCompanies?: HeaderDividerStyle;
  businessDetail?: HeaderDividerStyle;
  jobs?: HeaderDividerStyle;
  news?: HeaderDividerStyle;
  faq?: HeaderDividerStyle;
  subpages?: HeaderDividerStyle;
  footer?: HeaderDividerStyle;
}

export interface CategoryHeaderConfig {
  image: string;
  imageAltDe?: string;
  imageAltNl?: string;
  credit?: string;
  isAiGenerated?: boolean;
  titleDe?: string;
  titleNl?: string;
  subtitleDe?: string;
  subtitleNl?: string;
  objectPosition?: string;
}

export type HomeHeroStyle = 
  | 'split-gradient-badge'    // 1. Neueröffnung-Stil (Rechtsfreigestellt mit weichem Verlauf)
  | 'split-card-glow'         // 2. Moderner Split mit schwebender Fotokarte & Glow
  | 'cinematic-overlay'       // 3. Cinematische Vollbild-Szenerie mit Dunkelverlauf
  | 'split-diagonal-cut'      // 4. Dynamischer Diagonalschnitt (Angled Split)
  | 'magazine-editorial'      // 5. Magazin & Editorial (Gerahmtes Passepartout)
  | 'panoramic-compact'       // 6. Kompakter Panoramabalken (Fokus auf Suche)
  | 'split-curved-arch'       // 7. Organischer Rundbogen (Boutique Portal Arch)
  | 'glassmorphism-card'      // 8. Frosted-Glassmorphism Dock
  | 'minimal-side-by-side'    // 9. Klares 50/50 Side-by-Side (Moderne Galerie)
  | 'immersive-gradient-fade'; // 10. Atmosphärischer Horizont-Verlauf

export interface HomeHeroConfig {
  style: HomeHeroStyle;
  imageUrl?: string;
  imageAlt?: string;
  credit?: string;
  showCredit?: boolean;
  badgeText?: string;
  badgeTextNl?: string;
  objectPosition?: string;
  showStats?: boolean;
  showPopularSearches?: boolean;
}

export type CardLayoutId = 
  | 'default'
  | 'modern-compact'
  | 'horizontal-card'
  | 'editorial-minimal'
  | 'hero-overlay'
  | 'bold-brand'
  | 'floating-avatar'
  | 'accent-sidebar'
  | 'badge-ribbon'
  | 'photo-mosaic'
  | 'tag-cloud-services'
  | 'flat-paper'
  | 'dark-emerald'
  | 'interactive-flip'
  | 'bento-grid';

export interface DesignSettings {
  headlineFont: string;
  bodyFont: string;
  headlineWeight: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  headlineLetterSpacing: 'tight' | 'normal' | 'wide';
  presetId?: string;
  headerDividers?: HeaderDividerPageConfig;
  customDividers?: CustomDivider[];
  categoryHeaders?: Record<string, CategoryHeaderConfig>;
  cardLayout?: CardLayoutId;
  homeHero?: HomeHeroConfig;
}

export interface Review {
  id: string;
  userId?: string;
  authorName?: string;
  businessId?: string;
  text: string;
  rating: number;
  status: 'pending' | 'approved';
  date: string;
  images?: string[];
  ownerReply?: string;
  source?: 'internal' | 'google' | 'provenexpert' | 'tripadvisor' | string;
  sourceUrl?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  type: string; // z.B. Vollzeit, Teilzeit, Minijob, Ausbildung, Praktikum, Freelance
  createdAt: string;
  externalUrl?: string;
  source?: string;
  location?: string;
  salary?: string;
}

export interface NewsArticle {
  id: string;
  slug?: string;
  slug_nl?: string;
  title: string;
  title_nl?: string;
  content: string;
  content_nl?: string;
  category?: string;
  category_nl?: string;
  author: string;
  businessId?: string;
  businessName?: string;
  businessSlug?: string;
  date: string;
  imageUrl?: string;
  imageSource?: string;
  imageCredit?: string;
  imagePosition?: string;
  isAiGenerated?: boolean;
  isBusinessNews?: boolean; // true = von Premium-Unternehmen eingereicht
  status: 'pending' | 'approved';
}

export interface BusinessNewsArticle {
  id: string;
  title: string;
  excerpt: string;       // Kurztext (max. 300 Zeichen)
  content: string;       // Volltext
  publishedAt: string;   // ISO-Datum
  externalLink?: string; // Optionaler Backlink
  imageUrl?: string;     // Optionales Vorschaubild
  status: 'published' | 'draft';
}

export interface BusinessTranslations {
  nl?: {
    description?: string;
    extendedDescription?: string;
    services?: string[];
    products?: string[];
  };
}

export interface EventItem {
  id: string;
  title: string;
  title_nl?: string;
  description: string;
  description_nl?: string;
  startDate: string; // ISO-Datum (YYYY-MM-DD)
  endDate?: string;  // ISO-Datum (YYYY-MM-DD)
  startTime?: string; // z.B. "18:00"
  endTime?: string;   // z.B. "22:00"
  location?: string;
  coordinates?: { lat: number; lng: number };
  category: string;
  imageUrl?: string;
  imageSource?: string;
  imageCredit?: string;
  isAiGenerated?: boolean;
  organizer?: string;
  organizer_nl?: string;
  hideOrganizer?: boolean;
  externalUrl?: string;
  externalUrl_nl?: string;
  ticketUrl?: string;
  ticketUrl_nl?: string;
  slug?: string;
  slug_nl?: string;
  isPremium?: boolean;
  price?: string;
  recurrence?: string;
  recurrence_nl?: string;
  seriesId?: string;
}

export interface Business {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  description: string;
  email?: string;
  address?: string;
  district?: string;
  coordinates?: { lat: number, lng: number };
  phone?: string;
  website?: string;
  imageFallback?: string;
  uploadedImage?: string;
  imageLink?: string;
  openingHours?: OpeningHours;
  reviews?: Review[];
  services?: string[];
  products?: string[];
  jobs?: Job[];
  events?: EventItem[];
  businessNews?: BusinessNewsArticle[];
  documents?: BusinessDocument[];
  featureBadges?: string[];
  searchSynonyms?: string[];
  customCta?: CustomActionCta;
  isPremium?: boolean;
  headerImage?: string;
  headerPosition?: HeaderPositionConfig;
  gallery?: string[];
  galleryCategories?: GalleryCategory[];
  logoUrl?: string;
  logoBgColor?: string;
  extendedDescription?: string;
  ownerId?: string;
  status?: 'pending' | 'approved' | 'deactivated';
  isVerified?: boolean;
  city?: string;
  additionalCategories?: { category: string, subcategory: string }[];
  translations?: BusinessTranslations;
  description_nl?: string;
  extendedDescription_nl?: string;
  services_nl?: string[];
  products_nl?: string[];
  contactPerson?: ContactPerson;
  emailNotifications?: boolean;
  notificationOptOutAt?: string;
  hasShop?: boolean;
  shopUrl?: string;
  isActive?: boolean;
  deactivationRedirectType?: '301' | '302';
  deactivationReason?: string;
  deactivatedAt?: string;
  ownerEmail?: string;
  slug?: string;
  rating?: number;
  reviewCount?: number;
  featured?: boolean;
  [key: string]: any;
}

export interface ContactPerson {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  imageUrl?: string;
}

export interface BusinessDocument {
  id: string;
  title: string;
  type: 'menu' | 'pricelist' | 'flyer' | 'brochure' | 'other';
  url: string;
  fileSize?: string;
  updatedAt?: string;
}

export interface CustomActionCta {
  text: string;
  url: string;
  type?: 'booking' | 'table' | 'emergency' | 'inquiry' | 'rental' | 'custom';
}

export interface HeaderPositionConfig {
  desktop?: string; // z.B. '50% 50%', 'center center'
  tablet?: string;
  mobile?: string;
}

export interface GalleryImage {
  url: string;
  alt?: string;
  title?: string;
}

export interface GalleryCategory {
  id: string;
  name: string;
  name_nl?: string;
  images: GalleryImage[];
}

export interface UserProfile {
  uid: string;
  email: string | null;
  role: 'admin' | 'business_owner' | 'user';
  businessId?: string;
  ownedBusinessId?: string;
  displayName?: string;
  phone?: string;
  createdAt?: string;
  lastLoginAt?: string;
  banned?: boolean;
  bannedReason?: string;
  bannedAt?: string;
}

export interface UserMessage {
  id: string;
  toUid: string;
  toEmail?: string | null;
  fromEmail?: string;
  subject: string;
  body: string;
  createdAt: string;
  read?: boolean;
  readAt?: string;
}

export type ThemeKey = 'nature' | 'winter' | 'modern' | 'alpine' | 'panorama' | 'glass' | 'dark';

export interface ThemeConfig {
  name: string;
  description: string;
  bgPage: string;
  textBase: string;
  textMuted: string;
  primaryBtn: string;
  categoryTagActive: string;
  categoryTagInactive: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  iconAccent: string;
  headerBg: string;
  backgroundImage?: string;
  backgroundBlur?: string;
  backgroundOpacity?: string;
  bottomRightImage?: string;
}

export interface TrackingScript {
  id: string;
  name: string;
  category: 'analytics' | 'marketing' | 'externalMedia';
  code: string;
  isActive: boolean;
}

export type AdPlacement = 'directory' | 'news_overview' | 'news_detail' | 'events_overview' | 'events_detail';

export interface AdBanner {
  id: string;
  title: string;
  title_nl?: string;
  ctaText?: string;
  ctaText_nl?: string;
  companyName?: string;
  businessId?: string;
  imageUrl: string;
  imageUrl_nl?: string;
  targetUrl: string;
  category: string; // 'Alle' or specific category name like 'Gastronomie', 'Handwerk', etc.
  categories?: string[]; // Multiple categories / subcategories or ['Alle']
  placements?: AdPlacement[]; // Where the banner is displayed: directory, news_overview, news_detail
  subcategory?: string;
  position?: 'skyscraper_right' | 'sidebar' | 'custom';
  isActive: boolean;
  isPermanent?: boolean; // true = stays active indefinitely until paused or deleted
  badgeText?: string; // default "Anzeige"
  badgeText_nl?: string; // default "Advertentie"
  clicks?: number;
  impressions?: number;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

export interface AdInquiry {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone?: string | null;
  category?: string;
  categories?: string[];
  categoryCount?: number;
  pricePerCategory?: number;
  totalMonthlyPrice?: number;
  message?: string | null;
  status: 'new' | 'contacted' | 'booked' | 'declined';
  createdAt: string;
}

export interface PricingSettings {
  // Standardpreise
  premiumMonthly: string;
  premiumYearly: string;
  premiumYearlyTotal: string;

  // Bannerwerbung Preise
  bannerTier1: string;
  bannerTier2: string;
  bannerTier3: string;
  bannerTier2Discount: string;
  bannerTier3Discount: string;
  cancellationPeriod: string;

  // Aktionen & Streichpreise
  isOfferActive: boolean;
  offerStartDate?: string;
  offerEndDate?: string;
  offerBadgeText?: string;
  offerMonthlyPrice?: string;
  offerYearlyPrice?: string;
  offerYearlyTotal?: string;
  strikethroughMonthly?: string;
  strikethroughYearly?: string;

  // Banderole oben rechts
  showRibbon: boolean;
  ribbonText?: string;
  ribbonLink?: string;
  ribbonBgColor?: string;
  ribbonTextColor?: string;
}

export interface FuelStationPrice {
  id: string;
  tankerId?: string;
  name: string;
  brand: string;
  street: string;
  houseNumber?: string;
  postCode: string;
  city: string;
  district?: string;
  isOpen: boolean;
  diesel: number | null;
  e5: number | null;
  e10: number | null;
  dist?: number;
  lat?: number;
  lng?: number;
  businessSlug?: string;
  businessPath?: string;
  isLocal?: boolean;
}

export interface FuelPriceResponse {
  ok: boolean;
  source: string;
  lastUpdated: string;
  isLive?: boolean;
  apiKeyRequired?: boolean;
  stations: FuelStationPrice[];
}

export interface QnAnswer {
  id: string;
  authorName: string;
  authorEmail?: string;
  userId?: string;
  isOwner?: boolean;      // True if answered by the verified business owner
  isAdmin?: boolean;      // True if answered by Winterberg Verzeichnis Team
  text: string;
  createdAt: string;     // ISO Date
  status: 'approved' | 'pending';
  likes?: number;
}

export interface Question {
  id: string;
  type: 'general' | 'business'; // 'general' = Winterberg FAQ, 'business' = Business profile
  businessId?: string;
  businessName?: string;
  businessSlug?: string;
  businessEmail?: string;
  question: string;
  authorName: string;
  authorEmail?: string;         // Optional for answer notification
  userId?: string;
  createdAt: string;            // ISO Date
  status: 'approved' | 'pending';
  answers: QnAnswer[];
  likes?: number;
  lang?: 'de' | 'nl';
}

// 1. Wintersport & Pistenbericht
export interface SkiResortStatus {
  id: string;
  name: string;
  name_nl?: string;
  status: 'open' | 'partial' | 'closed';
  openLifts: number;
  totalLifts: number;
  openSlopesKm: number;
  totalSlopesKm: number;
  snowDepthMountain: number; // in cm
  snowDepthValley: number;   // in cm
  snowCondition: 'powder' | 'compact' | 'wet' | 'machine' | 'none';
  floodlightTonight: boolean;
  tobogganLiftsOpen: number;
  crossCountryTrailsKm: number;
  lastUpdated: string;
  websiteUrl: string;
  description: string;
  description_nl?: string;
}

export interface WebcamSpot {
  id: string;
  title: string;
  title_nl?: string;
  location: string;
  altitudeMeters: number;
  operator: string;
  previewImageUrl: string;
  liveStreamUrl: string;
  statusText?: string;
  statusText_nl?: string;
}

// 2. Abfallkalender
export type WasteBinType = 'rest' | 'paper' | 'organic' | 'yellow' | 'hazard' | 'bulky';

export interface WasteCollectionItem {
  id: string;
  date: string; // YYYY-MM-DD
  binType: WasteBinType;
  title: string;
  title_nl?: string;
  notes?: string;
  notes_nl?: string;
}

export interface DistrictWasteSchedule {
  district: string;
  district_nl?: string;
  collections: WasteCollectionItem[];
}

// 3. E-Ladestationen
export interface ChargingStation {
  id: string;
  name: string;
  operator: string;
  address: string;
  district: string;
  lat: number;
  lng: number;
  isFastCharger: boolean; // DC >= 50 kW
  maxPowerKw: number;
  plugs: {
    type: 'CCS' | 'Type2' | 'CHAdeMO' | 'Schuko';
    count: number;
    powerKw: number;
  }[];
  costInfo?: string;
  costInfo_nl?: string;
  parkingFeeInfo?: string;
  parkingFeeInfo_nl?: string;
  availableHours?: string;
  nearbyHighlights?: {
    name: string;
    category: string;
    distanceMeters: number;
    businessSlug?: string;
    businessPath?: string;
  }[];
}

// 4. Winterberger Auftragsbörse (Ausschreibungen & Handwerksaufträge)
export type TenderTimeframe = 'urgent' | '1_month' | '3_months' | 'flexible';

export interface TenderProject {
  id: string;
  title: string;
  category: string;             // Standard "Handwerk"
  subcategory: string;          // z. B. "Heizungstechnik", "Elektriker", "Dachdecker", "Maler & Lackierer", "Schreinereien", "Bauunternehmen", "Gartenbauer", "Bäderstudios", "Sonstiges Handwerk"
  district: string;             // Ortsteil in Winterberg
  timeframe: TenderTimeframe;   // Ausführungszeitraum
  description: string;          // Projektbeschreibung
  budgetRange?: string;         // z. B. "Bis 1.000 €", "1.000 - 5.000 €", "Über 5.000 €", "Keine Angabe"
  images?: string[];            // Optional Bild-URLs / Base64
  
  // Kontaktdaten des Auftraggebers (Geschützt - sichtbar für verifizierte Premium-Partner & Admin)
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  preferredContactMethod?: 'phone' | 'email' | 'any';

  // Status & Verwaltung
  status: 'active' | 'completed' | 'cancelled';
  manageToken: string;          // Geheimer Token zum Verwalten / Schließen durch den Auftraggeber
  createdAt: number;
  unlockedBy?: string[];        // Array von businessIds oder userUids, die den Kontakt eingesehen haben
  viewsCount?: number;
}



