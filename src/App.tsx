import React, { useState, useEffect, Suspense, Component, type ReactNode, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Menu, X, Check, Bot, MapPin, Phone, Globe, ChevronRight, ChevronDown, Plus, ArrowLeft, ArrowRight, Image as ImageIcon, Trash2, Edit2, LogIn, LogOut, Map as MapIcon, List as ListIcon, Star, Lock, Clock, Settings, SearchCode, BadgeCheck, Sun, Moon, Briefcase, CreditCard, FileText , User, Users, Bed, Utensils, Hammer, ShoppingBag, Code2, Building2, Sparkles, ArrowUpDown, Calendar, AlertCircle, Upload, ExternalLink, Trophy, Medal, Award, Fuel, Siren, Smartphone, Download, Eye, EyeOff, Heart, Palette, Newspaper, MessageSquare, ShieldCheck, Layers, RefreshCw, Snowflake, TreePine, Bell, Store, Layout, PartyPopper, Instagram } from 'lucide-react';
import { 
  businesses as initialBusinesses, 
  categories, 
  themes, 
  initialAds,
  categoryImageMap
} from './data';
import { initialNews } from './dataNews';
import { ThemeKey, CategoryGroup, Business, SeoSettings, DesignSettings, AdBanner, PricingSettings } from './types';
import { DEFAULT_PRICING_SETTINGS } from './config';
import Logo from './components/Logo';
import NotFound from './components/NotFound';
import BusinessDetail from './components/BusinessDetail';
import BusinessCategoryIcon from './components/BusinessCategoryIcon';
import { loadGoogleFont } from './utils/fontLoader';
const AdminDesignManager = React.lazy(() => import('./components/AdminDesignManager'));
import HeaderShapeDivider, { getEffectiveDivider } from './components/HeaderShapeDivider';
import { isOpenNow, canDisplayOpeningHours, isSundayOpen, isBusinessClaimed, sanitizeBusinessPremiumFields } from './utils';
import ReviewForm from './components/ReviewForm';
import { Review } from './types';
import { useAuth } from './AuthContext';
import Login from './components/Login';
import { MegaMenu } from './components/MegaMenu';
import SkyscraperBanner from './components/SkyscraperBanner';
import AdInquiryModal from './components/AdInquiryModal';
const AdminAdsManager = React.lazy(() => import('./components/AdminAdsManager'));
import ReviewWidget, { WidgetLayout, WidgetTheme } from './components/ReviewWidget';
import WidgetGeneratorModal from './components/WidgetGeneratorModal';
import UnsubscribeModal from './components/UnsubscribeModal';
import ShareButton from './components/ShareButton';
import { notifyBusinessNewReview } from './services/reviewNotificationService';
import CookieConsent from './components/CookieConsent';
import DynamicScriptLoader from './components/DynamicScriptLoader';
import { trackPageView, initGA, getGoogleAnalyticsId } from './utils/analytics';
import {
  RouteState,
  findCategoryFromSlug,
  findSubcategoryFromSlug,
  buildLocalizedUrl,
  getAlternateUrls,
  getCategorySlug,
  getSubcategorySlug,
  getBusinessSlug,
  getBusinessPath,
  slugify,
  STATIC_PAGE_SLUGS,
  getLegacyCategoryRedirect,
  getSystemRedirects,
  BUSINESS_DEDUPLICATION_REDIRECTS,
  isBusinessDeactivated,
  DISTRICTS,
  getDistrictSlug,
  findDistrictFromSlug
} from './utils/routes';
import { getLocalizedBusiness, fetchDutchTranslation, translateTextToDutch } from './utils/translator';
import { getBusinessReviewUsps } from './utils/reviewUsps';
import { detectTargetLanguage, setUserPreferredLanguage } from './services/geoService';
import { searchBusinesses, parseSearchQuery, SearchMatchResult } from './utils/searchEngine';
import { 
  getCachedItem, 
  setCachedItem, 
  invalidateCache, 
  getLocalVersion, 
  setLocalVersion, 
  getRemoteBusinessesVersion, 
  bumpRemoteBusinessesVersion, 
  CACHE_KEYS, 
  CACHE_TTLS 
} from './utils/dbCache';

// Lazy-load heavy components that most visitors never see (code-splitting)
const DirectoryMap = React.lazy(() => import('./components/DirectoryMap'));
const Impressum = React.lazy(() => import('./components/Impressum'));
const AGB = React.lazy(() => import('./components/AGB'));
const SubmitBusiness = React.lazy(() => import('./components/SubmitBusiness'));
const PricingTable = React.lazy(() => import('./components/PricingTable'));
const AdminPricingManager = React.lazy(() => import('./components/AdminPricingManager'));
const FuelPricesPage = React.lazy(() => import('./components/FuelPricesPage'));
const EmergencyPage = React.lazy(() => import('./components/EmergencyPage'));
const JobsBoard = React.lazy(() => import('./components/JobsBoard'));
const EventsBoard = React.lazy(() => import('./components/EventsBoard'));
const EventDetail = React.lazy(() => import('./components/EventDetail'));
const AdminPanel = React.lazy(() => import('./components/AdminPanel'));
const ScriptManager = React.lazy(() => import('./components/ScriptManager'));
const Datenschutz = React.lazy(() => import('./components/Datenschutz'));
const NewsBoard = React.lazy(() => import('./components/NewsBoard'));
const NewsDetail = React.lazy(() => import('./components/NewsDetail'));
const SubmitNews = React.lazy(() => import('./components/SubmitNews'));
const WinterbergFaq = React.lazy(() => import('./components/WinterbergFaq'));
const GroundingPage = React.lazy(() => import('./components/GroundingPage'));
const BestOfPage = React.lazy(() => import('./components/BestOfPage'));
const HeimatCardPage = React.lazy(() => import('./components/HeimatCardPage'));
const SundayOpenPage = React.lazy(() => import('./components/SundayOpenPage'));
const SkiReportPage = React.lazy(() => import('./components/SkiReportPage'));
const WasteCalendarPage = React.lazy(() => import('./components/WasteCalendarPage'));
const ChargingStationsPage = React.lazy(() => import('./components/ChargingStationsPage'));
const ShoppingThemePage = React.lazy(() => import('./components/ShoppingThemePage'));
const SkiThemePage = React.lazy(() => import('./components/SkiThemePage'));
const KidsOnSkiPage = React.lazy(() => import('./components/KidsOnSkiPage'));
const HandwerkerLandingPage = React.lazy(() => import('./components/HandwerkerLandingPage'));
const PartyLocationsThemePage = React.lazy(() => import('./components/PartyLocationsThemePage'));
const OpeningsThemePage = React.lazy(() => import('./components/OpeningsThemePage'));
const ChristmasThemePage = React.lazy(() => import('./components/ChristmasThemePage'));
const SilvesterThemePage = React.lazy(() => import('./components/SilvesterThemePage'));
const Auftragsboerse = React.lazy(() => import('./components/Auftragsboerse'));
const TendersAdminPanel = React.lazy(() => import('./components/TendersAdminPanel'));
import { db, auth, storage } from './firebase';
import { collection, getDocs, getDoc, doc, setDoc, updateDoc, deleteDoc, addDoc, query, where, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useTranslation } from './i18n';
import { getSeoContent } from './utils/seoContent';
import { getCategoryHeader } from './utils/categoryHeaders';
import { signOut } from 'firebase/auth';
import { RankingBadge } from './components/RankingBadge';
import { getBusinessRankingBadge } from './utils/bestOfRankingBadges';
const TestKachelPreview = React.lazy(() => import('./components/TestKachelPreview'));
import HomeHeroSection from './components/HomeHeroSection';
const AdminHeroHeaderManager = React.lazy(() => import('./components/AdminHeroHeaderManager'));
import { DEFAULT_HOME_HERO_CONFIG } from './utils/homeHeroOptions';
import BusinessCard, { setGlobalCardLayout } from './components/BusinessCard';
const ClaimsAdminPanel = React.lazy(() => import('./components/ClaimsAdminPanel'));
const UsersAdminPanel = React.lazy(() => import('./components/UsersAdminPanel'));
const QuestionsAdminPanel = React.lazy(() => import('./components/QuestionsAdminPanel'));
const EventsAdminPanel = React.lazy(() => import('./components/EventsAdminPanel'));
import PromoTopBar from './components/PromoTopBar';
import SkiOpeningTopBar from './components/SkiOpeningTopBar';
import PwaInstallPrompt from './components/PwaInstallPrompt';
import AppBottomNav from './components/AppBottomNav';
import { GermanFlag, DutchFlag } from './components/FlagIcons';
import { generateLocalBusinessSchema, generateCollectionPageSchema, generateItemListSchema, generateWebSiteSearchSchema } from './utils/schemaGenerator';
import FavoritesDrawer from './components/FavoritesDrawer';
import { useFavorites } from './utils/favorites';
import { isAdminEmail } from './utils/admin';
import { PushNotificationStatsCard } from './components/PushNotificationStatsCard';
import { setupForegroundPushListener } from './services/pushNotificationService';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  state = { hasError: false, error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("React ErrorBoundary caught error:", error, errorInfo);
  }

  render() {
    const s = (this as any).state;
    if (s && s.hasError) {
      return (
        <div className="w-full max-w-xl mx-auto p-8 my-10 bg-white border border-red-200 rounded-xl text-center shadow-lg">
          <h2 className="text-xl font-bold text-red-700 mb-2">Ein Anzeigefehler ist aufgetreten</h2>
          <p className="text-sm text-gray-600 mb-4 font-mono bg-red-50 p-3 rounded text-left overflow-auto max-h-32">
            {s.error?.message || 'Laufzeitfehler'}
          </p>
          <button 
            onClick={() => { (this as any).setState({ hasError: false, error: null }); window.location.reload(); }}
            className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg transition-colors"
          >
            Seite neu laden
          </button>
        </div>
      );
    }
    return (this as any).props?.children;
  }
}

export function extractLocation(bus: Business): string {
  let loc = bus.district;
  if (!loc) {
    const addr = bus.address || '';
    loc = addr.includes(',') ? addr.split(',')[1]?.trim().split(' ')[1] : addr;
  }
  if (!loc) return 'Winterberg';
  if (loc === 'Winterberg-Siedlinghausen') return 'Siedlinghausen';
  if (loc.startsWith('Winterberg-')) {
    const sub = loc.replace('Winterberg-', '');
    if ((DISTRICTS as readonly string[]).includes(sub)) return sub;
  }
  return loc;
}

export default function App() {

  const { currentUser, userProfile } = useAuth();
  const { t, lang, setLang } = useTranslation();
  const [activeThemeKey, setActiveThemeKey] = useState<ThemeKey>('nature');
  
  // URL Parse (Prioritize Path)
  let initialNotFound = false;
  let defaultCategory = 'Alle';
  let defaultSearchQuery = '';
  let initialSelectedBusiness: Business | null = null;
  let initialJobsMode = false;
  let initialEventsMode = false;
  let initialEventSlug: string | null = null;
  let initialJobsCategory: string | null = null;
  let initialAllMode = false;
  let initialLocation = 'Alle';
  let initialBestOfMode = false;
  let initialBestOfCategory = 'Alle';
  let initialBestOfSubcategory: string | undefined = undefined;
  let initialNewsMode = false;
  let initialNewsSubmitMode = false;
  let initialNewsId: string | null = null;
  let initialFaqMode = false;
  let initialHeimatCardMode = false;
  let initialImpressumMode = false;
  let initialDatenschutzMode = false;
  let initialAGBMode = false;
  let initialGroundingMode = false;
  let initialPricingMode = false;
  let initialFuelPricesMode = false;
  let initialEmergencyMode = false;
  let initialSubmitMode = false;
  let initialSundayOpenMode = false;
  let initialSkiReportMode = false;
  let initialWebcamsMode = false;
  let initialWasteCalendarMode = false;
  let initialChargingStationsMode = false;
  let initialShoppingThemeMode = false;
  let initialSkiThemeMode = false;
  let initialKidsOnSkiMode = false;
  let initialHandwerkerLandingMode = false;
  let initialPartyLocationsMode = false;
  let initialOpeningsThemeMode = false;
  let initialChristmasThemeMode = false;
  let initialSilvesterThemeMode = false;
  let initialAuftraegeMode = false;
  let initialEmbedMode = false;
  let initialEmbedBusinessId = '';
  let initialEmbedLayout: WidgetLayout = 'badge';
  let initialEmbedTheme: WidgetTheme = 'light';
  let initialEmbedWhitelabel = false;

  if (typeof window !== 'undefined') {
    const searchParams = new URLSearchParams(window.location.search);
    const ortFromQuery = searchParams.get('ort');
    if (ortFromQuery) {
      initialLocation = ortFromQuery;
    }

    const path = window.location.pathname;
    const pathParts = path.split('/').filter(Boolean);
    if (pathParts[0] === 'nl') {
      pathParts.shift();
    }
    
    if (pathParts[0]) {
      const decodedPart1 = decodeURIComponent(pathParts[0]).toLowerCase();
      if (decodedPart1 === 'embed' || decodedPart1 === 'widget') {
        initialEmbedMode = true;
        let busId = '';
        if (pathParts[1] && (pathParts[1].toLowerCase() === 'reviews' || pathParts[1].toLowerCase() === 'badge')) {
          busId = decodeURIComponent(pathParts[2] || '');
        } else if (pathParts[1]) {
          busId = decodeURIComponent(pathParts[1]);
        }
        initialEmbedBusinessId = busId;

        const params = new URLSearchParams(window.location.search);
        const l = params.get('layout');
        if (l === 'card' || l === 'carousel' || l === 'simple_badge' || l === 'badge') {
          initialEmbedLayout = l;
        }
        const th = params.get('theme');
        if (th === 'dark' || th === 'brand' || th === 'transparent' || th === 'light') {
          initialEmbedTheme = th;
        }
        initialEmbedWhitelabel = params.get('whitelabel') === '1' || params.get('whitelabel') === 'true';
      } else if (decodedPart1 === 'die-besten' || decodedPart1 === 'de-beste' || decodedPart1 === 'best-of') {
        initialBestOfMode = true;
        if (pathParts[1]) {
          const decodedPart2 = decodeURIComponent(pathParts[1]);
          const catName = findCategoryFromSlug(decodedPart2) || categories.find(c => c.name.toLowerCase() === decodedPart2.toLowerCase())?.name;
          if (catName) {
            initialBestOfCategory = catName;
            if (pathParts[2]) {
              const decodedPart3 = decodeURIComponent(pathParts[2]);
              const subName = findSubcategoryFromSlug(decodedPart3) || categories.find(c => c.name === catName)?.subcategories.find(s => s.toLowerCase() === decodedPart3.toLowerCase() || slugify(s) === decodedPart3.toLowerCase());
              if (subName) {
                initialBestOfSubcategory = subName;
              }
            }
          }
        }
      } else if (decodedPart1 === 'news' || decodedPart1 === 'nieuws') {
        initialNewsMode = true;
        if (pathParts[1] && (decodeURIComponent(pathParts[1]).toLowerCase() === 'einreichen' || decodeURIComponent(pathParts[1]).toLowerCase() === 'indienen')) {
          initialNewsSubmitMode = true;
        } else if (pathParts[1]) {
          initialNewsId = decodeURIComponent(pathParts[1]);
        }
      } else if (decodedPart1 === 'alle-unternehmen' || decodedPart1 === 'alle-bedrijven') {
        initialAllMode = true;
        if (pathParts[1]) {
          const district = findDistrictFromSlug(decodeURIComponent(pathParts[1]));
          if (district) {
            initialLocation = district;
          }
        } else if (ortFromQuery && ortFromQuery !== 'Alle') {
          const dSlug = getDistrictSlug(ortFromQuery);
          if (dSlug) {
            const isNl = window.location.pathname.startsWith('/nl');
            const prefix = isNl ? '/nl' : '';
            const baseSlug = isNl ? 'alle-bedrijven' : 'alle-unternehmen';
            window.history.replaceState(null, '', `${prefix}/${baseSlug}/${dSlug}`);
          }
        }
      } else if (decodedPart1.startsWith('alle-unternehmen-ort-') || decodedPart1.startsWith('alle-bedrijven-ort-')) {
        const rawSlug = decodedPart1.replace(/^alle-(unternehmen|bedrijven)-ort-/, '');
        const foundDistrict = findDistrictFromSlug(rawSlug);
        const districtSlug = foundDistrict ? getDistrictSlug(foundDistrict) : rawSlug;
        const isNl = window.location.pathname.startsWith('/nl');
        const prefix = isNl ? '/nl' : '';
        const baseSlug = isNl ? 'alle-bedrijven' : 'alle-unternehmen';
        window.location.replace(`${prefix}/${baseSlug}/${districtSlug}`);
        return;
      } else if (decodedPart1 === 'stellenangebote' || decodedPart1 === 'jobs' || decodedPart1 === 'vacatures') {
        initialJobsMode = true;
        if (pathParts[1]) {
          initialJobsCategory = decodeURIComponent(pathParts[1]);
        }
      } else if (decodedPart1 === 'veranstaltungen' || decodedPart1 === 'events' || decodedPart1 === 'evenementen') {
        if (pathParts[1]) {
          initialEventSlug = decodeURIComponent(pathParts[1]);
        } else {
          initialEventsMode = true;
        }
      } else if (decodedPart1 === 'faq' || decodedPart1 === 'faqs' || decodedPart1 === 'veelgestelde-vragen' || decodedPart1 === 'winterberg-faq') {
        initialFaqMode = true;
      } else if (decodedPart1 === 'impressum' || decodedPart1 === 'colofon') {
        initialImpressumMode = true;
      } else if (decodedPart1 === 'datenschutz' || decodedPart1 === 'privacy') {
        initialDatenschutzMode = true;
      } else if (decodedPart1 === 'agb' || decodedPart1 === 'algemene-voorwaarden') {
        initialAGBMode = true;
      } else if (decodedPart1 === 'grounding' || decodedPart1 === 'groundingpage' || decodedPart1 === 'grounding-page') {
        initialGroundingMode = true;
      } else if (decodedPart1 === 'heimatkarte' || decodedPart1 === 'heimatcard' || decodedPart1 === 'buergerkarte') {
        initialHeimatCardMode = true;
      } else if (decodedPart1 === 'preise' || decodedPart1 === 'pricing' || decodedPart1 === 'prijzen') {
        initialPricingMode = true;
      } else if (decodedPart1 === 'aktuelle-spritpreise' || decodedPart1 === 'spritpreise' || decodedPart1 === 'actuele-brandstofprijzen' || decodedPart1 === 'brandstofprijzen') {
        initialFuelPricesMode = true;
      } else if (decodedPart1 === 'notdienste' || decodedPart1 === 'notdienst' || decodedPart1 === 'nooddiensten' || decodedPart1 === 'nooddienst' || decodedPart1 === 'apotheken-notdienst') {
        initialEmergencyMode = true;
      } else if (decodedPart1 === 'eintragen' || decodedPart1 === 'unternehmen-eintragen' || decodedPart1 === 'bedrijf-aanmelden') {
        initialSubmitMode = true;
      } else if (decodedPart1 === 'sonntags-geoeffnet' || decodedPart1 === 'zondag-geopend') {
        initialSundayOpenMode = true;
      } else if (decodedPart1 === 'pistenbericht' || decodedPart1 === 'skigebied-piste' || decodedPart1 === 'piste') {
        initialSkiReportMode = true;
      } else if (decodedPart1 === 'webcams' || decodedPart1 === 'webcam') {
        initialWebcamsMode = true;
      } else if (decodedPart1 === 'abfallkalender' || decodedPart1 === 'afvalkalender') {
        initialWasteCalendarMode = true;
      } else if (decodedPart1 === 'e-ladestationen' || decodedPart1 === 'laadpalen' || decodedPart1 === 'ladestationen') {
        initialChargingStationsMode = true;
      } else if (
        decodedPart1 === 'shoppen-in-winterberg' || 
        decodedPart1 === 'winkelen-in-winterberg' || 
        (decodedPart1 === 'themen' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'shoppen-in-winterberg') ||
        (decodedPart1 === 'themas' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'winkelen-in-winterberg')
      ) {
        initialShoppingThemeMode = true;
      } else if (
        (decodedPart1 === 'themen' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'skifahren-in-winterberg' && pathParts[2] && decodeURIComponent(pathParts[2]).toLowerCase() === 'kids-on-ski') ||
        (decodedPart1 === 'themas' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'skien-in-winterberg' && pathParts[2] && decodeURIComponent(pathParts[2]).toLowerCase() === 'kids-on-ski') ||
        decodedPart1 === 'kids-on-ski'
      ) {
        initialKidsOnSkiMode = true;
      } else if (
        decodedPart1 === 'skifahren-in-winterberg' || 
        decodedPart1 === 'skien-in-winterberg' || 
        decodedPart1 === 'skifahren' || 
        decodedPart1 === 'skien' || 
        (decodedPart1 === 'themen' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'skifahren-in-winterberg') ||
        (decodedPart1 === 'themas' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'skien-in-winterberg')
      ) {
        initialSkiThemeMode = true;
      } else if (
        decodedPart1 === 'handwerker-finden-in-winterberg' || 
        decodedPart1 === 'vakmensen-vinden-in-winterberg' || 
        decodedPart1 === 'handwerker-winterberg' || 
        (decodedPart1 === 'themen' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'handwerker-finden-in-winterberg') ||
        (decodedPart1 === 'themas' && pathParts[1] && decodeURIComponent(pathParts[1]).toLowerCase() === 'vakmensen-vinden-in-winterberg')
      ) {
        initialHandwerkerLandingMode = true;
      } else if (
        decodedPart1 === 'eventlocations-in-winterberg' || 
        decodedPart1 === 'evenementenlocaties-in-winterberg' || 
        decodedPart1 === 'eventlocations' || 
        decodedPart1 === 'evenementenlocaties' || 
        decodedPart1 === 'partylocations-in-winterberg' || 
        decodedPart1 === 'feestlocaties-in-winterberg' || 
        decodedPart1 === 'partylocations' || 
        decodedPart1 === 'feestlocaties' || 
        (decodedPart1 === 'themen' && pathParts[1] && (
          decodeURIComponent(pathParts[1]).toLowerCase() === 'eventlocations-in-winterberg' ||
          decodeURIComponent(pathParts[1]).toLowerCase() === 'eventlocations' ||
          decodeURIComponent(pathParts[1]).toLowerCase() === 'partylocations-in-winterberg' || 
          decodeURIComponent(pathParts[1]).toLowerCase() === 'partylocations'
        )) ||
        (decodedPart1 === 'themas' && pathParts[1] && (
          decodeURIComponent(pathParts[1]).toLowerCase() === 'evenementenlocaties-in-winterberg' ||
          decodeURIComponent(pathParts[1]).toLowerCase() === 'evenementenlocaties' ||
          decodeURIComponent(pathParts[1]).toLowerCase() === 'feestlocaties-in-winterberg' || 
          decodeURIComponent(pathParts[1]).toLowerCase() === 'feestlocaties'
        ))
      ) {
        initialPartyLocationsMode = true;
      } else if (
        decodedPart1 === 'neueroeffnungen-in-winterberg' || 
        decodedPart1 === 'nieuwe-openingen-in-winterberg' || 
        decodedPart1 === 'neueroeffnungen' || 
        decodedPart1 === 'nieuwe-openingen' || 
        (decodedPart1 === 'themen' && pathParts[1] && (decodeURIComponent(pathParts[1]).toLowerCase() === 'neueroeffnungen-in-winterberg' || decodeURIComponent(pathParts[1]).toLowerCase() === 'neueroeffnungen')) ||
        (decodedPart1 === 'themas' && pathParts[1] && (decodeURIComponent(pathParts[1]).toLowerCase() === 'nieuwe-openingen-in-winterberg' || decodeURIComponent(pathParts[1]).toLowerCase() === 'nieuwe-openingen'))
      ) {
        initialOpeningsThemeMode = true;
      } else if (
        decodedPart1 === 'weihnachtsfeier-in-winterberg-2026' || 
        decodedPart1 === 'kerstborrel-winterberg-2026' || 
        decodedPart1 === 'weihnachtsfeier-winterberg' || 
        decodedPart1 === 'weihnachtsfeier-in-winterberg' || 
        decodedPart1 === 'weihnachtsfeier-buchen' || 
        decodedPart1 === 'weihnachtsfeier' || 
        decodedPart1 === 'kerstborrel' || 
        (decodedPart1 === 'themen' && pathParts[1] && (decodeURIComponent(pathParts[1]).toLowerCase().includes('weihnachtsfeier') || decodeURIComponent(pathParts[1]).toLowerCase().includes('kerstborrel'))) ||
        (decodedPart1 === 'themas' && pathParts[1] && (decodeURIComponent(pathParts[1]).toLowerCase().includes('weihnachtsfeier') || decodeURIComponent(pathParts[1]).toLowerCase().includes('kerstborrel')))
      ) {
        initialChristmasThemeMode = true;
      } else if (
        decodedPart1 === 'silvester-feiern-in-winterberg-2026' || 
        decodedPart1 === 'silvester-feiern-in-winterberg' || 
        decodedPart1 === 'silvester-in-winterberg-2026' || 
        decodedPart1 === 'silvester-in-winterberg' || 
        decodedPart1 === 'silvester-winterberg-2026' || 
        decodedPart1 === 'silvester-winterberg' || 
        decodedPart1 === 'silvester-party-winterberg' || 
        decodedPart1 === 'silvester' || 
        decodedPart1 === 'oud-en-nieuw-vieren-winterberg-2026' || 
        decodedPart1 === 'oud-en-nieuw-winterberg-2026' || 
        decodedPart1 === 'oud-en-nieuw-winterberg' || 
        decodedPart1 === 'oud-en-nieuw' || 
        (decodedPart1 === 'themen' && pathParts[1] && (
          decodeURIComponent(pathParts[1]).toLowerCase().includes('silvester') || 
          decodeURIComponent(pathParts[1]).toLowerCase().includes('oud-en-nieuw')
        )) ||
        (decodedPart1 === 'themas' && pathParts[1] && (
          decodeURIComponent(pathParts[1]).toLowerCase().includes('silvester') || 
          decodeURIComponent(pathParts[1]).toLowerCase().includes('oud-en-nieuw')
        ))
      ) {
        initialSilvesterThemeMode = true;
      } else if (
        decodedPart1 === 'auftragsboerse' || 
        decodedPart1 === 'auftraege' || 
        decodedPart1 === 'opdrachten' || 
        decodedPart1 === 'ausschreibungen'
      ) {
        initialAuftraegeMode = true;
      } else if (decodedPart1 === 'abmelden' || decodedPart1 === 'uitschrijven') {
        // Will be handled by UnsubscribeModal
      } else {
        const catName = findCategoryFromSlug(decodedPart1) || categories.find(c => c.name.toLowerCase() === decodedPart1)?.name;
        
        if (catName) {
          defaultCategory = catName;
          const catGroup = categories.find(c => c.name === catName);
          
          if (pathParts[1]) {
            const decodedPart2 = decodeURIComponent(pathParts[1]);
            const subName = findSubcategoryFromSlug(decodedPart2) || catGroup?.subcategories.find(s => s.toLowerCase() === decodedPart2.toLowerCase() || slugify(s) === decodedPart2.toLowerCase());
            
            if (subName) {
              defaultCategory = subName;
              if (pathParts[2]) {
                const decodedPart3 = decodeURIComponent(pathParts[2]);
                const matchBusiness = (b: Business, rawPart: string) => {
                  const cleanPart = slugify(decodeURIComponent(rawPart));
                  const bCleanSlug = slugify(b.name);
                  const rawPartDecoded = decodeURIComponent(rawPart).toLowerCase();
                  const oldRawSlug = b.name.replace(/\s+/g, '-').toLowerCase();
                  return bCleanSlug === cleanPart || oldRawSlug === rawPartDecoded || b.id.toLowerCase() === rawPartDecoded;
                };
                const business = initialBusinesses.find(b => matchBusiness(b, decodedPart3));
                if (business) {
                  if (isBusinessDeactivated(business)) {
                    const isNl = window.location.pathname.startsWith('/nl');
                    window.location.replace(isNl ? '/nl/alle-bedrijven' : '/alle-unternehmen');
                  } else {
                    defaultSearchQuery = business.name;
                    initialSelectedBusiness = business;
                  }
                } else {
                  initialNotFound = true;
                }
              }
            } else {
              // maybe business?
              const matchBusiness = (b: Business, rawPart: string) => {
                const cleanPart = slugify(decodeURIComponent(rawPart));
                const bCleanSlug = slugify(b.name);
                const rawPartDecoded = decodeURIComponent(rawPart).toLowerCase();
                const oldRawSlug = b.name.replace(/\s+/g, '-').toLowerCase();
                return bCleanSlug === cleanPart || oldRawSlug === rawPartDecoded || b.id.toLowerCase() === rawPartDecoded;
              };
              const business = initialBusinesses.find(b => matchBusiness(b, decodedPart2));
              if (business) {
                if (isBusinessDeactivated(business)) {
                  const isNl = window.location.pathname.startsWith('/nl');
                  window.location.replace(isNl ? '/nl/alle-bedrijven' : '/alle-unternehmen');
                } else {
                  defaultSearchQuery = business.name;
                  initialSelectedBusiness = business;
                }
              } else {
                initialNotFound = true;
              }
            }
          }
        } else {
          initialNotFound = true;
        }
      }
    }
  }

  const [searchQuery, setSearchQuery] = useState(defaultSearchQuery);
  const [homeSearchInput, setHomeSearchInput] = useState('');
  const [showHomeSuggestions, setShowHomeSuggestions] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(defaultCategory);
  const [isNotFound, setIsNotFound] = useState(initialNotFound);
  const [unsubscribeBusinessId, setUnsubscribeBusinessId] = useState<string | null>(null);
  const [foregroundPushToast, setForegroundPushToast] = useState<{ title: string; body: string; url: string } | null>(null);

  useEffect(() => {
    let unsubscribe: any = null;
    setupForegroundPushListener((payload) => {
      const title = payload.notification?.title || payload.data?.title || 'Winterberg News';
      const body = payload.notification?.body || payload.data?.body || 'Neuigkeiten aus Winterberg';
      const rawUrl = payload.data?.url || payload.data?.link || '/news';
      const url = rawUrl.startsWith('http') ? rawUrl : `${window.location.origin}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
      setForegroundPushToast({ title, body, url });
    }).then(unsub => {
      unsubscribe = unsub;
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const bFromQuery = searchParams.get('b') || searchParams.get('abmelden') || searchParams.get('unsubscribe') || searchParams.get('businessId');
      const isAbmeldenPath = window.location.pathname.includes('/abmelden') || window.location.pathname.includes('/uitschrijven');
      if (bFromQuery || (isAbmeldenPath && searchParams.get('b'))) {
        setUnsubscribeBusinessId(bFromQuery || searchParams.get('b') || null);
      }
    }
  }, []);

  useEffect(() => {
    if (isNotFound) {
      const checkRedirect = async () => {
        const currentPath = window.location.pathname.replace(/\/+$/, '');

        // 1. Immediate in-memory check for business deduplication and system redirects
        const sysRedirects = getSystemRedirects(categories, initialBusinesses);
        const match = sysRedirects.find(r => r.source === currentPath || r.source === `${currentPath}/`);
        if (match) {
          window.location.replace(match.target);
          return;
        }

        // 2. Check cached or Firestore redirects collection
        try {
          let redirectsList = getCachedItem<Array<{ source: string; target: string }>>(CACHE_KEYS.REDIRECTS, CACHE_TTLS.REDIRECTS);
          if (!redirectsList) {
            const snap = await getDocs(collection(db, 'redirects'));
            redirectsList = [];
            snap.forEach(docSnap => {
              const data = docSnap.data();
              if (data.source && data.target) {
                redirectsList!.push({ source: data.source, target: data.target });
              }
            });
            setCachedItem(CACHE_KEYS.REDIRECTS, redirectsList);
          }

          let redirectTarget = null;
          for (const r of redirectsList) {
            if (r.source === currentPath || r.source + '/' === currentPath || r.source === currentPath + '/') {
              redirectTarget = r.target;
              break;
            }
          }
          if (redirectTarget) {
            window.location.replace(redirectTarget);
          }
        } catch(e) { console.error("Error fetching redirects", e); }
      };
      checkRedirect();
    }
  }, [isNotFound]);

  // Google Analytics Pageview Tracking (Property ID 302481363)
  useEffect(() => {
    initGA(getGoogleAnalyticsId());
    trackPageView(window.location.pathname, document.title);

    const handleLocationChange = () => {
      setTimeout(() => {
        trackPageView(window.location.pathname, document.title);
      }, 60);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  const [activeLocation, setActiveLocation] = useState<string>(initialLocation);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [sortBy, setSortBy] = useState<'featured' | 'rating' | 'reviews_count' | 'name_asc' | 'name_desc'>('featured');
  const [isAllMode, setIsAllMode] = useState(initialAllMode);
  const [isBestOfMode, setIsBestOfMode] = useState(initialBestOfMode);
  const [bestOfCategory, setBestOfCategory] = useState<string>(initialBestOfCategory);
  const [bestOfSubcategory, setBestOfSubcategory] = useState<string | undefined>(initialBestOfSubcategory);

  const [isNewsMode, setIsNewsMode] = useState(initialNewsMode);
  const [isEventsMode, setIsEventsMode] = useState(initialEventsMode);
  const [selectedEventSlug, setSelectedEventSlug] = useState<string | null>(initialEventSlug);
  const [isNewsSubmitMode, setIsNewsSubmitMode] = useState(initialNewsSubmitMode);
  const [newsId, setNewsId] = useState<string | null>(initialNewsId);
  const [isGroundingMode, setIsGroundingMode] = useState(initialGroundingMode);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isMobileSidebarFilterOpen, setIsMobileSidebarFilterOpen] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(initialSelectedBusiness);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const { count: favoriteCount } = useFavorites();
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const megaMenuTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnterMegaMenu = () => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    setIsMegaMenuOpen(true);
  };

  const handleMouseLeaveMegaMenu = () => {
    megaMenuTimeoutRef.current = setTimeout(() => {
      setIsMegaMenuOpen(false);
    }, 300);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsMegaMenuOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getCurrentRouteState = (): RouteState => {
    if (selectedBusiness) {
      return {
        view: 'business',
        category: selectedBusiness.category,
        subcategory: selectedBusiness.subcategory,
        businessSlug: getBusinessSlug(selectedBusiness.name)
      };
    }
    if (isBestOfMode) {
      return {
        view: 'best-of',
        category: bestOfCategory !== 'Alle' ? bestOfCategory : undefined,
        subcategory: bestOfSubcategory
      };
    }
    if (isJobsMode) return { view: 'jobs', jobsCategory: jobsCategory || undefined };
    if (selectedEventSlug) {
      let eventSlugNl: string | undefined;
      for (const b of businesses) {
        const ev = b.events?.find(e => e.id === selectedEventSlug || e.slug === selectedEventSlug || e.slug_nl === selectedEventSlug);
        if (ev) {
          eventSlugNl = ev.slug_nl || ev.slug || ev.id;
          break;
        }
      }
      return { view: 'event-detail', eventSlug: selectedEventSlug, eventSlugNl };
    }
    if (isEventsMode) return { view: 'events' };
    if (isNewsSubmitMode) return { view: 'news-submit' };
    if (newsId) {
      const art = initialNews.find(n => n.id === newsId || n.slug === newsId || n.slug_nl === newsId);
      return {
        view: 'news-detail',
        newsSlug: art?.slug || newsId,
        newsSlugNl: art?.slug_nl || art?.slug || newsId
      };
    }
    if (isNewsMode) return { view: 'news' };
    if (isFaqMode) return { view: 'faq' };
    if (isSubmitMode) return { view: 'submit' };
    if (isPricingMode) return { view: 'pricing' };
    if (isFuelPricesMode) return { view: 'fuel-prices' };
    if (isEmergencyMode) return { view: 'emergency' };
    if (isImpressumMode) return { view: 'impressum' };
    if (isDatenschutzMode) return { view: 'datenschutz' };
    if (isAGBMode) return { view: 'agb' };
    if (isGroundingMode) return { view: 'grounding' };
    if (isHeimatCardMode) return { view: 'heimatkarte' };
    if (isSundayOpenMode) return { view: 'sunday-open' };
    if (isSkiReportMode) return { view: 'ski-report' };
    if (isWebcamsMode) return { view: 'webcams' };
    if (isWasteCalendarMode) return { view: 'waste-calendar' };
    if (isChargingStationsMode) return { view: 'charging-stations' };
    if (isShoppingThemeMode) return { view: 'shopping-theme' };
    if (isSkiThemeMode) return { view: 'ski-theme' };
    if (isKidsOnSkiMode) return { view: 'kids-on-ski-theme' };
    if (isHandwerkerLandingMode) return { view: 'handwerker-theme' };
    if (isPartyLocationsMode) return { view: 'party-locations-theme' };
    if (isOpeningsThemeMode) return { view: 'openings-theme' };
    if (isChristmasThemeMode) return { view: 'christmas-theme' };
    if (isSilvesterThemeMode) return { view: 'silvester-theme' };
    if (isAuftraegeMode) return { view: 'auftragsboerse' };
    if (isAllMode) return { view: 'all', location: activeLocation };
    if (activeCategory !== 'Alle') {
      const parentCat = categories.find(c => c.subcategories.includes(activeCategory));
      if (parentCat) {
        return { view: 'category', category: parentCat.name, subcategory: activeCategory };
      }
      return { view: 'category', category: activeCategory };
    }
    return { view: 'home' };
  };

  // Automatic Geotargeting: Redirect visitors from Netherlands / Belgium (or Dutch browser) to Dutch version
  useEffect(() => {
    let isMounted = true;
    const runGeotargeting = async () => {
      try {
        const targetLang = await detectTargetLanguage();
        if (!isMounted || !targetLang) return;

        const currentPath = window.location.pathname;
        const isNlUrl = currentPath.startsWith('/nl/') || currentPath === '/nl';
        const currentUrlLang = isNlUrl ? 'nl' : 'de';

        if (targetLang !== currentUrlLang) {
          const state = getCurrentRouteState();
          const newUrl = buildLocalizedUrl(state, targetLang);
          if (newUrl && newUrl !== currentPath) {
            const search = window.location.search;
            const hash = window.location.hash;
            const finalUrl = newUrl.includes('?') ? newUrl : `${newUrl}${search}${hash}`;
            setLang(targetLang);
            window.history.replaceState(null, '', finalUrl);
          }
        }
      } catch (e) {
        console.warn('Geotargeting skipped:', e);
      }
    };

    runGeotargeting();

    return () => {
      isMounted = false;
    };
  }, []);

  const switchLanguage = (newLang: 'de' | 'nl') => {
    if (newLang === lang) return;
    setUserPreferredLanguage(newLang);
    setLang(newLang);
    const state = getCurrentRouteState();
    const newUrl = buildLocalizedUrl(state, newLang);
    window.history.pushState(null, '', newUrl);
  };
  
  const getPath = (p: string) => {
    if (!p || p === '/') return buildLocalizedUrl({ view: 'home' }, lang);

    const [pathOnly, queryString] = p.split('?');

    if (pathOnly === '/alle-unternehmen' || pathOnly === '/alle-bedrijven') {
      if (queryString) {
        const params = new URLSearchParams(queryString);
        const ort = params.get('ort');
        if (ort && ort !== 'Alle') {
          return buildLocalizedUrl({ view: 'all', location: ort }, lang);
        }
      }
      return buildLocalizedUrl({ view: 'all' }, lang);
    }

    if (pathOnly.startsWith('/alle-unternehmen/') || pathOnly.startsWith('/alle-bedrijven/')) {
      const parts = pathOnly.split('/').filter(Boolean);
      const isNlPrefix = parts[0] === 'nl';
      const offset = isNlPrefix ? 1 : 0;
      const districtSlug = parts[offset + 1];
      const district = districtSlug ? (findDistrictFromSlug(districtSlug) || districtSlug) : undefined;
      return buildLocalizedUrl({ view: 'all', location: district }, lang);
    }
    if (p.startsWith('/die-besten') || p.startsWith('/de-beste')) {
      const clean = p.startsWith('/') ? p.slice(1) : p;
      const parts = clean.split('/').filter(Boolean);
      const isNlPrefix = parts[0] === 'nl';
      const bestIdx = isNlPrefix ? 1 : 0;
      const catSlug = parts[bestIdx + 1];
      const subSlug = parts[bestIdx + 2];
      const cat = catSlug ? (findCategoryFromSlug(catSlug) || catSlug) : undefined;
      const sub = subSlug ? (findSubcategoryFromSlug(subSlug) || subSlug) : undefined;
      return buildLocalizedUrl({ view: 'best-of', category: cat, subcategory: sub }, lang);
    }
    if (p === '/jobs' || p === '/vacatures') return buildLocalizedUrl({ view: 'jobs' }, lang);
    if (p === '/news' || p === '/nieuws') return buildLocalizedUrl({ view: 'news' }, lang);
    if (p === '/faq' || p === '/faqs' || p === '/veelgestelde-vragen') return buildLocalizedUrl({ view: 'faq' }, lang);
    if (p === '/eintragen' || p === '/bedrijf-aanmelden') return buildLocalizedUrl({ view: 'submit' }, lang);
    if (p === '/preise' || p === '/prijzen') return buildLocalizedUrl({ view: 'pricing' }, lang);
    if (p === '/aktuelle-spritpreise' || p === '/actuele-brandstofprijzen') return buildLocalizedUrl({ view: 'fuel-prices' }, lang);
    if (p === '/notdienste' || p === '/nooddiensten') return buildLocalizedUrl({ view: 'emergency' }, lang);
    if (p === '/impressum' || p === '/colofon') return buildLocalizedUrl({ view: 'impressum' }, lang);
    if (p === '/datenschutz' || p === '/privacy') return buildLocalizedUrl({ view: 'datenschutz' }, lang);
    if (p === '/agb' || p === '/algemene-voorwaarden') return buildLocalizedUrl({ view: 'agb' }, lang);
    if (p === '/grounding' || p === '/groundingpage' || p === '/grounding-page') return buildLocalizedUrl({ view: 'grounding' }, lang);
    if (p === '/heimatkarte' || p === '/heimatcard' || p === '/buergerkarte') return buildLocalizedUrl({ view: 'heimatkarte' }, lang);
    if (p === '/sonntags-geoeffnet' || p === '/zondag-geopend') return buildLocalizedUrl({ view: 'sunday-open' }, lang);
    if (p === '/pistenbericht' || p === '/skigebied-piste' || p === '/piste') return buildLocalizedUrl({ view: 'ski-report' }, lang);
    if (p === '/webcams' || p === '/webcam') return buildLocalizedUrl({ view: 'webcams' }, lang);
    if (p === '/abfallkalender' || p === '/afvalkalender') return buildLocalizedUrl({ view: 'waste-calendar' }, lang);
    if (p === '/e-ladestationen' || p === '/laadpalen' || p === '/ladestationen') return buildLocalizedUrl({ view: 'charging-stations' }, lang);
    if (p === '/shoppen-in-winterberg' || p === '/winkelen-in-winterberg' || p === '/themen/shoppen-in-winterberg' || p === '/themas/winkelen-in-winterberg') return buildLocalizedUrl({ view: 'shopping-theme' }, lang);
    if (p === '/themen/skifahren-in-winterberg/kids-on-ski' || p === '/nl/themas/skien-in-winterberg/kids-on-ski' || p === '/themas/skien-in-winterberg/kids-on-ski' || p === '/kids-on-ski') return buildLocalizedUrl({ view: 'kids-on-ski-theme' }, lang);
    if (p === '/skifahren-in-winterberg' || p === '/skien-in-winterberg' || p === '/skifahren' || p === '/skien' || p === '/themen/skifahren-in-winterberg' || p === '/themas/skien-in-winterberg') return buildLocalizedUrl({ view: 'ski-theme' }, lang);
    if (p === '/themen/handwerker-finden-in-winterberg' || p === '/themas/vakmensen-vinden-in-winterberg' || p === '/handwerker-finden-in-winterberg' || p === '/vakmensen-vinden-in-winterberg' || p === '/handwerker-winterberg') return buildLocalizedUrl({ view: 'handwerker-theme' }, lang);
    if (p === '/themen/eventlocations-in-winterberg' || p === '/themas/evenementenlocaties-in-winterberg' || p === '/eventlocations-in-winterberg' || p === '/evenementenlocaties-in-winterberg' || p === '/eventlocations' || p === '/evenementenlocaties' || p === '/themen/partylocations-in-winterberg' || p === '/themas/feestlocaties-in-winterberg' || p === '/partylocations-in-winterberg' || p === '/feestlocaties-in-winterberg' || p === '/partylocations' || p === '/feestlocaties') return buildLocalizedUrl({ view: 'party-locations-theme' }, lang);
    if (p === '/themen/neueroeffnungen-in-winterberg' || p === '/themas/nieuwe-openingen-in-winterberg' || p === '/neueroeffnungen-in-winterberg' || p === '/nieuwe-openingen-in-winterberg' || p === '/neueroeffnungen' || p === '/nieuwe-openingen') return buildLocalizedUrl({ view: 'openings-theme' }, lang);
    if (p === '/themen/weihnachtsfeier-in-winterberg-2026' || p === '/themas/kerstborrel-winterberg-2026' || p === '/weihnachtsfeier-in-winterberg-2026' || p === '/kerstborrel-winterberg-2026' || p.includes('weihnachtsfeier') || p.includes('kerstborrel')) return buildLocalizedUrl({ view: 'christmas-theme' }, lang);
    if (p === '/themen/silvester-feiern-in-winterberg-2026' || p === '/themas/oud-en-nieuw-vieren-winterberg-2026' || p === '/silvester-feiern-in-winterberg-2026' || p === '/oud-en-nieuw-vieren-winterberg-2026' || p.includes('silvester') || p.includes('oud-en-nieuw')) return buildLocalizedUrl({ view: 'silvester-theme' }, lang);
    if (p === '/auftragsboerse' || p === '/auftraege' || p === '/opdrachten') return buildLocalizedUrl({ view: 'auftragsboerse' }, lang);

    const clean = p.startsWith('/') ? p.slice(1) : p;
    const parts = clean.split('/').filter(Boolean);
    if (parts.length === 1) {
      const cat = findCategoryFromSlug(parts[0]) || parts[0];
      return buildLocalizedUrl({ view: 'category', category: cat }, lang);
    }
    if (parts.length === 2) {
      const cat = findCategoryFromSlug(parts[0]) || parts[0];
      const sub = findSubcategoryFromSlug(parts[1]) || parts[1];
      return buildLocalizedUrl({ view: 'category', category: cat, subcategory: sub }, lang);
    }
    if (parts.length === 3) {
      const cat = findCategoryFromSlug(parts[0]) || parts[0];
      const sub = findSubcategoryFromSlug(parts[1]) || parts[1];
      const bSlug = parts[2];
      return buildLocalizedUrl({ view: 'business', category: cat, subcategory: sub, businessSlug: bSlug }, lang);
    }

    const base = lang === 'nl' ? '/nl' : '';
    if (p.startsWith('/')) return base + p;
    return base + '/' + p;
  };

  const resetToDirectory = () => {
    setSelectedBusiness(null);
    setIsAdminMode(false);
    setIsImpressumMode(false);
    setIsAGBMode(false);
    setIsDatenschutzMode(false);
    setIsSubmitMode(false);
    setIsPricingMode(false);
    setIsFuelPricesMode(false);
    setIsEmergencyMode(false);
    setIsJobsMode(false);
    setIsEventsMode(false);
    setSelectedEventSlug(null);
    setIsNotFound(false);
    setIsAllMode(false);
    setIsBestOfMode(false);
    setIsNewsMode(false);
    setIsNewsSubmitMode(false);
    setNewsId(null);
    setIsFaqMode(false);
    setIsGroundingMode(false);
    setIsHeimatCardMode(false);
    setIsSundayOpenMode(false);
    setIsSkiReportMode(false);
    setIsWebcamsMode(false);
    setIsWasteCalendarMode(false);
    setIsChargingStationsMode(false);
    setIsShoppingThemeMode(false);
    setIsSkiThemeMode(false);
    setIsKidsOnSkiMode(false);
    setIsHandwerkerLandingMode(false);
    setIsPartyLocationsMode(false);
    setIsOpeningsThemeMode(false);
    setIsChristmasThemeMode(false);
    setIsSilvesterThemeMode(false);
    setIsAuftraegeMode(false);
  };

  const handleCategoryChange = (catName: string) => {
    resetToDirectory();
    if (catName === 'Alle') {
      const url = activeLocation !== 'Alle'
        ? buildLocalizedUrl({ view: 'all', location: activeLocation }, lang)
        : getPath('/alle-unternehmen');
      window.history.pushState(null, '', url);
      setActiveCategory('Alle');
      setIsAllMode(true);
    } else {
      const parentCat = categories.find(c => c.subcategories.includes(catName));
      const url = parentCat 
        ? getPath(`/${encodeURIComponent(parentCat.name)}/${encodeURIComponent(catName)}`)
        : getPath(`/${encodeURIComponent(catName)}`);
      window.history.pushState(null, '', activeLocation !== 'Alle' ? `${url}?ort=${encodeURIComponent(activeLocation)}` : url);
      setActiveCategory(catName);
      setIsAllMode(false);
    }
  };
  
  useEffect(() => {
    if (activeThemeKey === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [activeThemeKey]);

  useEffect(() => {
    // Redirect old query parameters to clean paths
    if (typeof window !== 'undefined') {
      const search = window.location.search;
      if (search && (search.includes('success=true'))) {
        alert('Zahlung erfolgreich! Ihr Eintrag wird in Kürze geprüft und freigeschaltet.');
        // Clean URL
        window.history.replaceState(null, '', window.location.pathname);
      } else if (search && search.includes('canceled=true')) {
        alert('Zahlungsvorgang abgebrochen.');
        window.history.replaceState(null, '', window.location.pathname);
      }
      else if (search && (search.includes('kategorie=') || search.includes('eintrag='))) {
        const queryParams = new URLSearchParams(search);
        const kat = queryParams.get('kategorie');
        const sub = queryParams.get('unterkategorie');
        const eintrag = queryParams.get('eintrag');
        
        let newUrl = '/';
        if (kat) {
           newUrl = `/${encodeURIComponent(kat)}`;
           if (sub) {
             newUrl += `/${encodeURIComponent(sub)}`;
           }
           if (eintrag) {
             newUrl += `/${encodeURIComponent(eintrag.replace(/\s+/g, '-').toLowerCase())}`;
           }
        }
        window.history.replaceState(null, '', newUrl);
      }
    }

    const legacyRedirect = getLegacyCategoryRedirect(window.location.pathname, categories);
    if (legacyRedirect) {
      window.history.replaceState(null, '', legacyRedirect);
    }

    const handlePopState = () => {
      const path = window.location.pathname;
      let pathParts = path.split('/').filter(Boolean);
      if (pathParts[0] === 'nl') {
        pathParts.shift();
      }
      
      resetToDirectory();
      
      if (pathParts[0]) {
        const p1 = decodeURIComponent(pathParts[0]).toLowerCase();
        if (p1 === 'news' || p1 === 'nieuws') {
          setIsNewsMode(true);
          if (pathParts[1] && (decodeURIComponent(pathParts[1]).toLowerCase() === 'einreichen' || decodeURIComponent(pathParts[1]).toLowerCase() === 'indienen')) {
            setIsNewsSubmitMode(true);
          } else if (pathParts[1]) {
            setNewsId(decodeURIComponent(pathParts[1]));
          }
        } else if (p1 === 'die-besten' || p1 === 'de-beste' || p1 === 'best-of') {
          setIsBestOfMode(true);
          if (pathParts[1]) {
            const cat = findCategoryFromSlug(decodeURIComponent(pathParts[1])) || decodeURIComponent(pathParts[1]);
            setBestOfCategory(cat);
            if (pathParts[2]) {
              const sub = findSubcategoryFromSlug(decodeURIComponent(pathParts[2])) || decodeURIComponent(pathParts[2]);
              setBestOfSubcategory(sub);
            }
          }
        } else if (p1 === 'alle-unternehmen' || p1 === 'alle-bedrijven') {
          setIsAllMode(true);
          if (pathParts[1]) {
            const district = findDistrictFromSlug(decodeURIComponent(pathParts[1]));
            setActiveLocation(district || 'Alle');
          } else {
            const searchParams = new URLSearchParams(window.location.search);
            const ortParam = searchParams.get('ort');
            setActiveLocation(ortParam || 'Alle');
          }
        } else if (p1 === 'stellenangebote' || p1 === 'jobs' || p1 === 'vacatures') {
          setIsJobsMode(true);
          if (pathParts[1]) {
            setJobsCategory(decodeURIComponent(pathParts[1]));
          }
        } else if (p1 === 'preise' || p1 === 'pricing' || p1 === 'prijzen') {
          setIsPricingMode(true);
        } else if (p1 === 'aktuelle-spritpreise' || p1 === 'spritpreise' || p1 === 'actuele-brandstofprijzen' || p1 === 'brandstofprijzen') {
          setIsFuelPricesMode(true);
        } else if (p1 === 'notdienste' || p1 === 'notdienst' || p1 === 'nooddiensten' || p1 === 'nooddienst' || p1 === 'apotheken-notdienst') {
          setIsEmergencyMode(true);
        } else if (p1 === 'faq' || p1 === 'faqs' || p1 === 'veelgestelde-vragen' || p1 === 'winterberg-faq') {
          setIsFaqMode(true);
        } else if (p1 === 'impressum' || p1 === 'colofon') {
          setIsImpressumMode(true);
        } else if (p1 === 'datenschutz' || p1 === 'privacy') {
          setIsDatenschutzMode(true);
        } else if (p1 === 'agb' || p1 === 'algemene-voorwaarden') {
          setIsAGBMode(true);
        } else if (p1 === 'grounding' || p1 === 'groundingpage' || p1 === 'grounding-page') {
          setIsGroundingMode(true);
        } else if (p1 === 'heimatkarte' || p1 === 'heimatcard' || p1 === 'buergerkarte') {
          setIsHeimatCardMode(true);
        } else if (p1 === 'eintragen' || p1 === 'unternehmen-eintragen' || p1 === 'bedrijf-aanmelden') {
          setIsSubmitMode(true);
        } else if (p1 === 'sonntags-geoeffnet' || p1 === 'zondag-geopend') {
          setIsSundayOpenMode(true);
        } else if (p1 === 'pistenbericht' || p1 === 'skigebied-piste' || p1 === 'piste') {
          setIsSkiReportMode(true);
        } else if (p1 === 'webcams' || p1 === 'webcam') {
          setIsWebcamsMode(true);
        } else if (p1 === 'abfallkalender' || p1 === 'afvalkalender') {
          setIsWasteCalendarMode(true);
        } else if (p1 === 'e-ladestationen' || p1 === 'laadpalen' || p1 === 'ladestationen') {
          setIsChargingStationsMode(true);
        } else if (
          p1 === 'shoppen-in-winterberg' || 
          p1 === 'winkelen-in-winterberg' || 
          (p1 === 'themen' && pathParts[1] && pathParts[1].toLowerCase() === 'shoppen-in-winterberg') ||
          (p1 === 'themas' && pathParts[1] && pathParts[1].toLowerCase() === 'winkelen-in-winterberg')
        ) {
          setIsShoppingThemeMode(true);
        } else if (
          (p1 === 'themen' && pathParts[1] && pathParts[1].toLowerCase() === 'skifahren-in-winterberg' && pathParts[2] && pathParts[2].toLowerCase() === 'kids-on-ski') ||
          (p1 === 'themas' && pathParts[1] && pathParts[1].toLowerCase() === 'skien-in-winterberg' && pathParts[2] && pathParts[2].toLowerCase() === 'kids-on-ski') ||
          p1 === 'kids-on-ski'
        ) {
          setIsKidsOnSkiMode(true);
        } else if (
          p1 === 'skifahren-in-winterberg' || 
          p1 === 'skien-in-winterberg' || 
          p1 === 'skifahren' || 
          p1 === 'skien' || 
          (p1 === 'themen' && pathParts[1] && pathParts[1].toLowerCase() === 'skifahren-in-winterberg') ||
          (p1 === 'themas' && pathParts[1] && pathParts[1].toLowerCase() === 'skien-in-winterberg')
        ) {
          setIsSkiThemeMode(true);
        } else if (
          p1 === 'handwerker-finden-in-winterberg' || 
          p1 === 'vakmensen-vinden-in-winterberg' || 
          p1 === 'handwerker-winterberg' || 
          (p1 === 'themen' && pathParts[1] && pathParts[1].toLowerCase() === 'handwerker-finden-in-winterberg') ||
          (p1 === 'themas' && pathParts[1] && pathParts[1].toLowerCase() === 'vakmensen-vinden-in-winterberg')
        ) {
          setIsHandwerkerLandingMode(true);
        } else if (
          p1 === 'eventlocations-in-winterberg' ||
          p1 === 'evenementenlocaties-in-winterberg' ||
          p1 === 'eventlocations' ||
          p1 === 'evenementenlocaties' ||
          p1 === 'partylocations-in-winterberg' || 
          p1 === 'feestlocaties-in-winterberg' || 
          p1 === 'partylocations' || 
          p1 === 'feestlocaties' || 
          (p1 === 'themen' && pathParts[1] && (
            pathParts[1].toLowerCase() === 'eventlocations-in-winterberg' ||
            pathParts[1].toLowerCase() === 'eventlocations' ||
            pathParts[1].toLowerCase() === 'partylocations-in-winterberg' || 
            pathParts[1].toLowerCase() === 'partylocations'
          )) ||
          (p1 === 'themas' && pathParts[1] && (
            pathParts[1].toLowerCase() === 'evenementenlocaties-in-winterberg' ||
            pathParts[1].toLowerCase() === 'evenementenlocaties' ||
            pathParts[1].toLowerCase() === 'feestlocaties-in-winterberg' || 
            pathParts[1].toLowerCase() === 'feestlocaties'
          ))
        ) {
          setIsPartyLocationsMode(true);
        } else if (
          p1 === 'neueroeffnungen-in-winterberg' || 
          p1 === 'nieuwe-openingen-in-winterberg' || 
          p1 === 'neueroeffnungen' || 
          p1 === 'nieuwe-openingen' || 
          (p1 === 'themen' && pathParts[1] && (pathParts[1].toLowerCase() === 'neueroeffnungen-in-winterberg' || pathParts[1].toLowerCase() === 'neueroeffnungen')) ||
          (p1 === 'themas' && pathParts[1] && (pathParts[1].toLowerCase() === 'nieuwe-openingen-in-winterberg' || pathParts[1].toLowerCase() === 'nieuwe-openingen'))
        ) {
          setIsOpeningsThemeMode(true);
        } else if (
          p1 === 'weihnachtsfeier-in-winterberg-2026' || 
          p1 === 'kerstborrel-winterberg-2026' || 
          p1 === 'weihnachtsfeier-winterberg' || 
          p1 === 'weihnachtsfeier-in-winterberg' || 
          p1 === 'weihnachtsfeier-buchen' || 
          p1 === 'weihnachtsfeier' || 
          p1 === 'kerstborrel' || 
          (p1 === 'themen' && pathParts[1] && (pathParts[1].toLowerCase().includes('weihnachtsfeier') || pathParts[1].toLowerCase().includes('kerstborrel'))) ||
          (p1 === 'themas' && pathParts[1] && (pathParts[1].toLowerCase().includes('weihnachtsfeier') || pathParts[1].toLowerCase().includes('kerstborrel')))
        ) {
          setIsChristmasThemeMode(true);
        } else if (
          p1 === 'silvester-feiern-in-winterberg-2026' || 
          p1 === 'silvester-feiern-in-winterberg' || 
          p1 === 'silvester-in-winterberg-2026' || 
          p1 === 'silvester-in-winterberg' || 
          p1 === 'silvester-winterberg-2026' || 
          p1 === 'silvester-winterberg' || 
          p1 === 'silvester-party-winterberg' || 
          p1 === 'silvester' || 
          p1 === 'oud-en-nieuw-vieren-winterberg-2026' || 
          p1 === 'oud-en-nieuw-winterberg-2026' || 
          p1 === 'oud-en-nieuw-winterberg' || 
          p1 === 'oud-en-nieuw' || 
          (p1 === 'themen' && pathParts[1] && (
            pathParts[1].toLowerCase().includes('silvester') || 
            pathParts[1].toLowerCase().includes('oud-en-nieuw')
          )) ||
          (p1 === 'themas' && pathParts[1] && (
            pathParts[1].toLowerCase().includes('silvester') || 
            pathParts[1].toLowerCase().includes('oud-en-nieuw')
          ))
        ) {
          setIsSilvesterThemeMode(true);
        } else if (p1 === 'veranstaltungen' || p1 === 'events' || p1 === 'evenementen') {
          if (pathParts[1]) {
            setSelectedEventSlug(decodeURIComponent(pathParts[1]));
            setIsEventsMode(false);
          } else {
            setSelectedEventSlug(null);
            setIsEventsMode(true);
          }
        } else if (p1 === 'auftragsboerse' || p1 === 'auftraege' || p1 === 'opdrachten' || p1 === 'ausschreibungen') {
          setIsAuftraegeMode(true);
        } else {
           window.location.reload();
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [businesses, setBusinesses] = useState<Business[]>(() => {
    const cached = getCachedItem<Business[]>(CACHE_KEYS.BUSINESSES, CACHE_TTLS.BUSINESSES, true);
    const merged = initialBusinesses.map(b => sanitizeBusinessPremiumFields(b));
    if (cached && cached.length > 0) {
      cached.forEach(fb => {
        const idx = merged.findIndex(b => b.id === fb.id);
        if (idx >= 0) {
          const existing = merged[idx];
          merged[idx] = sanitizeBusinessPremiumFields({ 
            ...existing, 
            ...fb,
            isPremium: fb.isPremium !== undefined ? fb.isPremium : existing.isPremium,
            ownerEmail: fb.ownerEmail || existing.ownerEmail,
            ownerId: fb.ownerId || existing.ownerId,
            isVerified: fb.isVerified ?? existing.isVerified,
            logoUrl: fb.logoUrl !== undefined ? fb.logoUrl : existing.logoUrl,
            gallery: Array.isArray(fb.gallery) ? fb.gallery : existing.gallery,
            services: Array.isArray(fb.services) ? fb.services : existing.services,
            products: Array.isArray(fb.products) ? fb.products : existing.products,
            events: (() => {
              const initEvs = existing.events || [];
              const fbEvs = (Array.isArray(fb.events) && fb.events.length > 0) ? fb.events : [];
              if (initEvs.length === 0) return fbEvs;
              if (fbEvs.length === 0) return initEvs;
              const evMap = new Map();
              initEvs.forEach((e: any) => evMap.set(e.id, e));
              fbEvs.forEach((e: any) => evMap.set(e.id, e));
              return Array.from(evMap.values());
            })(),
          });
        } else {
          merged.push(sanitizeBusinessPremiumFields(fb));
        }
      });
    }

    try {
      const claimsRaw = typeof window !== 'undefined' ? localStorage.getItem('wb_claims_cache') : null;
      if (claimsRaw) {
        const claimsList = JSON.parse(claimsRaw);
        if (Array.isArray(claimsList)) {
          claimsList.forEach((c: any) => {
            if (c && c.status === 'approved' && c.businessId && c.applicantEmail) {
              const idx = merged.findIndex(b => b.id === c.businessId);
              if (idx >= 0) {
                merged[idx] = {
                  ...merged[idx],
                  ownerEmail: merged[idx].ownerEmail || c.applicantEmail.trim().toLowerCase(),
                  ownerId: merged[idx].ownerId || c.userId || undefined,
                  isVerified: true,
                  ...(c.type === 'premium' ? { isPremium: true } : {})
                };
              }
            }
          });
        }
      }
    } catch (e) {}

    const seen = new Set<string>();
    return merged.filter(b => {
      if (seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    });
  });

  const handleReviewSubmit = async (businessId: string, review: Review) => {
    const business = businesses.find(b => b.id === businessId);
    if (!business) return;
    const updatedReviews = [...(business.reviews || []), review];
    
    // 1. Optimistic UI update
    setBusinesses(prev => prev.map(b => {
      if (b.id === businessId) {
        return { ...b, reviews: updatedReviews };
      }
      return b;
    }));

    if (selectedBusiness && selectedBusiness.id === businessId) {
      setSelectedBusiness(prev => prev ? { ...prev, reviews: updatedReviews } : null);
    }
    
    // 2. Call serverless API (handles both existing & static businesses, bumps version, sends email)
    let apiSuccess = false;
    try {
      const res = await fetch('/api/submit-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          review,
          businessData: business,
          lang
        })
      });
      if (res.ok) {
        apiSuccess = true;
        const data = await res.json();
        if (data?.version) {
          setLocalVersion(CACHE_KEYS.BUSINESSES_VERSION, data.version);
        }
      } else {
        console.warn('/api/submit-review returned non-200, falling back to direct Firestore write');
      }
    } catch (apiErr) {
      console.warn('Network error calling /api/submit-review, falling back to direct Firestore write:', apiErr);
    }

    // 3. Fallback: If API was unreachable or failed, try direct Firestore client write and notifyBusinessNewReview
    if (!apiSuccess) {
      try {
        await updateDoc(doc(db, 'businesses', businessId), { reviews: updatedReviews });
        bumpRemoteBusinessesVersion(db);
      } catch (err) {
        console.error("Review save error", err);
        // Fallback if doc doesn't exist yet
        try {
          const bToUpdate = { ...business, reviews: updatedReviews };
          await setDoc(doc(db, 'businesses', businessId), bToUpdate, { merge: true });
          bumpRemoteBusinessesVersion(db);
        } catch (e2) {
          console.error("Fallback review save error", e2);
        }
      }

      // Trigger automated email notification to business owner / recipient
      try {
        notifyBusinessNewReview(businessId, review, lang);
      } catch (notifErr) {
        console.warn("Could not dispatch review notification email:", notifErr);
      }
    }

    // 4. Update local cache so that current client also preserves the new review across refreshes
    try {
      const cached = getCachedItem<Business[]>(CACHE_KEYS.BUSINESSES, CACHE_TTLS.BUSINESSES, true) || [];
      const updatedCache = cached.map(b => b.id === businessId ? { ...b, reviews: updatedReviews } : b);
      if (!cached.find(b => b.id === businessId)) {
        updatedCache.push({ ...business, reviews: updatedReviews });
      }
      setCachedItem(CACHE_KEYS.BUSINESSES, updatedCache);
    } catch (cacheErr) {
      console.warn("Could not update businesses cache after review submit:", cacheErr);
    }
  };


  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isImpressumMode, setIsImpressumMode] = useState(initialImpressumMode);
  const [isAGBMode, setIsAGBMode] = useState(initialAGBMode);
  const [isDatenschutzMode, setIsDatenschutzMode] = useState(initialDatenschutzMode);
  const [isSubmitMode, setIsSubmitMode] = useState(initialSubmitMode);
  const [isPricingMode, setIsPricingMode] = useState(initialPricingMode);
  const [isFuelPricesMode, setIsFuelPricesMode] = useState(initialFuelPricesMode);
  const [isEmergencyMode, setIsEmergencyMode] = useState(initialEmergencyMode);
  const [isJobsMode, setIsJobsMode] = useState(initialJobsMode);
  const [jobsCategory, setJobsCategory] = useState<string | null>(initialJobsCategory);
  const [isFaqMode, setIsFaqMode] = useState(initialFaqMode);
  const [isHeimatCardMode, setIsHeimatCardMode] = useState(initialHeimatCardMode);
  const [isSundayOpenMode, setIsSundayOpenMode] = useState(initialSundayOpenMode);
  const [isSkiReportMode, setIsSkiReportMode] = useState(initialSkiReportMode);
  const [isWebcamsMode, setIsWebcamsMode] = useState(initialWebcamsMode);
  const [isWasteCalendarMode, setIsWasteCalendarMode] = useState(initialWasteCalendarMode);
  const [isChargingStationsMode, setIsChargingStationsMode] = useState(initialChargingStationsMode);
  const [isShoppingThemeMode, setIsShoppingThemeMode] = useState(initialShoppingThemeMode);
  const [isSkiThemeMode, setIsSkiThemeMode] = useState(initialSkiThemeMode);
  const [isKidsOnSkiMode, setIsKidsOnSkiMode] = useState(initialKidsOnSkiMode);
  const [isHandwerkerLandingMode, setIsHandwerkerLandingMode] = useState(initialHandwerkerLandingMode);
  const [isPartyLocationsMode, setIsPartyLocationsMode] = useState(initialPartyLocationsMode);
  const [isOpeningsThemeMode, setIsOpeningsThemeMode] = useState(initialOpeningsThemeMode);
  const [isChristmasThemeMode, setIsChristmasThemeMode] = useState(initialChristmasThemeMode);
  const [isSilvesterThemeMode, setIsSilvesterThemeMode] = useState(initialSilvesterThemeMode);
  const [isAuftraegeMode, setIsAuftraegeMode] = useState(initialAuftraegeMode);
  const [onlySundayOpenFilter, setOnlySundayOpenFilter] = useState(false);
  const [isEmbedMode] = useState(initialEmbedMode);
  const [embedBusinessId] = useState(initialEmbedBusinessId);
  const [embedLayout] = useState<WidgetLayout>(initialEmbedLayout);
  const [embedTheme] = useState<WidgetTheme>(initialEmbedTheme);
  const [embedWhitelabel] = useState<boolean>(initialEmbedWhitelabel);
  const [isLoading, setIsLoading] = useState(false);
  const [ads, setAds] = useState<AdBanner[]>([]);
  const [isAdInquiryOpen, setIsAdInquiryOpen] = useState(false);
  const [inquiryCategory, setInquiryCategory] = useState<string>('Alle');
  const [reviewsEnabled, setReviewsEnabled] = useState(localStorage.getItem('premium_reviews_enabled') === 'true');
  const [token, setToken] = useState<string | null>(localStorage.getItem('admin_token'));
  const [designSettings, setDesignSettings] = useState<DesignSettings>({
    headlineFont: 'Manrope',
    bodyFont: 'Public Sans',
    headlineWeight: 'bold',
    headlineLetterSpacing: 'normal',
    presetId: 'modern-clean',
    homeHero: DEFAULT_HOME_HERO_CONFIG
  });
  const [seoSettings, setSeoSettings] = useState<SeoSettings>({
    title: 'Das Winterberg Verzeichnis',
    description: 'Das umfassende Verzeichnis für alle Unternehmen, Dienstleister, Handwerker und Freizeiteinrichtungen in Winterberg und den umliegenden Ortsteilen.',
    baseUrl: 'https://www.winterberg-verzeichnis.de',
    googleSiteVerification: 'eD2M5X0XpFemq843s7x3232ic58ogimCDB6zWKPN_u8',
    googleAnalyticsId: 'G-86EMTRTX80'
  });
  const [pricingSettings, setPricingSettings] = useState<PricingSettings>(() => {
    return getCachedItem<PricingSettings>(CACHE_KEYS.PRICING, CACHE_TTLS.PRICING, true) || DEFAULT_PRICING_SETTINGS;
  });

  const theme = themes[activeThemeKey];

  // Load remote pricing settings from Firestore with caching
  useEffect(() => {
    const loadRemotePricing = async () => {
      // If fresh cached pricing is already in memory, skip reading Firestore
      const cached = getCachedItem<PricingSettings>(CACHE_KEYS.PRICING, CACHE_TTLS.PRICING);
      if (cached) {
        setPricingSettings({ ...DEFAULT_PRICING_SETTINGS, ...cached });
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'settings', 'pricing'));
        if (snap.exists()) {
          const data = snap.data() as PricingSettings;
          const merged = { ...DEFAULT_PRICING_SETTINGS, ...data };
          setPricingSettings(merged);
          setCachedItem(CACHE_KEYS.PRICING, merged);
        }
      } catch (e) {
        console.warn("Using default/cached pricing settings (Firestore offline or quota)", e);
      }
    };
    loadRemotePricing();
  }, []);

  // Load and apply global typography & design settings
  useEffect(() => {
    const applyDesign = (settings: DesignSettings) => {
      if (settings?.cardLayout) {
        setGlobalCardLayout(settings.cardLayout);
      }
      if (!settings?.headlineFont) return;
      loadGoogleFont(settings.headlineFont);
      if (settings.bodyFont) {
        loadGoogleFont(settings.bodyFont);
        document.documentElement.style.setProperty('--font-sans', `"${settings.bodyFont}", ui-sans-serif, system-ui, sans-serif`);
      }
      document.documentElement.style.setProperty('--font-display', `"${settings.headlineFont}", ui-sans-serif, system-ui, sans-serif`);
    };

    const savedDesign = localStorage.getItem('siteDesignSettings');
    if (savedDesign) {
      try {
        const parsed = JSON.parse(savedDesign);
        setDesignSettings(parsed);
        applyDesign(parsed);
      } catch (e) {}
    } else {
      applyDesign({
        headlineFont: 'Manrope',
        bodyFont: 'Public Sans',
        headlineWeight: 'bold',
        headlineLetterSpacing: 'normal',
        presetId: 'modern-clean'
      });
    }

    const loadRemoteDesign = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', 'design'));
        if (snap.exists()) {
          const data = snap.data() as DesignSettings;
          setDesignSettings(data);
          localStorage.setItem('siteDesignSettings', JSON.stringify(data));
          applyDesign(data);
        }
      } catch(e) {
        console.error("Failed to load design settings from Firestore", e);
      }
    };
    loadRemoteDesign();
  }, []);

  useEffect(() => {
    const savedSeo = localStorage.getItem('seoSettings');
    if (savedSeo) {
      try {
        const parsed = JSON.parse(savedSeo);
        // Reset old incorrect titles that include personal/agency names
        if (parsed.title && (parsed.title.toLowerCase().includes('simon') || parsed.title.toLowerCase().includes('sichtbar'))) {
          parsed.title = 'Das Winterberg Verzeichnis';
        }
        if (parsed.baseUrl === 'https://winterberg.sichtbar-online.com') {
          parsed.baseUrl = 'https://www.winterberg-verzeichnis.de';
        }
        localStorage.setItem('seoSettings', JSON.stringify(parsed));
        setSeoSettings(parsed);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    const isNl = lang === 'nl';
    const baseTitle = isNl ? 'De Winterberg Bedrijvengids' : (seoSettings.title || 'Das Winterberg Verzeichnis');
    let currentTitle = baseTitle;
    let currentDesc = isNl 
      ? 'De grote gids voor alle bedrijven, vakmensen, horeca en dienstverleners in Winterberg en omgeving.'
      : seoSettings.description;

    const matchedBusiness = businesses.find(b => b.name.toLowerCase() === searchQuery.toLowerCase()) || selectedBusiness;
    
    if (isNewsMode) {
      if (newsId) {
        const foundArticle = initialNews.find(n => n.slug === newsId || n.id === newsId);
        if (foundArticle) {
          const artTitle = isNl ? (foundArticle.title_nl || foundArticle.title) : foundArticle.title;
          currentTitle = `${artTitle} | ${baseTitle}`;
          const rawDesc = isNl ? (foundArticle.content_nl || foundArticle.content) : foundArticle.content;
          const cleanDesc = rawDesc.replace(/[#*`_\[\]()]/g, '').replace(/\s+/g, ' ').trim();
          currentDesc = cleanDesc.length > 160 ? cleanDesc.substring(0, 157) + '...' : cleanDesc;
        } else {
          currentTitle = isNl ? `Nieuws uit Winterberg | ${baseTitle}` : `Aktuelles aus Winterberg | ${baseTitle}`;
          currentDesc = isNl ? `Actueel nieuws en economische updates uit Winterberg en de dorpen.` : `Aktuelle Nachrichten, Wirtschafts-Updates und Neuigkeiten aus Winterberg.`;
        }
      } else {
        currentTitle = isNl ? `Nieuws & Berichten uit Winterberg | ${baseTitle}` : `Aktuelles aus Winterberg - News & Meldungen | ${baseTitle}`;
        currentDesc = isNl ? `Het laatste nieuws, aanbiedingen en mededelingen uit Winterberg en alle 14 dorpen.` : `Die neuesten Nachrichten, Angebote und Ankündigungen aus Winterberg und den Ortsteilen.`;
      }
    } else if (isJobsMode) {
      if (jobsCategory) {
        currentTitle = isNl ? `Vacatures ${jobsCategory} in Winterberg | ${baseTitle}` : `Offene Stellen ${jobsCategory} in Winterberg | ${baseTitle}`;
        currentDesc = isNl ? `Bekijk actuele vacatures voor ${jobsCategory} in Winterberg en omgeving. Solliciteer direct!` : `Finden Sie aktuelle Jobangebote und offene Stellen für ${jobsCategory} in Winterberg und Umgebung. Jetzt bewerben!`;
      } else {
        currentTitle = isNl ? `Vacatures in Winterberg - Alle banen | ${baseTitle}` : `Offene Stellen in Winterberg - Alle Jobangebote | ${baseTitle}`;
        currentDesc = isNl ? `Overzicht van alle openstaande vacatures en banen bij bedrijven in Winterberg en omliggende dorpen.` : `Übersicht aller offenen Stellen und Jobs bei Unternehmen in Winterberg und den Ortsteilen. Starten Sie Ihre Karriere im Sauerland.`;
      }
    } else if (isFaqMode) {
      currentTitle = isNl ? `Veelgestelde Vragen (FAQ) | ${baseTitle}` : `Häufige Fragen (FAQ) | ${baseTitle}`;
      currentDesc = isNl ? `Antwoorden op veelgestelde vragen over bedrijven, openingstijden en inschrijvingen in Winterberg.` : `Antworten auf häufig gestellte Fragen zu Unternehmen, Öffnungszeiten und Einträgen in Winterberg.`;
    } else if (isPricingMode) {
      currentTitle = isNl ? `Pakketten & Prijzen voor bedrijven | ${baseTitle}` : `Pakete & Preise für Unternehmen | ${baseTitle}`;
      currentDesc = isNl ? `Kies het passende pakket voor uw bedrijf in het Winterberg-overzicht.` : `Wählen Sie das passende Paket für Ihr Unternehmen im Winterberg-Verzeichnis.`;
    } else if (isFuelPricesMode) {
      currentTitle = isNl
        ? `Actuele brandstofprijzen Winterberg | Live tankstations & calculator | ${baseTitle}`
        : `Aktuelle Spritpreise Winterberg | Live-Tankstellenvergleich & Rechner | ${baseTitle}`;
      currentDesc = isNl
        ? `Actuele brandstofprijzen voor Diesel, Super E10 en Super E5 in Winterberg. Vergelijk tankstations en bereken direct je totale tankkosten.`
        : `Aktuelle Spritpreise für Diesel, Super E10 und Super E5 in Winterberg und Umgebung. Günstigste Tankstelle finden und Tankkosten berechnen.`;
    } else if (isEmergencyMode) {
      currentTitle = isNl
        ? `Nooddiensten & Apotheken in Winterberg | Alarmnummers (112, 116 117) | ${baseTitle}`
        : `Notdienste & Notfallnummern in Winterberg | Apotheken-Notdienst (112, 116 117) | ${baseTitle}`;
      currentDesc = isNl
        ? `Overzicht van alle spoednummers, actuele apotheek-spoeddienst (aponet.de / ABDA), huisartsenpost bij het St. Franziskus-Hospital en eerste hulp in Winterberg.`
        : `Wichtige Notrufnummern (112, 110, 116 117), tagesaktueller Apotheken-Notdienst (aponet.de / ABDA), Notfallpraxis und Krankenhäuser in Winterberg.`;
    } else if (isSubmitMode) {
      currentTitle = isNl ? `Bedrijf aanmelden | ${baseTitle}` : `Unternehmen eintragen | ${baseTitle}`;
      currentDesc = isNl ? `Meld uw bedrijf gratis aan in de officiële Winterberg gids.` : `Tragen Sie Ihr Unternehmen kostenlos im offiziellen Winterberg-Verzeichnis ein.`;
    } else if (matchedBusiness) {
      const city = extractLocation(matchedBusiness);
      currentTitle = `${matchedBusiness.name} in ${city} | ${baseTitle}`;
      const shortDesc = matchedBusiness.description ? matchedBusiness.description.substring(0, 100).trim() + '...' : '';
      currentDesc = isNl 
        ? `Alle informatie over ${matchedBusiness.name} in ${city}. ✓ Contactgegevens ✓ Openingstijden ✓ Adres. ${shortDesc}`
        : `Alle Infos zu ${matchedBusiness.name} in ${city}. ✓ Kontaktdaten ✓ Öffnungszeiten ✓ Adresse. ${shortDesc}`;
    } else if (isHandwerkerLandingMode) {
      currentTitle = isNl
        ? `Vakmensen vinden in Winterberg | Handwerkers & Bouw | ${baseTitle}`
        : `Handwerker finden in Winterberg – Kostenlos Auftrag ausschreiben | ${baseTitle}`;
      currentDesc = isNl
        ? `Vind betrouwbare vakmensen en handwerkers in Winterberg en alle 14 dorpen. Plaats nu gratis uw opdracht!`
        : `Finden Sie zuverlässige Handwerker in Winterberg und den 14 Ortsteilen. Schreiben Sie Ihr Vorhaben in 2 Minuten kostenlos aus!`;
    } else if (isAuftraegeMode) {
      currentTitle = isNl
        ? `Winterbergse Opdrachtenbank | Ambachtslieden & Vaklui | ${baseTitle}`
        : `Winterberger Auftragsbörse – Handwerksaufträge & Ausschreibungen | ${baseTitle}`;
      currentDesc = isNl
        ? `Plaats uw opdracht gratis en ontvang direct reacties van lokale vakmensen in Winterberg.`
        : `Schreiben Sie Ihren Handwerksauftrag kostenlos aus und erhalten Sie Angebote von verifizierten Fachbetrieben aus Winterberg und den 14 Ortsteilen.`;
    } else if (isAllMode && activeLocation && activeLocation !== 'Alle') {
      currentTitle = isNl
        ? `Bedrijven in ${activeLocation} | ${baseTitle}`
        : `Unternehmen & Betriebe in ${activeLocation} | ${baseTitle}`;
      currentDesc = isNl
        ? `Compleet overzicht van alle geregistreerde bedrijven, winkels en dienstverleners in het Winterbergse stadsdeel ${activeLocation}. Contactgegevens, openingstijden en adressen.`
        : `Vollständige Übersicht aller Unternehmen, Handwerksbetriebe und Dienstleister im Winterberger Ortsteil ${activeLocation}. Adressen, Öffnungszeiten und Kontaktdaten.`;
    } else if (isAllMode) {
      currentTitle = isNl
        ? `Alle bedrijven in Winterberg | ${baseTitle}`
        : `Alle Unternehmen in Winterberg | ${baseTitle}`;
      currentDesc = isNl
        ? `Volledig overzicht van alle geregistreerde bedrijven, horeca en ambachtslieden in Winterberg en de 14 omliggende dorpen.`
        : `Vollständige Übersicht aller 150+ registrierten Unternehmen, Dienstleister und Handwerksbetriebe in Winterberg und allen 14 Ortsteilen.`;
    } else if (activeCategory !== 'Alle') {
      const catLabel = t(activeCategory) || activeCategory;
      currentTitle = isNl 
        ? `${catLabel} in Winterberg - Alle bedrijven in één oogopslag | ${baseTitle}`
        : `${activeCategory} in Winterberg - Alle Unternehmen im Überblick | ${baseTitle}`;
      currentDesc = isNl
        ? `Vind snel en eenvoudig bedrijven in de categorie ${catLabel} in Winterberg en de dorpen. Overzicht van adressen, contactgegevens en openingstijden.`
        : `Finden Sie schnell und einfach Unternehmen aus dem Bereich ${activeCategory} in Winterberg und den Ortsteilen. Übersicht aller Adressen, Kontaktinfos und Öffnungszeiten.`;
    }

    document.title = currentTitle;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', currentDesc);
    } else {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      metaDesc.setAttribute('content', currentDesc);
      document.head.appendChild(metaDesc);
    }

    if (seoSettings.googleSiteVerification) {
      let metaVerif = document.querySelector('meta[name="google-site-verification"]');
      if (metaVerif) {
        metaVerif.setAttribute('content', seoSettings.googleSiteVerification);
      } else {
        metaVerif = document.createElement('meta');
        metaVerif.setAttribute('name', 'google-site-verification');
        metaVerif.setAttribute('content', seoSettings.googleSiteVerification);
        document.head.appendChild(metaVerif);
      }
    }

    // Dynamic HREFLANG SEO Tags & Canonical URL
    document.documentElement.lang = lang;
    const state = getCurrentRouteState();
    const domain = typeof window !== 'undefined' ? window.location.origin : 'https://www.winterberg-verzeichnis.de';
    const altUrls = getAlternateUrls(state, domain);

    const head = document.head;
    const existingHreflangs = head.querySelectorAll('link[rel="alternate"]');
    existingHreflangs.forEach(el => el.remove());

    const addAlt = (hLang: string, href: string) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hLang;
      link.href = href;
      head.appendChild(link);
    };

    addAlt('de', altUrls.de);
    addAlt('nl', altUrls.nl);
    addAlt('x-default', altUrls.xDefault);

    // Canonical link
    const currentCanonicalUrl = lang === 'nl' ? altUrls.nl : altUrls.de;
    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (linkCanonical) {
      linkCanonical.setAttribute('href', currentCanonicalUrl);
    } else {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      linkCanonical.setAttribute('href', currentCanonicalUrl);
      head.appendChild(linkCanonical);
    }

    // OpenGraph & Twitter tags synchronization
    let currentOgImage = isNl ? `${domain}/og-image-nl.jpg` : `${domain}/og-image.jpg`;
    let currentOgType = 'website';

    if (matchedBusiness) {
      currentOgType = 'business.business';
      const candidates = [
        matchedBusiness.headerImage,
        matchedBusiness.uploadedImage,
        matchedBusiness.logoUrl,
        ...(Array.isArray(matchedBusiness.gallery) ? matchedBusiness.gallery : [])
      ];
      for (const c of candidates) {
        if (typeof c === 'string') {
          const trimmed = c.trim();
          if (trimmed.startsWith('data:')) continue;
          if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/') || /\.(jpg|jpeg|png|webp|avif|svg)(\?.*)?$/i.test(trimmed)) {
            currentOgImage = trimmed.startsWith('http') ? trimmed : `${domain}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
            break;
          }
        }
      }
    } else if (isNewsMode && newsId) {
      currentOgType = 'article';
      const foundArticle = initialNews.find(n => n.slug === newsId || n.id === newsId || n.slug_nl === newsId);
      if (foundArticle?.imageUrl) {
        currentOgImage = foundArticle.imageUrl.startsWith('http') ? foundArticle.imageUrl : `${domain}${foundArticle.imageUrl.startsWith('/') ? '' : '/'}${foundArticle.imageUrl}`;
      }
    }

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('property', 'og:title', currentTitle);
    setMeta('property', 'og:description', currentDesc);
    setMeta('property', 'og:url', currentCanonicalUrl);
    setMeta('property', 'og:type', currentOgType);
    setMeta('property', 'og:image', currentOgImage);
    setMeta('property', 'og:image:secure_url', currentOgImage);
    setMeta('property', 'og:site_name', isNl ? 'Het Winterberg Overzicht' : 'Das Winterberg Verzeichnis');
    setMeta('property', 'og:locale', isNl ? 'nl_NL' : 'de_DE');
    setMeta('property', 'og:locale:alternate', isNl ? 'de_DE' : 'nl_NL');

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', currentTitle);
    setMeta('name', 'twitter:description', currentDesc);
    setMeta('name', 'twitter:image', currentOgImage);
  }, [lang, seoSettings, activeCategory, activeLocation, searchQuery, businesses, selectedBusiness, isJobsMode, jobsCategory, isNewsMode, newsId, isFaqMode, isPricingMode, isFuelPricesMode, isEmergencyMode, isSubmitMode, isImpressumMode, isDatenschutzMode, isAGBMode, isGroundingMode, isAllMode, isAuftraegeMode, isHandwerkerLandingMode]);

  const loadAds = async () => {
    // 1. Show cached ads immediately for fast render, then always revalidate from Firestore
    const cachedAds = getCachedItem<AdBanner[]>(CACHE_KEYS.ADS, CACHE_TTLS.ADS, true);
    if (cachedAds && cachedAds.length > 0) {
      setAds(cachedAds);
    }

    try {
      const querySnapshot = await getDocs(collection(db, 'ads'));
      const loadedAds: AdBanner[] = [];
      querySnapshot.forEach((doc: any) => {
        loadedAds.push({ id: doc.id, ...doc.data() } as AdBanner);
      });

      // Merge Firestore ads with initialAds (newest created first)
      const merged = [...initialAds];
      loadedAds.forEach(fb => {
        const idx = merged.findIndex(a => a.id === fb.id);
        if (idx >= 0) {
          merged[idx] = { ...merged[idx], ...fb };
        } else {
          merged.push(fb);
        }
      });

      merged.sort((a, b) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });

      setAds(merged);
      localStorage.setItem('local_ads', JSON.stringify(merged));
      setCachedItem(CACHE_KEYS.ADS, merged);
    } catch (err) {
      console.warn('Could not load ads from Firestore, using fallback or cache', err);
      const fallbackAds = getCachedItem<AdBanner[]>(CACHE_KEYS.ADS, CACHE_TTLS.ADS, true) || JSON.parse(localStorage.getItem('local_ads') || '[]');
      if (fallbackAds.length > 0) {
        setAds(fallbackAds);
      } else {
        setAds(initialAds);
      }
    }
  };

  const applyBusinessesMerge = (loadedBusinesses: Business[]) => {
    if (!loadedBusinesses || loadedBusinesses.length === 0) return;
    const merged = initialBusinesses.map(b => sanitizeBusinessPremiumFields(b));
    loadedBusinesses.forEach(fb => {
      const idx = merged.findIndex(b => b.id === fb.id);
      if (idx >= 0) {
        const existing = merged[idx];
        merged[idx] = sanitizeBusinessPremiumFields({ 
          ...existing, 
          ...fb,
          isPremium: fb.isPremium !== undefined ? fb.isPremium : existing.isPremium,
          ownerEmail: fb.ownerEmail || existing.ownerEmail,
          ownerId: fb.ownerId || existing.ownerId,
          isVerified: fb.isVerified ?? existing.isVerified,
          logoUrl: fb.logoUrl !== undefined ? fb.logoUrl : existing.logoUrl,
          gallery: Array.isArray(fb.gallery) ? fb.gallery : existing.gallery,
          services: Array.isArray(fb.services) ? fb.services : existing.services,
          products: Array.isArray(fb.products) ? fb.products : existing.products,
          events: (() => {
            const initEvs = existing.events || [];
            const fbEvs = (Array.isArray(fb.events) && fb.events.length > 0) ? fb.events : [];
            if (initEvs.length === 0) return fbEvs;
            if (fbEvs.length === 0) return initEvs;
            const evMap = new Map();
            initEvs.forEach((e: any) => evMap.set(e.id, e));
            fbEvs.forEach((e: any) => evMap.set(e.id, e));
            return Array.from(evMap.values());
          })(),
        });
      } else {
        merged.push(sanitizeBusinessPremiumFields(fb));
      }
    });

    try {
      const claimsRaw = typeof window !== 'undefined' ? localStorage.getItem('wb_claims_cache') : null;
      if (claimsRaw) {
        const claimsList = JSON.parse(claimsRaw);
        if (Array.isArray(claimsList)) {
          claimsList.forEach((c: any) => {
            if (c && c.status === 'approved' && c.businessId && c.applicantEmail) {
              const idx = merged.findIndex(b => b.id === c.businessId);
              if (idx >= 0) {
                merged[idx] = {
                  ...merged[idx],
                  ownerEmail: merged[idx].ownerEmail || c.applicantEmail.trim().toLowerCase(),
                  ownerId: merged[idx].ownerId || c.userId || undefined,
                  isVerified: true,
                  ...(c.type === 'premium' ? { isPremium: true } : {})
                };
              }
            }
          });
        }
      }
    } catch (e) {}

    // Strict deduplication by ID
    const uniqueMerged: Business[] = [];
    const seenIds = new Set<string>();
    for (const b of merged) {
      if (!seenIds.has(b.id)) {
        seenIds.add(b.id);
        uniqueMerged.push(b);
      }
    }

    setBusinesses(uniqueMerged);

    // Synchronize currently opened business with fresh data
    setSelectedBusiness(curr => {
      if (!curr) return null;
      const fresh = merged.find(b => b.id === curr.id);
      if (fresh && isBusinessDeactivated(fresh)) {
        const isNl = window.location.pathname.startsWith('/nl');
        window.location.replace(isNl ? '/nl/alle-bedrijven' : '/alle-unternehmen');
        return null;
      }
      return fresh || curr;
    });

    // If URL previously didn't match static data, re-evaluate against loaded businesses
    if (isNotFound) {
      const pathParts = window.location.pathname.split('/').filter(Boolean);
      const rawSlug = pathParts[pathParts.length - 1];
      if (rawSlug) {
        const cleanSlug = slugify(decodeURIComponent(rawSlug));
        const matched = merged.find(b => {
          const bSlug = slugify(b.name);
          return bSlug === cleanSlug || b.id.toLowerCase() === rawSlug.toLowerCase();
        });
        if (matched) {
          if (isBusinessDeactivated(matched)) {
            const isNl = window.location.pathname.startsWith('/nl');
            window.location.replace(isNl ? '/nl/alle-bedrijven' : '/alle-unternehmen');
            return;
          }
          setSelectedBusiness(matched);
          setIsNotFound(false);
          setSearchQuery(matched.name);
          setActiveCategory(matched.category);
        }
      }
    }
  };

  const loadBusinesses = async (forceFresh = false) => {
    // 1. Instantly apply cached data (zero-flicker baseline) unless forced fresh
    const cachedBusinesses = getCachedItem<Business[]>(CACHE_KEYS.BUSINESSES, undefined, true);
    if (cachedBusinesses && cachedBusinesses.length > 0 && !forceFresh) {
      applyBusinessesMerge(cachedBusinesses);
    }

    const localVersion = getLocalVersion(CACHE_KEYS.BUSINESSES_VERSION);
    let remoteVersion: number | null = null;

    if (!forceFresh) {
      // 2. Perform 1-Read Version Check against system/metadata
      console.log("[dbCache] Checking remote businesses version (1 Read)...");
      try {
        const timeoutPromise = new Promise<null>((_, reject) => setTimeout(() => reject(new Error('TIMEOUT_VERSION')), 5000));
        remoteVersion = await Promise.race([
          getRemoteBusinessesVersion(db),
          timeoutPromise
        ]);
      } catch (err) {
        console.warn("[dbCache] Remote version check timed out or quota exceeded:", err);
      }

      // 3. If remote version matches or is older than our localVersion, and we have cached data:
      // We are 100% up to date! Skip the 450-document read!
      if (remoteVersion !== null && localVersion > 0 && remoteVersion <= localVersion && cachedBusinesses && cachedBusinesses.length > 0) {
        console.log(`[dbCache] Businesses are fully up to date (version ${localVersion}). Skipping 450 reads.`);
        return;
      }

      // Fallback: If remote metadata could not be reached (offline or quota), but local cache is fresh (< 60m), skip read:
      if (remoteVersion === null && cachedBusinesses && cachedBusinesses.length > 0) {
        const freshCache = getCachedItem<Business[]>(CACHE_KEYS.BUSINESSES, CACHE_TTLS.BUSINESSES);
        if (freshCache && freshCache.length > 0) {
          console.log("[dbCache] Remote metadata unavailable, but local cache is fresh (< 60m). Skipping read.");
          return;
        }
      }
    }

    // 4. Newer version detected OR first visit without cache OR forceFresh -> fetch full businesses collection
    console.log(`[dbCache] Fetching fresh businesses (local: ${localVersion}, force: ${forceFresh})...`);
    try {
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT_READ')), 15000));
      const querySnapshot = await Promise.race([
        getDocs(collection(db, 'businesses')),
        timeoutPromise
      ]) as any;
      console.log("Firestore read successful!");
      
      const loadedBusinesses: Business[] = [];
      querySnapshot.forEach((doc: any) => {
        loadedBusinesses.push({ id: doc.id, ...doc.data() } as Business);
      });
      if (loadedBusinesses.length > 0) {
        setCachedItem(CACHE_KEYS.BUSINESSES, loadedBusinesses);
        const versionToStore = (remoteVersion && remoteVersion > 0) ? remoteVersion : Date.now();
        setLocalVersion(CACHE_KEYS.BUSINESSES_VERSION, versionToStore);
        applyBusinessesMerge(loadedBusinesses);
      }
    } catch (err) {
      console.warn("Could not fetch businesses from Firestore (quota limit or offline). Using cached baseline.", err);
    }
  };

  // Keep selectedBusiness in sync whenever businesses state updates
  useEffect(() => {
    if (selectedBusiness) {
      const fresh = businesses.find(b => b.id === selectedBusiness.id);
      if (fresh) {
        if (isBusinessDeactivated(fresh)) {
          const isNl = window.location.pathname.startsWith('/nl');
          window.location.replace(isNl ? '/nl/alle-bedrijven' : '/alle-unternehmen');
          return;
        }
        if (fresh !== selectedBusiness) {
          setSelectedBusiness(fresh);
        }
      }
    }
  }, [businesses]);

  // Ads and businesses load independently so a slow businesses fetch
  // does not block the ads from appearing
  useEffect(() => {
    loadAds();
  }, []);

  useEffect(() => {
    loadBusinesses();
  }, []);

  const availableLocations: string[] = Array.from(new Set(businesses.map(b => extractLocation(b))))
    .filter((d): d is string => d !== 'Hallenberg' && d !== 'Winterberg-Siedlinghausen')
    .sort();

  const homeSuggestionsMatches: SearchMatchResult[] = useMemo(() => {
    if (homeSearchInput.trim().length <= 1) return [];
    return searchBusinesses(businesses, homeSearchInput, {
      location: activeLocation,
      limit: 15
    });
  }, [businesses, homeSearchInput, activeLocation]);

  const homeSuggestions = useMemo(() => homeSuggestionsMatches.map(m => m.business), [homeSuggestionsMatches]);

  const getBusinessRatingStats = (b: Business) => {
    const approved = Array.isArray(b.reviews) ? b.reviews.filter(r => !r.status || r.status === 'approved') : [];
    const count = approved.length;
    const avg = count > 0 ? approved.reduce((sum, r) => sum + (Number(r?.rating) || 0), 0) / count : 0;
    return { avg, count };
  };

  const filteredBusinesses = useMemo(() => {
    if (!searchQuery.trim()) {
      return businesses.filter((bus) => {
        if (bus.status === 'pending' || isBusinessDeactivated(bus)) return false;
        const inAdditional = bus.additionalCategories?.some(ac => ac.category === activeCategory || ac.subcategory === activeCategory);
        const matchesCategory = activeCategory === 'Alle' || bus.category === activeCategory || bus.subcategory === activeCategory || inAdditional;
        const busLocation = extractLocation(bus);
        const matchesLocation = activeLocation === 'Alle' || busLocation === activeLocation;
        const matchesSunday = !onlySundayOpenFilter || isSundayOpen(bus.openingHours);
        return matchesCategory && matchesLocation && matchesSunday;
      }).sort((a, b) => {
        if (sortBy === 'rating') {
          const aStats = getBusinessRatingStats(a);
          const bStats = getBusinessRatingStats(b);
          if (bStats.avg !== aStats.avg) return bStats.avg - aStats.avg;
          if (bStats.count !== aStats.count) return bStats.count - aStats.count;
          return a.name.localeCompare(b.name);
        }
        if (sortBy === 'reviews_count') {
          const aStats = getBusinessRatingStats(a);
          const bStats = getBusinessRatingStats(b);
          if (bStats.count !== aStats.count) return bStats.count - aStats.count;
          if (bStats.avg !== aStats.avg) return bStats.avg - aStats.avg;
          return a.name.localeCompare(b.name);
        }
        if (sortBy === 'name_asc') {
          return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
        }
        if (sortBy === 'name_desc') {
          return b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: 'base' });
        }
        // Default / 'featured': Premium entries first, then alphabetical
        if (a.isPremium && !b.isPremium) return -1;
        if (!a.isPremium && b.isPremium) return 1;
        return a.name.localeCompare(b.name);
      });
    }

    // Natural Language & Holistic Full-Text Search
    const searchMatches = searchBusinesses(businesses, searchQuery, {
      category: activeCategory,
      location: activeLocation,
      onlySundayOpen: onlySundayOpenFilter,
      isSundayOpenFn: isSundayOpen
    });

    if (sortBy === 'rating') {
      return [...searchMatches].sort((a, b) => {
        const aStats = getBusinessRatingStats(a.business);
        const bStats = getBusinessRatingStats(b.business);
        if (bStats.avg !== aStats.avg) return bStats.avg - aStats.avg;
        if (bStats.count !== aStats.count) return bStats.count - aStats.count;
        return b.score - a.score;
      }).map(m => m.business);
    }
    if (sortBy === 'reviews_count') {
      return [...searchMatches].sort((a, b) => {
        const aStats = getBusinessRatingStats(a.business);
        const bStats = getBusinessRatingStats(b.business);
        if (bStats.count !== aStats.count) return bStats.count - aStats.count;
        if (bStats.avg !== aStats.avg) return bStats.avg - aStats.avg;
        return b.score - a.score;
      }).map(m => m.business);
    }
    if (sortBy === 'name_asc') {
      return [...searchMatches].sort((a, b) => a.business.name.localeCompare(b.business.name, undefined, { numeric: true, sensitivity: 'base' })).map(m => m.business);
    }
    if (sortBy === 'name_desc') {
      return [...searchMatches].sort((a, b) => b.business.name.localeCompare(a.business.name, undefined, { numeric: true, sensitivity: 'base' })).map(m => m.business);
    }

    // Default: Sorted by Search Relevance Score descending (already sorted by searchBusinesses)
    return searchMatches.map(m => m.business);
  }, [businesses, searchQuery, activeCategory, activeLocation, onlySundayOpenFilter, sortBy]);

  const globalMatchesCount = useMemo(() => {
    if (!searchQuery.trim() || activeCategory === 'Alle') return 0;
    return searchBusinesses(businesses, searchQuery, {
      location: activeLocation,
      onlySundayOpen: onlySundayOpenFilter,
      isSundayOpenFn: isSundayOpen
    }).length;
  }, [businesses, searchQuery, activeCategory, activeLocation, onlySundayOpenFilter]);

  // Dynamic Schema.org JSON-LD (LocalBusiness, CollectionPage, ItemList, WebSite)
  useEffect(() => {
    const head = document.head;
    let schemaScript = document.getElementById('wb-dynamic-schema') as HTMLScriptElement | null;
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'wb-dynamic-schema';
      schemaScript.type = 'application/ld+json';
      head.appendChild(schemaScript);
    }

    let schemaData: any = null;
    if (selectedBusiness) {
      schemaData = generateLocalBusinessSchema(selectedBusiness, lang);
    } else if (isBestOfMode) {
      const canonicalUrl = `https://winterberg-verzeichnis.de${window.location.pathname}`;
      schemaData = generateItemListSchema(lang === 'nl' ? 'Beste Bedrijven Winterberg Ranglijst' : 'Best of Winterberg Rangliste', filteredBusinesses, canonicalUrl, lang);
    } else if (activeCategory && activeCategory !== 'Alle') {
      const parentCat = categories.find(c => c.subcategories.includes(activeCategory));
      const catName = parentCat ? parentCat.name : activeCategory;
      const subName = parentCat ? activeCategory : undefined;
      schemaData = generateCollectionPageSchema(catName, subName, filteredBusinesses, lang);
    } else if (!isJobsMode && !isNewsMode && !isFaqMode && !isPricingMode && !isFuelPricesMode && !isEmergencyMode && !isSubmitMode && !isImpressumMode && !isDatenschutzMode && !isAGBMode && !isGroundingMode && !isAuftraegeMode && !isHandwerkerLandingMode) {
      schemaData = generateWebSiteSearchSchema();
    }

    if (schemaData) {
      schemaScript.textContent = JSON.stringify(schemaData);
    } else if (schemaScript && schemaScript.parentNode) {
      schemaScript.parentNode.removeChild(schemaScript);
    }
  }, [selectedBusiness, isBestOfMode, activeCategory, filteredBusinesses, lang, isJobsMode, isNewsMode, isFaqMode, isPricingMode, isFuelPricesMode, isEmergencyMode, isSubmitMode, isImpressumMode, isDatenschutzMode, isAGBMode, isGroundingMode, isAuftraegeMode, isHandwerkerLandingMode]);


  const getCategoryBadges = () => {
    if (activeCategory === 'Alle') {
      const counts: Record<string, number> = {};
      businesses.forEach(b => {
        if (isBusinessDeactivated(b) || b.status === 'pending') return;
        counts[b.category] = (counts[b.category] || 0) + 1;
      });
      return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a,b) => b.count - a.count);
    }
    
    const mainCategory = categories.find(c => c.name === activeCategory);
    if (mainCategory) {
      const counts: Record<string, number> = {};
      businesses.filter(b => b.category === activeCategory && !isBusinessDeactivated(b) && b.status !== 'pending').forEach(b => {
        const sub = b.subcategory || 'Andere';
        counts[sub] = (counts[sub] || 0) + 1;
      });
      return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a,b) => b.count - a.count);
    }

    return [{ name: activeCategory, count: businesses.filter(b => b.subcategory === activeCategory && !isBusinessDeactivated(b) && b.status !== 'pending').length }];
  };

  const categoryBadges = getCategoryBadges();

  // Dynamically calculate the most popular search terms that actually yield results
  const popularSearches = useMemo(() => {
    const counts = new Map<string, number>();
    businesses.forEach(b => {
      if (b.status === 'pending' || isBusinessDeactivated(b)) return;
      if (b.subcategory) counts.set(b.subcategory, (counts.get(b.subcategory) || 0) + 1);
      
      const allowedServices = b.isPremium ? (b.services || []) : (b.services || []).slice(0, 3);
      allowedServices.forEach(s => counts.set(s, (counts.get(s) || 0) + 1));
      
      const allowedProducts = b.isPremium ? (b.products || []) : (b.products || []).slice(0, 3);
      allowedProducts.forEach(p => counts.set(p, (counts.get(p) || 0) + 1));
    });

    // Remove very generic main categories or overly vague terms to keep pills specific and useful
    const skipList = [
      'Übernachten', 'Gastronomie', 'Dienstleistungen', 'Einkaufen', 'Freizeit & Erlebnis', 'Handwerk & Bauen', 'Gesundheit & Wellness', 'Tourismus & Mobilität', 'Andere'
    ];
    
    return Array.from(counts.entries())
      .filter(([term]) => !skipList.includes(term) && term.length > 2)
      .sort((a, b) => b[1] - a[1])
      .map(entry => entry[0])
      .slice(0, 9); // Limit to top 9
  }, [businesses]);

  if (isEmbedMode) {
    return (
      <div className="w-full min-h-screen bg-transparent flex items-center justify-center p-2">
        <ReviewWidget
          businessId={embedBusinessId}
          layout={embedLayout}
          theme={embedTheme}
          whitelabel={embedWhitelabel}
        />
      </div>
    );
  }

  if (isNotFound) {
    return (
      <div className={`min-h-screen relative transition-colors duration-300 ${theme.bgPage} ${theme.textBase}`}>
        {/* Background Decorators */}
        {theme.backgroundImage && (
          <div 
            className={`absolute inset-0 z-0 bg-cover bg-center bg-no-repeat ${theme.backgroundBlur} ${theme.backgroundOpacity}`}
            style={{ backgroundImage: `url(${theme.backgroundImage})` }}
          />
        )}
        <div className="relative z-10 w-full h-full">
          <NotFound />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative transition-colors duration-300 ${theme.bgPage} ${theme.textBase}`}>
      
      {/* Background Decorators */}
      {theme.backgroundImage && (
        <div 
          className={`absolute inset-0 z-0 bg-cover bg-center bg-no-repeat ${theme.backgroundBlur} ${theme.backgroundOpacity}`}
          style={{ backgroundImage: `url(${theme.backgroundImage})` }}
        />
      )}
      {theme.bottomRightImage && (
         <div 
          className="fixed bottom-0 right-0 w-[150vw] h-[120vh] max-w-[1400px] max-h-[1200px] z-0 opacity-[0.15] pointer-events-none bg-cover bg-center bg-no-repeat transition-all duration-700 mix-blend-multiply" 
          style={{ 
            backgroundImage: `url(${theme.bottomRightImage})`,
            maskImage: 'radial-gradient(ellipse at bottom right, black 0%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at bottom right, black 0%, transparent 70%)'
          }} 
          aria-hidden="true"
        />
      )}

      {/* Main Container */}
      <div className="relative z-10 min-h-screen flex flex-col pb-16 md:pb-0">
        {/* Ski Opening Countdown Top Bar on Skifahren in Winterberg */}
        {!isAdminMode && isSkiThemeMode && (
          <SkiOpeningTopBar lang={lang} />
        )}

        {/* Promobar right at the very top above the navigation bar */}
        {!isAdminMode && (
          <PromoTopBar 
            pricingSettings={pricingSettings}
            lang={lang} 
            onNavigate={(path) => {
              resetToDirectory();
              if (path.includes('preise') || path.includes('prijzen')) {
                setIsPricingMode(true);
                window.history.pushState(null, '', getPath(path));
              } else {
                window.history.pushState(null, '', getPath(path));
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} 
          />
        )}

        {/* Header */}
        <header style={{ position: 'sticky', top: 0, zIndex: 100, background: '#FFFFFF', borderBottom: '1px solid #E2DDD3' }}>
          <div className="w-full max-w-[1240px] mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
            <div 
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState(null, '', getPath('/'));
                setSearchQuery('');
                setActiveCategory('Alle');
                setActiveLocation('Alle');
                resetToDirectory();
                if (isMobileNavOpen) setIsMobileNavOpen(false);
              }} 
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'baseline', gap: '6px', flexShrink: 0 }}
            >
              <span style={{ fontFamily: '"Outfit", sans-serif', fontSize: '14px', fontWeight: 500, color: '#5F6B63' }}>{lang === 'nl' ? 'De' : 'Das'}</span>
              <span style={{ display: 'inline-block' }}>
                <span style={{ fontFamily: '"Outfit", sans-serif', fontSize: '21px', fontWeight: 800, letterSpacing: '0.05em', color: '#0F4C2E', display: 'block', lineHeight: 1 }}>WINTERBERG</span>
                <svg viewBox="0 0 200 10" preserveAspectRatio="none" style={{ width: '100%', height: '6px', display: 'block', marginTop: '2px' }}><path d="M3 7C38 2 78 1 118 4c28 2 52 5 79 1" stroke="#F2761B" strokeWidth="3.4" fill="none" strokeLinecap="round"/></svg>
                <span style={{ fontFamily: '"Outfit", sans-serif', fontSize: '11px', fontWeight: 600, letterSpacing: '0.34em', color: '#1B211D', display: 'block', marginTop: '2px' }}>{lang === 'nl' ? 'BEDRIJVENGIDS' : 'VERZEICHNIS'}</span>
              </span>
            </div>
            <nav className="hidden md:flex items-center flex-nowrap whitespace-nowrap shrink-0" style={{ gap: '14px', fontSize: '15px', marginLeft: 'auto' }}>
              <div 
                className="relative flex items-center h-full py-1 whitespace-nowrap shrink-0"
                onMouseEnter={handleMouseEnterMegaMenu}
                onMouseLeave={handleMouseLeaveMegaMenu}
              >
                <a 
                  href={getPath('/alle-unternehmen')} 
                  onClick={(e) => { 
                    e.preventDefault(); 
                    window.history.pushState(null, '', getPath('/alle-unternehmen')); 
                    resetToDirectory(); 
                    setIsAllMode(true); 
                    setIsMegaMenuOpen(false);
                  }} 
                  style={{ color: '#0F4C2E', textDecoration: 'none', fontWeight: 700 }} 
                  className="hover:text-orange-500 transition-colors flex items-center gap-1.5 cursor-pointer py-1 select-none whitespace-nowrap"
                >
                  <span className="whitespace-nowrap">{t("allCompanies")}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 shrink-0 ${isMegaMenuOpen ? 'rotate-180 text-[#F2761B]' : 'text-[#5F6B63]'}`} />
                </a>
              </div>

              <div className="w-[1px] h-[18px] bg-[#E7E2DA] shrink-0"></div>
              <a href={getPath('/jobs')} onClick={(e) => { e.preventDefault(); window.history.pushState(null, '', getPath('/jobs')); setIsJobsMode(true); }} style={{ color: '#0F4C2E', textDecoration: 'none', fontWeight: 500 }} className="hover:text-orange-500 transition-colors whitespace-nowrap">{lang === 'nl' ? 'Vacatures' : 'Jobs'}</a>
              <a href={getPath(lang === 'nl' ? '/evenementen' : '/events')} onClick={(e) => { e.preventDefault(); window.history.pushState(null, '', getPath(lang === 'nl' ? '/evenementen' : '/events')); resetToDirectory(); setIsEventsMode(true); }} style={{ color: '#0F4C2E', textDecoration: 'none', fontWeight: 500 }} className="hover:text-orange-500 transition-colors whitespace-nowrap">{lang === 'nl' ? 'Evenementen' : 'Events'}</a>
              <a href={getPath('/news')} onClick={(e) => { e.preventDefault(); window.history.pushState(null, '', getPath('/news')); resetToDirectory(); setIsNewsMode(true); }} style={{ color: '#0F4C2E', textDecoration: 'none', fontWeight: 500 }} className="hover:text-orange-500 transition-colors whitespace-nowrap">{lang === 'nl' ? 'Nieuws' : 'News'}</a>
              <a 
                href={getPath('/auftragsboerse')} 
                onClick={(e) => { 
                  e.preventDefault(); 
                  window.history.pushState(null, '', getPath('/auftragsboerse')); 
                  resetToDirectory(); 
                  setIsAuftraegeMode(true); 
                }} 
                style={{ color: '#0F4C2E', textDecoration: 'none', fontWeight: 500 }} 
                className="hover:text-orange-500 transition-colors whitespace-nowrap"
              >
                {lang === 'nl' ? 'Opdrachten' : 'Auftragsbörse'}
              </a>
              <a 
                href={getPath('/themen/skifahren-in-winterberg')} 
                onClick={(e) => { 
                  e.preventDefault(); 
                  window.history.pushState(null, '', getPath('/themen/skifahren-in-winterberg')); 
                  resetToDirectory(); 
                  setIsSkiThemeMode(true); 
                }} 
                style={{ color: '#0F4C2E', textDecoration: 'none', fontWeight: 500, whiteSpace: 'nowrap' }} 
                className="hover:text-[#D65F0C] transition-colors cursor-pointer"
              >
                {lang === 'nl' ? 'Skiën' : 'Skifahren'}
              </a>
              
              <div className="w-[1px] h-[18px] bg-[#E7E2DA] mx-0.5"></div>

              {/* Button: Eintrag kostenlos hinzufügen */}
              <button 
                type="button" 
                onClick={() => {
                  resetToDirectory();
                  setIsSubmitMode(true);
                  window.history.pushState(null, '', getPath('/eintragen'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }} 
                className="hover:bg-[#D65F0C] transition-colors cursor-pointer"
                style={{ background: '#F2761B', color: '#fff', border: 'none', borderRadius: '3px', padding: '7px 14px', fontSize: '13.5px', fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                {t("createEntry")}
              </button>

              {/* Favorites Heart Icon (Desktop) */}
              <button 
                type="button"
                onClick={() => setIsFavoritesOpen(true)}
                className="relative w-8 h-8 rounded-sm flex items-center justify-center hover:bg-[#FAF8F5] border border-[#E2DDD3] transition-colors cursor-pointer"
                title={lang === 'nl' ? 'Mijn favorieten bekijken' : 'Meine Favoriten ansehen'}
                aria-label={lang === 'nl' ? 'Mijn favorieten' : 'Meine Favoriten'}
              >
                <Heart className={`w-4 h-4 transition-colors ${favoriteCount > 0 ? 'text-red-500 fill-red-500' : 'text-[#0F4C2E] hover:text-red-500'}`} />
                {favoriteCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[14px] font-bold rounded-sm min-w-[16px] h-4 px-1 flex items-center justify-center">
                    {favoriteCount > 9 ? '9+' : favoriteCount}
                  </span>
                )}
              </button>

              {/* Profile / Admin Login Icon */}
              <button 
                onClick={() => { resetToDirectory(); setIsAdminMode(true); window.scrollTo(0, 0); }}
                className="flex items-center justify-center transition-colors cursor-pointer"
                title={currentUser ? 'Dashboard' : t("adminLogin")}
              >
                {currentUser ? (
                  <div className={`w-8 h-8 rounded-sm flex items-center justify-center text-white font-bold text-[14px] tracking-wider ${isAdminMode ? 'bg-[#0F4C2E]' : 'bg-[#F2761B] hover:bg-[#D65F0C]'} transition-colors`}>
                    {currentUser.email ? currentUser.email.substring(0, 2).toUpperCase() : 'A'}
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-sm flex items-center justify-center hover:bg-[#FAF8F5] border border-[#E2DDD3] transition-colors">
                    <User className={`w-4 h-4 ${isAdminMode ? 'text-[#F2761B]' : 'text-[#0F4C2E] hover:text-[#D65F0C]'}`} />
                  </div>
                )}
              </button>

              <div className="w-[1px] h-[18px] bg-[#E2DDD3] mx-0.5"></div>

              {/* Sprachumschalter schlicht als DE | NL */}
              <div className="flex items-center gap-1.5 text-[14.5px] select-none">
                <button 
                  type="button" 
                  onClick={() => switchLanguage('de')} 
                  className={`bg-transparent border-0 p-0 cursor-pointer transition-colors ${
                    lang === 'de' 
                      ? 'text-[#0F4C2E] font-bold underline underline-offset-4 decoration-[#F2761B]' 
                      : 'text-[#707A73] hover:text-[#1B211D] font-medium'
                  }`}
                  title="Deutsch"
                  aria-label="Deutsch"
                >
                  DE
                </button>
                <span className="text-[#C9C2B6]" aria-hidden="true">|</span>
                <button 
                  type="button" 
                  onClick={() => switchLanguage('nl')} 
                  className={`bg-transparent border-0 p-0 cursor-pointer transition-colors ${
                    lang === 'nl' 
                      ? 'text-[#0F4C2E] font-bold underline underline-offset-4 decoration-[#F2761B]' 
                      : 'text-[#707A73] hover:text-[#1B211D] font-medium'
                  }`}
                  title="Nederlands"
                  aria-label="Nederlands"
                >
                  NL
                </button>
              </div>
            </nav>

            {/* Mobile Header: Favorites + App Button (nur Mobilgerät) + Language Switcher */}
            <div className="md:hidden flex items-center gap-2 shrink-0">
              <button 
                type="button"
                onClick={() => setIsFavoritesOpen(true)}
                className="relative w-7 h-7 rounded-sm flex items-center justify-center bg-[#FAF8F5] border border-[#E2DDD3] active:bg-[#E8F1EB] transition-colors cursor-pointer"
                title={lang === 'nl' ? 'Favorieten' : 'Favoriten'}
                aria-label="Favorites"
              >
                <Heart className={`w-3.5 h-3.5 ${favoriteCount > 0 ? 'text-red-500 fill-red-500' : 'text-[#0F4C2E]'}`} />
                {favoriteCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[14px] font-bold rounded-sm min-w-[14px] h-3.5 px-0.5 flex items-center justify-center">
                    {favoriteCount}
                  </span>
                )}
              </button>

              <button 
                type="button" 
                onClick={() => window.dispatchEvent(new CustomEvent('open-pwa-install'))}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-[#E2DDD3] bg-[#FAF8F5] text-[#0F4C2E] text-xs font-semibold cursor-pointer"
                title={lang === 'nl' ? 'Winterberg App installeren' : 'Winterberg App installieren'}
              >
                <Smartphone className="w-3.5 h-3.5 text-[#F2761B]" />
                <span>App</span>
              </button>

              <div className="flex items-center gap-1 text-[14px] pl-1 border-l border-[#E2DDD3]">
                <button 
                  type="button" 
                  onClick={() => switchLanguage('de')} 
                  className={`bg-transparent border-0 p-0 cursor-pointer ${
                    lang === 'de' ? 'text-[#0F4C2E] font-bold underline underline-offset-4 decoration-[#F2761B]' : 'text-[#707A73]'
                  }`}
                  title="Deutsch"
                  aria-label="Deutsch"
                >
                  DE
                </button>
                <span className="text-[#C9C2B6]">|</span>
                <button 
                  type="button" 
                  onClick={() => switchLanguage('nl')} 
                  className={`bg-transparent border-0 p-0 cursor-pointer ${
                    lang === 'nl' ? 'text-[#0F4C2E] font-bold underline underline-offset-4 decoration-[#F2761B]' : 'text-[#707A73]'
                  }`}
                  title="Nederlands"
                  aria-label="Nederlands"
                >
                  NL
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Mega Menu Overlay */}
        <div className="relative z-[9999]" onMouseEnter={handleMouseEnterMegaMenu} onMouseLeave={handleMouseLeaveMegaMenu}>
          <MegaMenu
            isOpen={isMegaMenuOpen}
            onClose={() => setIsMegaMenuOpen(false)}
            categories={categories}
            businesses={businesses}
            onSearch={(query, location) => {
              setSearchQuery(query);
              if (location && location !== 'Alle') {
                setActiveLocation(location);
                const targetUrl = buildLocalizedUrl({ view: 'all', location }, lang);
                window.history.pushState(null, '', targetUrl);
              } else {
                setActiveLocation('Alle');
                window.history.pushState(null, '', getPath('/alle-unternehmen'));
              }
              setIsAllMode(true);
              setIsMegaMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              const url = getPath(getBusinessPath(bus, lang));
              window.history.pushState(null, '', url);
              setIsMegaMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCategory={(catName, subcat) => {
              const catGroup = categories.find(c => c.name === catName || c.subcategories.includes(catName));
              const groupName = catGroup?.name || catName;
              const url = subcat 
                ? getPath(`/${encodeURIComponent(groupName)}/${encodeURIComponent(subcat)}`)
                : getPath(`/${encodeURIComponent(groupName)}`);
              window.history.pushState(null, '', url);
              setActiveCategory(subcat || groupName);
              setSearchQuery('');
              setIsAllMode(false);
              resetToDirectory();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectAll={() => {
              window.history.pushState(null, '', getPath('/alle-unternehmen'));
              setActiveCategory('Alle');
              setActiveLocation('Alle');
              setSearchQuery('');
              resetToDirectory();
              setIsAllMode(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectLocation={(loc) => {
              const url = loc && loc !== 'Alle'
                ? buildLocalizedUrl({ view: 'all', location: loc }, lang)
                : getPath('/alle-unternehmen');
              window.history.pushState(null, '', url);
              setActiveCategory('Alle');
              setActiveLocation(loc);
              setSearchQuery('');
              resetToDirectory();
              setIsAllMode(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenMap={() => {
              window.history.pushState(null, '', getPath('/alle-unternehmen'));
              setActiveCategory('Alle');
              setActiveLocation('Alle');
              setSearchQuery('');
              resetToDirectory();
              setIsAllMode(true);
              setViewMode('map');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSubmit={() => {
              resetToDirectory();
              setIsSubmitMode(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectBestOf={() => {
              resetToDirectory();
              setBestOfCategory('Alle');
              setBestOfSubcategory(undefined);
              setIsBestOfMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath('/die-besten'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectFuelPrices={() => {
              resetToDirectory();
              setIsFuelPricesMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectEmergency={() => {
              resetToDirectory();
              setIsEmergencyMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectSkiReport={() => {
              resetToDirectory();
              setIsSkiReportMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/skigebied-piste' : '/pistenbericht'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectSundayOpen={() => {
              resetToDirectory();
              setIsSundayOpenMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/zondag-geopend' : '/sonntags-geoeffnet'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectWasteCalendar={() => {
              resetToDirectory();
              setIsWasteCalendarMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/afvalkalender' : '/abfallkalender'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectChargingStations={() => {
              resetToDirectory();
              setIsChargingStationsMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/laadpalen' : '/e-ladestationen'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectOpenings={() => {
              resetToDirectory();
              setIsOpeningsThemeMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/nieuwe-openingen-in-winterberg' : '/themen/neueroeffnungen-in-winterberg'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectSilvester={() => {
              resetToDirectory();
              setIsSilvesterThemeMode(true);
              setIsMegaMenuOpen(false);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/oud-en-nieuw-vieren-winterberg-2026' : '/themen/silvester-feiern-in-winterberg-2026'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            getPath={getPath}
          />
        </div>


      {/* Main Content */}
      <main className="flex-1 w-full flex flex-col">
        <ErrorBoundary>
        <Suspense fallback={<div className="flex-1 flex items-center justify-center py-20"><div style={{width:40,height:40,border:'3px solid rgba(15,76,46,0.1)',borderRadius:'50%',borderTopColor:'#0F4C2E',animation:'spin 1s ease-in-out infinite'}} /></div>}>

        {selectedBusiness ? (
          <BusinessDetail business={selectedBusiness} onBack={() => { 
            const basePath = activeCategory !== 'Alle' 
              ? `/${encodeURIComponent(categories.find(c => c.name === activeCategory || c.subcategories.includes(activeCategory))?.name || activeCategory)}${categories.some(c => c.subcategories.includes(activeCategory)) ? `/${encodeURIComponent(activeCategory)}` : ''}` 
              : '/alle-unternehmen';
            const url = getPath(basePath);
            window.history.pushState(null, '', activeLocation !== 'Alle' ? `${url}?ort=${encodeURIComponent(activeLocation)}` : url);
            setSelectedBusiness(null); 
          }} theme={theme} activeThemeKey={activeThemeKey} designSettings={designSettings} onReviewSubmit={handleReviewSubmit} allBusinesses={businesses} onNavigateToFuelPrices={() => {
            setSelectedBusiness(null);
            setIsFuelPricesMode(true);
            window.history.pushState(null, '', getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} onSelectCategory={(catName, subcat) => {
            const catGroup = categories.find(c => c.name === catName || c.subcategories.includes(catName));
            const groupName = catGroup?.name || catName;
            const url = buildLocalizedUrl({ view: 'category', category: groupName, subcategory: subcat }, lang);
            window.history.pushState(null, '', url);
            setActiveCategory(subcat || groupName);
            setSearchQuery('');
            setIsAllMode(false);
            resetToDirectory();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} />
        ) : isBestOfMode ? (
          <BestOfPage
            theme={theme}
            activeThemeKey={activeThemeKey}
            categories={categories}
            businesses={businesses}
            selectedCategory={bestOfCategory}
            selectedSubcategory={bestOfSubcategory}
            onSelectCategory={(cat, sub) => {
              setBestOfCategory(cat);
              setBestOfSubcategory(sub);
              const path = cat && cat !== 'Alle' && cat !== 'all'
                ? `/die-besten/${getCategorySlug(cat, 'de')}${sub ? `/${getSubcategorySlug(sub, 'de')}` : ''}`
                : '/die-besten';
              window.history.pushState(null, '', getPath(path));
            }}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              const url = getBusinessPath(bus, lang);
              window.history.pushState(null, '', url);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              resetToDirectory();
              window.history.pushState(null, '', getPath('/'));
            }}
            getPath={getPath}
          />
        ) : isNewsSubmitMode ? (
          <SubmitNews 
            theme={theme} 
            activeThemeKey={activeThemeKey} 
          />
        ) : newsId ? (
          <NewsDetail 
            newsId={newsId} 
            theme={theme} 
            activeThemeKey={activeThemeKey}
            ads={ads}
            onAdInquire={(cat) => {
              setInquiryCategory(cat || 'News-Detail');
              setIsAdInquiryOpen(true);
            }}
            onBack={() => {
              const targetUrl = buildLocalizedUrl({ view: 'news' }, lang);
              window.history.pushState(null, '', targetUrl);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }} 
          />
        ) : isNewsMode ? (
          <NewsBoard 
            theme={theme} 
            activeThemeKey={activeThemeKey}
            ads={ads}
            onAdInquire={(cat) => {
              setInquiryCategory(cat || 'News-Übersicht');
              setIsAdInquiryOpen(true);
            }}
            onNewsClick={(id) => {
              const targetUrl = buildLocalizedUrl({ view: 'news-detail', newsSlug: id }, lang);
              window.history.pushState(null, '', targetUrl);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
          />
        ) : isFaqMode ? (
          <WinterbergFaq
            theme={theme}
            activeThemeKey={activeThemeKey}
            lang={lang}
            onBack={() => {
              resetToDirectory();
              window.history.pushState(null, '', getPath('/'));
            }}
            onSelectCategory={(cat, sub) => {
              resetToDirectory();
              setActiveCategory(sub || cat);
              if (cat !== 'Alle') {
                window.history.pushState(null, '', getPath(`/${encodeURIComponent(cat)}${sub ? `/${encodeURIComponent(sub)}` : ''}`));
              } else {
                window.history.pushState(null, '', getPath('/'));
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isJobsMode ? (
          <JobsBoard 
            businesses={businesses} 
            theme={theme} 
            activeThemeKey={activeThemeKey} 
            initialCategory={jobsCategory}
            onBusinessSelect={(business) => {
              setSelectedBusiness(business);
              setIsJobsMode(false);
            }}
            onBack={() => {
              setIsJobsMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigatePricing={() => {
              resetToDirectory();
              setIsPricingMode(true);
              window.history.pushState(null, '', getPath('/preise'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : selectedEventSlug ? (
          <EventDetail 
            eventSlug={selectedEventSlug}
            businesses={businesses}
            theme={theme}
            activeThemeKey={activeThemeKey}
            ads={ads}
            onAdInquire={(cat) => {
              setInquiryCategory(cat || 'Event-Detail');
              setIsAdInquiryOpen(true);
            }}
            onBack={() => {
              setSelectedEventSlug(null);
              setIsEventsMode(true);
              const targetUrl = buildLocalizedUrl({ view: 'events' }, lang);
              window.history.pushState(null, '', targetUrl);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBusinessSelect={(business) => {
              setSelectedBusiness(business);
              setSelectedEventSlug(null);
              setIsEventsMode(false);
            }}
            onEventClick={(slug) => {
              setSelectedEventSlug(slug);
              const targetUrl = buildLocalizedUrl({ view: 'event-detail', eventSlug: slug }, lang);
              window.history.pushState(null, '', targetUrl);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isEventsMode ? (
          <EventsBoard 
            businesses={businesses} 
            theme={theme} 
            activeThemeKey={activeThemeKey}
            ads={ads}
            onAdInquire={(cat) => {
              setInquiryCategory(cat || 'Event-Übersicht');
              setIsAdInquiryOpen(true);
            }}
            onBusinessSelect={(business) => {
              setSelectedBusiness(business);
              setIsEventsMode(false);
            }}
            onEventClick={(slug) => {
              setSelectedEventSlug(slug);
              setIsEventsMode(false);
              const targetUrl = buildLocalizedUrl({ view: 'event-detail', eventSlug: slug }, lang);
              window.history.pushState(null, '', targetUrl);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsEventsMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigatePricing={() => {
              resetToDirectory();
              setIsPricingMode(true);
              window.history.pushState(null, '', getPath('/preise'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isAuftraegeMode ? (
          <Auftragsboerse 
            businesses={businesses} 
            theme={theme} 
            activeThemeKey={activeThemeKey}
            onBack={() => {
              setIsAuftraegeMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigatePricing={() => {
              resetToDirectory();
              setIsPricingMode(true);
              window.history.pushState(null, '', getPath('/preise'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isHandwerkerLandingMode ? (
          <HandwerkerLandingPage 
            businesses={businesses} 
            theme={theme} 
            activeThemeKey={activeThemeKey}
            onNavigateAuftragsboerse={() => {
              resetToDirectory();
              setIsAuftraegeMode(true);
              window.history.pushState(null, '', getPath('/auftragsboerse'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsHandwerkerLandingMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isPricingMode ? (
          <PricingTable 
            theme={theme} 
            activeThemeKey={activeThemeKey} 
            pricingSettings={pricingSettings}
            onBack={() => setIsPricingMode(false)}
            onSelect={(plan) => {
              setIsPricingMode(false);
              setIsSubmitMode(true);
              // Future: pass selected plan to SubmitBusiness if we want it pre-selected
            }}
            onInquireAd={() => {
              setInquiryCategory('Alle');
              setIsAdInquiryOpen(true);
            }}
          />
        ) : isFuelPricesMode ? (
          <FuelPricesPage
            theme={theme}
            onSelectBusiness={(slugOrPath) => {
              setIsFuelPricesMode(false);
              const clean = slugOrPath.replace(/^\//, '').split('/').pop();
              const match = businesses.find(b => slugify(b.name) === clean || b.id === clean);
              if (match) {
                setSelectedBusiness(match);
              } else {
                window.history.pushState(null, '', getPath(slugOrPath));
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsFuelPricesMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isEmergencyMode ? (
          <EmergencyPage
            theme={theme}
            onSelectBusiness={(slugOrPath) => {
              setIsEmergencyMode(false);
              const clean = slugOrPath.replace(/^\//, '').split('/').pop();
              const match = businesses.find(b => slugify(b.name) === clean || b.id === clean);
              if (match) {
                setSelectedBusiness(match);
              } else {
                window.history.pushState(null, '', getPath(slugOrPath));
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsEmergencyMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isGroundingMode ? (
          <GroundingPage theme={theme} activeThemeKey={activeThemeKey} onBack={() => setIsGroundingMode(false)} />
        ) : isHeimatCardMode ? (
          <HeimatCardPage 
            theme={theme} 
            lang={lang} 
            onBack={() => {
              setIsHeimatCardMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectBusiness={(slugOrPath) => {
              setIsHeimatCardMode(false);
              const clean = slugOrPath.replace(/^\//, '').split('/').pop();
              const match = businesses.find(b => slugify(b.name) === clean || b.id === clean);
              if (match) {
                setSelectedBusiness(match);
                window.history.pushState(null, '', getBusinessPath(match, lang));
              } else {
                window.history.pushState(null, '', getPath(slugOrPath));
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isSundayOpenMode ? (
          <SundayOpenPage
            businesses={businesses}
            theme={theme}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsSundayOpenMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsSundayOpenMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isSkiReportMode || isWebcamsMode ? (
          <SkiReportPage
            businesses={businesses}
            theme={theme}
            defaultTab={isWebcamsMode ? 'webcams' : 'pisten'}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsSkiReportMode(false);
              setIsWebcamsMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateCategory={(cat, sub) => {
              resetToDirectory();
              setActiveCategory(sub || cat);
              window.history.pushState(null, '', getPath(`/${encodeURIComponent(cat)}${sub ? `/${encodeURIComponent(sub)}` : ''}`));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsSkiReportMode(false);
              setIsWebcamsMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isWasteCalendarMode ? (
          <WasteCalendarPage
            theme={theme}
            onBack={() => {
              setIsWasteCalendarMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isChargingStationsMode ? (
          <ChargingStationsPage
            theme={theme}
            onBack={() => {
              setIsChargingStationsMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectBusinessPath={(path) => {
              setIsChargingStationsMode(false);
              window.history.pushState(null, '', getPath(path));
              window.dispatchEvent(new PopStateEvent('popstate'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isShoppingThemeMode ? (
          <ShoppingThemePage
            businesses={businesses}
            theme={theme}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsShoppingThemeMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateCategory={(cat, sub) => {
              resetToDirectory();
              setActiveCategory(sub || cat);
              window.history.pushState(null, '', getPath(`/${encodeURIComponent(cat)}${sub ? `/${encodeURIComponent(sub)}` : ''}`));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsShoppingThemeMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isSkiThemeMode ? (
          <SkiThemePage
            businesses={businesses}
            theme={theme}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsSkiThemeMode(false);
    setIsKidsOnSkiMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectNewsArticle={(slug) => {
              setIsSkiThemeMode(false);
    setIsKidsOnSkiMode(false);
              const targetUrl = buildLocalizedUrl({ view: 'news-detail', newsSlug: slug }, lang);
              window.history.pushState(null, '', targetUrl);
              window.dispatchEvent(new PopStateEvent('popstate'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateCategory={(cat, sub) => {
              resetToDirectory();
              setActiveCategory(sub || cat);
              window.history.pushState(null, '', getPath(`/${encodeURIComponent(cat)}${sub ? `/${encodeURIComponent(sub)}` : ''}`));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateSkiReport={() => {
              setIsSkiThemeMode(false);
              setIsSkiReportMode(true);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/skigebied-piste' : '/pistenbericht'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateKidsOnSki={() => {
              setIsSkiThemeMode(false);
              setIsKidsOnSkiMode(true);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/skien-in-winterberg/kids-on-ski' : '/themen/skifahren-in-winterberg/kids-on-ski'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsSkiThemeMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isKidsOnSkiMode ? (
          <KidsOnSkiPage
            businesses={businesses}
            theme={theme}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsKidsOnSkiMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateSkiTheme={() => {
              setIsKidsOnSkiMode(false);
              setIsSkiThemeMode(true);
              window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/skien-in-winterberg' : '/themen/skifahren-in-winterberg'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsKidsOnSkiMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isPartyLocationsMode ? (
          <PartyLocationsThemePage
            businesses={businesses}
            theme={theme}
            designSettings={designSettings}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsPartyLocationsMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsPartyLocationsMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateContact={() => {
              resetToDirectory();
              setIsSubmitMode(true);
              window.history.pushState(null, '', getPath('/eintragen'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isOpeningsThemeMode ? (
          <OpeningsThemePage
            businesses={businesses}
            theme={theme}
            designSettings={designSettings}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsOpeningsThemeMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsOpeningsThemeMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateContact={() => {
              resetToDirectory();
              setIsSubmitMode(true);
              window.history.pushState(null, '', getPath('/eintragen'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isChristmasThemeMode ? (
          <ChristmasThemePage
            businesses={businesses}
            theme={theme}
            designSettings={designSettings}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsChristmasThemeMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsChristmasThemeMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateContact={() => {
              resetToDirectory();
              setIsSubmitMode(true);
              window.history.pushState(null, '', getPath('/eintragen'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isSilvesterThemeMode ? (
          <SilvesterThemePage
            businesses={businesses}
            theme={theme}
            designSettings={designSettings}
            onSelectBusiness={(bus) => {
              setSelectedBusiness(bus);
              setIsSilvesterThemeMode(false);
              window.history.pushState(null, '', getBusinessPath(bus, lang));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setIsSilvesterThemeMode(false);
              window.history.pushState(null, '', getPath('/'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateContact={() => {
              resetToDirectory();
              setIsSubmitMode(true);
              window.history.pushState(null, '', getPath('/eintragen'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isImpressumMode ? (
          <Impressum theme={theme} activeThemeKey={activeThemeKey} />
        ) : isAGBMode ? (
          <AGB theme={theme} activeThemeKey={activeThemeKey} />
        ) : isDatenschutzMode ? (
          <Datenschutz theme={theme} onBack={() => setIsDatenschutzMode(false)} />
        ) : isSubmitMode ? (
          <SubmitBusiness theme={theme} activeThemeKey={activeThemeKey} onCancel={() => setIsSubmitMode(false)} pricingSettings={pricingSettings} />
        ) : isAdminMode ? (
          <AdminDashboard 
            theme={theme} 
            activeThemeKey={activeThemeKey} 
            businesses={businesses} 
            setBusinesses={setBusinesses} 
            onBusinessAdded={loadBusinesses} 
            onRefreshBusinesses={loadBusinesses}
            reviewsEnabled={reviewsEnabled} 
            setReviewsEnabled={(v: boolean) => { setReviewsEnabled(v); localStorage.setItem('premium_reviews_enabled', String(v)); }} 
            seoSettings={seoSettings} 
            setSeoSettings={setSeoSettings}
            designSettings={designSettings}
            setDesignSettings={setDesignSettings}
            ads={ads}
            setAds={setAds}
            pricingSettings={pricingSettings}
            setPricingSettings={setPricingSettings}
            onBack={() => setIsAdminMode(false)}
            onOpenAuftragsboerse={() => {
              setIsAdminMode(false);
              resetToDirectory();
              setIsAuftraegeMode(true);
              window.history.pushState(null, '', getPath('/auftragsboerse'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {/* Conditional Claude Home View */}
            {!searchQuery && activeCategory === 'Alle' && activeLocation === 'Alle' && viewMode === 'list' && !isAllMode ? (
              <div className="w-full flex flex-col mb-8 relative z-30">
                <HomeHeroSection
                  designSettings={designSettings}
                  lang={lang}
                  t={t}
                  homeSearchInput={homeSearchInput}
                  setHomeSearchInput={setHomeSearchInput}
                  showHomeSuggestions={showHomeSuggestions}
                  setShowHomeSuggestions={setShowHomeSuggestions}
                  homeSuggestionsMatches={homeSuggestionsMatches}
                  parseSearchQuery={parseSearchQuery}
                  activeLocation={activeLocation}
                  setActiveLocation={setActiveLocation}
                  categories={categories}
                  businesses={businesses}
                  popularSearches={popularSearches}
                  onSearchSubmit={() => {
                    if (homeSearchInput.trim()) {
                      setSearchQuery(homeSearchInput.trim());
                    } else {
                      setSearchQuery('');
                    }
                    setIsAllMode(true);
                    const targetUrl = activeLocation !== 'Alle' 
                      ? `${getPath('/alle-unternehmen')}?ort=${encodeURIComponent(activeLocation)}` 
                      : getPath('/alle-unternehmen');
                    window.history.pushState(null, '', targetUrl);
                    setShowHomeSuggestions(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onSelectBusiness={(s: Business) => {
                    setSelectedBusiness(s);
                    const url = getPath(getBusinessPath(s, lang));
                    window.history.pushState(null, '', url);
                    setShowHomeSuggestions(false);
                    setHomeSearchInput('');
                    setSearchQuery('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  getBusinessPath={getBusinessPath}
                  getPath={getPath}
                />
                
                {/* Home Sections */}
                <div className="w-full">
                  <div className="max-w-[1200px] mx-auto px-6 py-[64px]">
                    <div className="flex items-end justify-between gap-4 flex-wrap mb-7">
                      <div>
                        <h2 className="font-display text-[32px] font-bold m-0 mb-1.5 leading-tight">{lang === 'nl' ? 'Categorieën' : 'Kategorien'}</h2>
                        <p className="text-[15.5px] text-[#525C55] m-0">
                          {lang === 'nl' 
                            ? `${categories.length} hoofdsectoren, ${categories.reduce((acc, cat) => acc + cat.subcategories.length, 0)} branches — vind precies wat u zoekt.`
                            : `${categories.length} Bereiche, ${categories.reduce((acc, cat) => acc + cat.subcategories.length, 0)} Branchen — such dir aus, was du brauchst.`}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 bg-white border-t-2 border-t-[#0F4C2E] border-l border-l-[#E2DDD3]">
                      {categories.map(cat => (
                        <div 
                          key={cat.name}
                          onClick={() => { setActiveCategory(cat.name); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          className="group p-6 border-r border-b border-[#E2DDD3] cursor-pointer hover:bg-[#FBF9F5] transition-colors flex items-start gap-4"
                        >
                          <div className="w-[64px] h-[64px] overflow-hidden shrink-0 bg-[#F3F0EA]">
                            <img 
                              src={cat.image || categoryImageMap[cat.name] || '/categories/hotels-und-unterkuenfte.jpg'} 
                              alt={t(cat.name)}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="font-display text-[19px] font-bold text-[#1B211D] leading-tight group-hover:text-[#0F4C2E] group-hover:underline underline-offset-2 transition-colors">{t(cat.name)}</div>
                              <div className="text-[14.5px] font-semibold text-[#707A73] tabular-nums shrink-0">{businesses.filter(b => b.category === cat.name || b.subcategory === cat.name).length}</div>
                            </div>
                            <div className="mt-1.5 text-[14.5px] text-[#525C55] leading-[1.45]">
                              {cat.subcategories.map(s => t(s)).join(', ')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ortsteile: ruhiges Verzeichnis statt Chip-Wolke */}
                  <div className="bg-[#F3F0EA] border-y border-[#E2DDD3]">
                    <div className="max-w-[1200px] mx-auto px-6 py-[60px] grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-10 lg:gap-12 items-start">
                      <div className="border-l-[3px] border-l-[#F2761B] pl-4">
                        <h2 className="font-display text-[26px] font-bold m-0 mb-2 leading-tight">{lang === 'nl' ? 'Dorpen & wijken' : 'Betriebe nach Ortsteil'}</h2>
                        <p className="text-[15px] text-[#525C55] m-0 leading-relaxed">
                          {lang === 'nl'
                            ? 'Filter direct op het centrum of een van de omliggende dorpen van Winterberg.'
                            : 'Filtern nach der Kernstadt Winterberg oder gezielt in einem der umliegenden Dörfer.'}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-[#C9C2B6]">
                        {availableLocations.map(d => (
                          <button 
                            key={d}
                            type="button"
                            onClick={() => { setActiveLocation(d); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                            className={`bg-transparent border-0 border-b border-[#E2DDD3] py-3 px-0 text-[15px] text-left cursor-pointer flex items-baseline justify-between gap-2 group transition-colors ${d === 'Winterberg' ? 'font-bold text-[#0F4C2E]' : 'font-medium text-[#1B211D]'}`}
                          >
                            <span className="group-hover:text-[#0F4C2E] group-hover:underline underline-offset-2">{d}</span>
                            <span className="text-[14.5px] text-[#707A73] tabular-nums font-normal">
                              {businesses.filter(b => extractLocation(b) === d).length}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Empfohlene Unternehmen */}
                  <div className="max-w-[1200px] mx-auto px-6 py-[64px]">
                    <div className="flex items-baseline justify-between gap-4 flex-wrap mb-7">
                      <h2 className="font-display text-[32px] font-bold m-0 leading-tight">
                        {lang === 'nl' ? 'Aanbevolen bedrijven' : 'Empfohlene Unternehmen'}
                      </h2>
                      <a 
                        href={getPath('/alle-unternehmen')} 
                        onClick={(e) => { 
                          e.preventDefault(); 
                          window.history.pushState(null, '', getPath('/alle-unternehmen')); 
                          resetToDirectory(); 
                          setActiveCategory('Alle');
                          setActiveLocation('Alle');
                          setSearchQuery('');
                          setIsAllMode(true); 
                          window.scrollTo({ top: 0, behavior: 'smooth' }); 
                        }} 
                        className="font-bold text-[14.5px] text-[#0F4C2E] underline decoration-[#F2761B] decoration-2 underline-offset-4 hover:text-[#D65F0C] transition-colors"
                      >
                        {lang === 'nl' ? `Bekijk alle ${businesses.length} →` : `Alle ${businesses.length} ansehen →`}
                      </a>
                    </div>
                    {(() => {
                      const featured = businesses.filter(b => b.isPremium).slice(0, 7);
                      const lead = featured[0];
                      const rest = featured.slice(1, 7);
                      const leadImg = lead ? (lead.headerImage || lead.uploadedImage || lead.imageLink || (Array.isArray(lead.gallery) && lead.gallery[0]) || null) : null;
                      return (
                        <>
                          {lead && (
                            <a
                              href={getPath(getBusinessPath(lead, lang))}
                              onClick={(e) => {
                                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                                  e.preventDefault();
                                  setSelectedBusiness(lead);
                                  window.history.pushState(null, '', getPath(getBusinessPath(lead, lang)));
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }
                              }}
                              className="group grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] bg-white border border-[#E2DDD3] hover:border-[#0F4C2E] mb-8 no-underline text-inherit transition-colors"
                            >
                              <div className="min-h-[260px] lg:min-h-[300px] overflow-hidden bg-[#F3F0EA]">
                                {leadImg ? (
                                  <img
                                    src={leadImg}
                                    alt={lead.name}
                                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                    loading="lazy"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-[#0F4C2E]" />
                                )}
                              </div>
                              <div className="p-6 sm:p-8 flex flex-col justify-center">
                                <div className="text-[14.5px] font-bold uppercase tracking-wider text-[#D65F0C] mb-2">
                                  {t(lead.category)}{lead.district ? ` · ${lead.district}` : ''}
                                </div>
                                <h3 className="font-display text-[26px] sm:text-[28px] font-bold text-[#1B211D] leading-tight mb-3 group-hover:text-[#0F4C2E] transition-colors">
                                  {lead.name}
                                </h3>
                                {lead.description && (
                                  <p className="text-[15px] text-[#525C55] leading-relaxed mb-5 line-clamp-4">
                                    {lead.description}
                                  </p>
                                )}
                                <div className="mt-auto pt-3.5 border-t border-[#E2DDD3] flex flex-wrap items-baseline justify-between gap-3 text-[14.5px] text-[#707A73]">
                                  <span>{lead.address || lead.district || 'Winterberg'}</span>
                                  <span className="font-bold text-[#0F4C2E] group-hover:underline underline-offset-2">
                                    {lang === 'nl' ? 'Profiel openen →' : 'Profil öffnen →'}
                                  </span>
                                </div>
                              </div>
                            </a>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {rest.map(b => (
                              <BusinessCard
                                key={b.id}
                                business={b}
                                lang={lang}
                                allBusinesses={businesses}
                                layout="default"
                                onClick={() => { 
                                  setSelectedBusiness(b); 
                                  window.history.pushState(null, '', getPath(getBusinessPath(b, lang)));
                                  window.scrollTo({ top: 0, behavior: 'smooth' }); 
                                }}
                              />
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* Vollflächiger CTA-Streifen */}
                  <div className="bg-[#0F4C2E] border-t-4 border-t-[#F2761B] text-white">
                    <div className="max-w-[1200px] mx-auto px-6 py-14 flex flex-col md:flex-row gap-8 items-center justify-between">
                      <div className="max-w-[52ch]">
                        <h2 className="font-display text-[32px] font-bold m-0 mb-2 leading-tight">{t("bannerMissingBusinessTitle")}</h2>
                        <p className="text-[16px] leading-[1.6] text-white/85 m-0">
                          {t("bannerMissingBusinessText")}
                        </p>
                      </div>
                      <div className="flex gap-3 flex-wrap shrink-0">
                        <button type="button" onClick={() => setIsSubmitMode(true)} className="bg-[#F2761B] text-white border-none rounded-sm px-6 py-3 text-[15px] font-bold cursor-pointer hover:bg-[#D65F0C] transition-colors">{t("bannerRegisterNow")}</button>
                        <button type="button" onClick={() => setIsPricingMode(true)} className="bg-transparent text-white border border-white/50 rounded-sm px-6 py-3 text-[15px] font-semibold cursor-pointer hover:border-white hover:bg-white/10 transition-colors">{t("bannerViewPricing")}</button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            ) : null}

            {/* List View Header */}
            {(!(!searchQuery && activeCategory === 'Alle' && activeLocation === 'Alle' && viewMode === 'list' && !isAllMode)) && (() => {
              const activeGroup = categories.find(c => c.name === activeCategory || c.subcategories.includes(activeCategory));
              const categoryHeader = getCategoryHeader(activeCategory, activeGroup?.name, designSettings?.categoryHeaders);

              return (
              <div className="w-full bg-[#0F4C2E] text-white relative overflow-hidden">
                {/* Hero Image (Geht bis an den rechten Rand und über die volle Höhe durch, damit der ShapeDivider das Bild am unteren Rand sauber abschrägt) */}
                {categoryHeader && (
                  <figure className="relative lg:absolute lg:right-0 lg:top-0 lg:bottom-0 w-full lg:w-[50%] xl:w-[47%] 2xl:w-[44%] h-36 sm:h-48 md:h-56 lg:h-full m-0 z-0 overflow-hidden pointer-events-none">
                    <img
                      src={categoryHeader.image}
                      alt={lang === 'nl' ? categoryHeader.imageAltNl : categoryHeader.imageAltDe}
                      width={1600}
                      height={1067}
                      fetchPriority="high"
                      decoding="async"
                      className="w-full h-full object-cover hero-category-mask"
                      style={{ objectPosition: categoryHeader.objectPosition || 'center' }}
                    />
                    <div className="absolute top-3 right-3 lg:top-4 lg:right-6 flex items-center gap-1.5 z-10 pointer-events-none flex-wrap justify-end">
                      {categoryHeader.isAiGenerated && (
                        <span className="text-[14px] leading-none font-semibold text-white/90 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10 flex items-center gap-1 shadow-xs">
                          <Sparkles className="w-2.5 h-2.5 text-[#F2761B]" />
                          {lang === 'nl' ? 'Afbeelding AI-gegenereerd' : 'Bild KI-generiert'}
                        </span>
                      )}
                      {categoryHeader.credit && (
                        <figcaption className="text-[14px] leading-none text-white/85 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-md shadow-xs">
                          {categoryHeader.credit}
                        </figcaption>
                      )}
                    </div>
                  </figure>
                )}

                <div className="max-w-[1180px] mx-auto px-4 sm:px-6 pt-4 sm:pt-8 lg:pt-16 pb-14 sm:pb-20 lg:pb-28 relative z-10">
                  <div className={`relative ${categoryHeader ? 'max-w-2xl xl:max-w-3xl' : ''}`}>
                    <div className="text-[14px] sm:text-[14.5px] text-white/75 mb-1.5 sm:mb-3 flex items-center gap-1.5 flex-wrap">
                      <a href={getPath('/')} onClick={(e) => { e.preventDefault(); window.history.pushState(null, '', getPath('/')); resetToDirectory(); }} className="text-white/80 hover:text-white transition-colors">Start</a>
                      <span>/</span>
                      {activeCategory !== 'Alle' && (
                        <>
                          <a 
                            href={getPath('/alle-unternehmen')} 
                            onClick={(e) => { 
                              e.preventDefault(); 
                              handleCategoryChange('Alle');
                              setSearchQuery('');
                            }} 
                            className="text-white/80 hover:text-white transition-colors"
                          >
                            {t("allCompanies")}
                          </a>
                          <span>/</span>
                        </>
                      )}
                      {activeGroup && activeGroup.name !== activeCategory && (
                        <>
                          <a 
                            href={getPath(`/${encodeURIComponent(activeGroup.name)}`)} 
                            onClick={(e) => { 
                              e.preventDefault(); 
                              handleCategoryChange(activeGroup.name);
                              setSearchQuery('');
                            }} 
                            className="text-white/80 hover:text-white transition-colors"
                          >
                            {t(activeGroup.name)}
                          </a>
                          <span>/</span>
                        </>
                      )}
                      {activeCategory === 'Alle' && activeLocation !== 'Alle' ? (
                        <>
                          <a 
                            href={getPath('/alle-unternehmen')} 
                            onClick={(e) => {
                              e.preventDefault();
                              setActiveLocation('Alle');
                              window.history.pushState(null, '', getPath('/alle-unternehmen'));
                            }} 
                            className="text-white/80 hover:text-white transition-colors"
                          >
                            {t("allCompanies")}
                          </a>
                          <span>/</span>
                          <span className="text-white font-medium">{activeLocation}</span>
                        </>
                      ) : (
                        <span className="text-white font-medium">{activeCategory === 'Alle' ? t("allCompanies") : t(activeCategory)}</span>
                      )}
                    </div>

                    <h1 className="font-display text-[26px] sm:text-[38px] md:text-[48px] font-bold m-0 mb-1.5 sm:mb-3 leading-tight tracking-tight">
                      {activeCategory === 'Alle' 
                        ? (activeLocation !== 'Alle'
                            ? (lang === 'nl' ? `Bedrijven in ${activeLocation}` : `Unternehmen in ${activeLocation}`)
                            : t("allCompanies")) 
                        : (categoryHeader && activeCategory === activeGroup?.name
                            ? (lang === 'nl' ? (categoryHeader.titleNl || t(activeCategory)) : (categoryHeader.titleDe || t(activeCategory)))
                            : t(activeCategory))}
                    </h1>

                    {/* Subtitle / Description */}
                    {activeCategory === 'Alle' && activeLocation !== 'Alle' ? (
                      <p className="text-xs sm:text-base md:text-[16.5px] text-white/90 leading-snug sm:leading-relaxed mb-3 sm:mb-6 max-w-2xl">
                        {lang === 'nl'
                          ? `Ontdek alle lokale bedrijven, vakmensen en dienstverleners in het Winterbergse stadsdeel ${activeLocation}.`
                          : `Entdecken Sie alle lokalen Betriebe, Handwerker und Dienstleister im Winterberger Ortsteil ${activeLocation}.`}
                      </p>
                    ) : categoryHeader ? (
                      <p className="text-xs sm:text-base md:text-[16.5px] text-white/90 leading-snug sm:leading-relaxed mb-3 sm:mb-6 max-w-2xl">
                        {lang === 'nl' ? categoryHeader.subtitleNl : categoryHeader.subtitleDe}
                      </p>
                    ) : null}

                    {/* Search Bar on Category Banner */}
                    <div className="bg-white rounded-sm overflow-hidden max-w-4xl my-3 text-[#1B211D] border border-black/10">
                      {/* Row 1: Generous Search Input & Search Action Button */}
                      <div className="p-2.5 sm:p-3 flex items-center gap-2">
                        <div className="flex items-center gap-2.5 sm:gap-3 w-full flex-1 min-w-0 px-2 sm:px-3 relative">
                          <Search className="w-5 h-5 text-[#0F4C2E]/70 shrink-0" />
                          <input 
                            placeholder={
                              activeCategory === 'Alle'
                                ? (lang === 'nl' ? 'Bedrijf, product of dienst zoeken (bijv. bakker, ski, hotel)...' : 'Unternehmen, Produkte oder Leistungen suchen (z. B. Bäcker, Ski, Hotel)...')
                                : (lang === 'nl' ? `In „${t(activeCategory)}“ zoeken (bijv. bedrijf of dienst)...` : `In „${activeCategory}“ nach Betrieb oder Leistung suchen...`)
                            }
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const resultsEl = document.getElementById('company-results-section');
                                if (resultsEl) resultsEl.scrollIntoView({ behavior: 'smooth' });
                              }
                            }}
                            className="border-none outline-none text-[15px] sm:text-base w-full py-1 text-gray-900 bg-transparent placeholder:text-gray-400"
                          />
                          {searchQuery && (
                            <button
                              type="button"
                              onClick={() => setSearchQuery('')}
                              className="text-gray-400 hover:text-gray-600 p-1 shrink-0 cursor-pointer"
                              title={lang === 'nl' ? 'Wissen' : 'Löschen'}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Search Action Button */}
                        <button
                          type="button"
                          onClick={() => {
                            const resultsEl = document.getElementById('company-results-section');
                            if (resultsEl) resultsEl.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="shrink-0 bg-[#F2761B] hover:bg-[#D65F0C] text-white rounded-lg px-5 sm:px-6 py-2.5 font-bold transition-all cursor-pointer shadow-sm text-[14.5px]"
                        >
                          {lang === 'nl' ? 'Zoeken' : 'Suchen'}
                        </button>
                      </div>

                      {/* Row 2: Secondary Filter Controls (Visually distinct filter tray) */}
                      <div className="bg-[#FAF8F5] border-t border-[#EAE5DC] px-3 py-2.5 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs sm:text-[14.5px]">
                        {/* Category / Subcategory Dropdown */}
                        <div className="flex items-center gap-2 w-full sm:flex-1 min-w-0">
                          <span className="text-[#3F4842] font-bold w-[62px] sm:w-auto shrink-0 text-[14px] sm:text-[14.5px]">
                            {lang === 'nl' ? 'Branche:' : 'Branche:'}
                          </span>
                          <select
                            value={activeCategory}
                            onChange={(e) => handleCategoryChange(e.target.value)}
                            className="flex-1 w-full border border-[#D5D0C5] rounded-md px-2.5 sm:px-3 py-1.5 text-[14.5px] sm:text-[14.5px] font-medium text-[#1B211D] bg-white hover:border-[#0F4C2E]/50 focus:outline-none focus:ring-2 focus:ring-[#F2761B]/20 cursor-pointer transition-colors shadow-2xs truncate"
                            title={lang === 'nl' ? 'Branche kiezen' : 'Branche wählen'}
                          >
                            <option value="Alle">{lang === 'nl' ? 'Alle categorieën' : 'Alle Kategorien'}</option>
                            {categories.map(c => (
                              <optgroup key={c.name} label={t(c.name)}>
                                <option value={c.name}>{lang === 'nl' ? `Alle in ${t(c.name)}` : `Alle in ${t(c.name)}`}</option>
                                {c.subcategories.map(sub => (
                                  <option key={sub} value={sub}>&nbsp;&nbsp;{t(sub)}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>

                        {/* Location Dropdown */}
                        <div className="flex items-center gap-2 w-full sm:flex-1 min-w-0">
                          <span className="text-[#3F4842] font-bold w-[62px] sm:w-auto shrink-0 text-[14px] sm:text-[14.5px]">
                            {lang === 'nl' ? 'Plaats:' : 'Ort:'}
                          </span>
                          <select
                            value={activeLocation}
                            onChange={(e) => {
                              const loc = e.target.value;
                              setActiveLocation(loc);
                              if (activeCategory === 'Alle') {
                                const url = loc !== 'Alle'
                                  ? buildLocalizedUrl({ view: 'all', location: loc }, lang)
                                  : getPath('/alle-unternehmen');
                                window.history.pushState(null, '', url);
                                setIsAllMode(true);
                              } else {
                                const basePath = `/${encodeURIComponent(categories.find(c => c.name === activeCategory || c.subcategories.includes(activeCategory))?.name || activeCategory)}${categories.some(c => c.subcategories.includes(activeCategory)) ? `/${encodeURIComponent(activeCategory)}` : ''}`;
                                const url = getPath(basePath);
                                window.history.pushState(null, '', loc !== 'Alle' ? `${url}?ort=${encodeURIComponent(loc)}` : url);
                              }
                            }}
                            className="flex-1 w-full border border-[#D5D0C5] rounded-md px-2.5 sm:px-3 py-1.5 text-[14.5px] sm:text-[14.5px] font-medium text-[#1B211D] bg-white hover:border-[#0F4C2E]/50 focus:outline-none focus:ring-2 focus:ring-[#F2761B]/20 cursor-pointer transition-colors shadow-2xs truncate"
                          >
                            <option value="Alle">{t("allTowns")}</option>
                            {availableLocations.map(d => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>

                        {/* Reset Filter Button if active */}
                        {(activeCategory !== 'Alle' || activeLocation !== 'Alle' || searchQuery) && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setActiveLocation('Alle');
                              if (activeCategory !== 'Alle') {
                                handleCategoryChange('Alle');
                              }
                            }}
                            className="text-[14px] text-[#5F6B63] hover:text-[#0F4C2E] font-medium underline transition-colors cursor-pointer shrink-0 self-end sm:self-center sm:ml-auto"
                          >
                            {lang === 'nl' ? 'Reset' : 'Filter zurücksetzen'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-3 mt-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <p className="m-0 text-[15px] sm:text-[16px] text-white/80">
                          {filteredBusinesses.length} {lang === 'nl' ? 'bedrijven gevonden' : 'Unternehmen gefunden'}
                          {activeCategory !== 'Alle' && <span className="text-white/60"> {lang === 'nl' ? `in ${t(activeCategory)}` : `in ${t(activeCategory)}`}</span>}
                        </p>
                        {activeCategory !== 'Alle' && (
                          <button
                            type="button"
                            onClick={() => handleCategoryChange('Alle')}
                            className="inline-flex items-center gap-1.5 text-[14px] bg-white/15 hover:bg-white/25 text-white px-3 py-1 rounded-sm transition-colors cursor-pointer border border-white/25"
                          >
                            <Building2 className="w-3 h-3 opacity-80" />
                            <span>
                              {searchQuery.trim() && globalMatchesCount > filteredBusinesses.length
                                ? (lang === 'nl' ? `In alle categorieën zoeken (${globalMatchesCount})` : `In allen Kategorien suchen (${globalMatchesCount} Treffer)`)
                                : (lang === 'nl' ? 'Alle categorieën bekijken' : 'Alle Kategorien anzeigen')}
                            </span>
                            <ArrowRight className="w-3 h-3 opacity-70" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setOnlySundayOpenFilter(!onlySundayOpenFilter)}
                          className={`inline-flex items-center gap-1.5 text-[14px] px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer border ${
                            onlySundayOpenFilter 
                              ? 'bg-amber-400 text-amber-950 border-amber-300 shadow-sm' 
                              : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
                          }`}
                          title={lang === 'nl' ? 'Toon alleen bedrijven die op zondag geopend zijn' : 'Nur Unternehmen anzeigen, die sonntags geöffnet haben'}
                        >
                          <Sun className="w-3.5 h-3.5" />
                          <span>{lang === 'nl' ? 'Zondag geopend' : 'Sonntags geöffnet'}</span>
                        </button>

                        <div className="flex bg-white/12 rounded-md p-1">
                          <button type="button" onClick={() => setViewMode('list')} className={`border-none rounded px-3 py-1.5 text-[14.5px] font-semibold cursor-pointer ${viewMode === 'list' ? 'bg-white text-[#1B211D]' : 'bg-transparent text-white hover:bg-white/10'}`}>{t("viewList")}</button>
                          <button type="button" onClick={() => setViewMode('map')} className={`border-none rounded px-3 py-1.5 text-[14.5px] font-semibold cursor-pointer ${viewMode === 'map' ? 'bg-white text-[#1B211D]' : 'bg-transparent text-white hover:bg-white/10'}`}>{t("viewMap")}</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <HeaderShapeDivider
                  style={getEffectiveDivider(activeCategory === 'Alle' ? 'allCompanies' : 'category', designSettings)}
                  color="transparent"
                  customDividers={designSettings.customDividers}
                />
              </div>
              );
            })()}

            <div className={`w-full max-w-[1400px] mx-auto px-4 md:px-6 pt-[28px] pb-[80px] flex flex-col lg:flex-row gap-[24px] xl:gap-[30px] items-start ${(!searchQuery && activeCategory === 'Alle' && activeLocation === 'Alle' && viewMode === 'list' && !isAllMode) ? 'hidden' : ''}`}>
            {/* Sidebar (Categories) */}
            <aside className="w-full lg:w-[250px] xl:w-[270px] shrink-0 mb-6 lg:mb-0 bg-white border border-[#EDE8E0] rounded-lg p-5 lg:sticky lg:top-[116px]">
              
              {/* Mobile Toggle Button */}
              <button 
                className="w-full lg:hidden flex items-center justify-between p-3 font-display font-bold text-sm bg-gray-50 rounded-md mb-4 cursor-pointer"
                onClick={() => setIsMobileSidebarFilterOpen(!isMobileSidebarFilterOpen)}
              >
                <span>{lang === 'nl' ? 'Filters & Categorieën' : 'Filter & Kategorien'}</span>
                {isMobileSidebarFilterOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div className={`${isMobileSidebarFilterOpen ? 'block' : 'hidden lg:block'}`}>
                <div className="font-display text-[14.5px] font-semibold tracking-[0.08em] uppercase text-[#8A928B] mb-[11px]">{lang === 'nl' ? 'Categorie' : 'Kategorie'}</div>
                <div className="flex flex-col gap-1 mb-[24px]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleCategoryChange('Alle');
                      if(isMobileSidebarFilterOpen) setIsMobileSidebarFilterOpen(false);
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className={`text-left border-none rounded-md px-3 py-2 text-[14.5px] cursor-pointer flex justify-between gap-2 transition-colors ${activeCategory === 'Alle' ? 'bg-[#0F4C2E] text-white font-semibold' : 'bg-transparent text-[#1B211D] font-medium hover:bg-[#F3F0EA]'}`}
                  >
                    <span className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 opacity-70" />
                      {t("allCompanies")}
                    </span>
                    <span className={activeCategory === 'Alle' ? 'text-white/70 text-[14.5px]' : 'text-[#8A928B] text-[14.5px]'}>
                      {initialBusinesses.filter(b => b.status !== 'pending' && !isBusinessDeactivated(b)).length}
                    </span>
                  </button>
                  {categories.map((group) => {
                    const count = initialBusinesses.filter(b => b.category === group.name).length;
                    const isActive = activeCategory === group.name || categories.find(c => c.name === group.name)?.subcategories.includes(activeCategory);
                    return (
                      <button
                        key={group.name}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          const url = getPath(`/${encodeURIComponent(group.name)}`);
                          window.history.pushState(null, '', activeLocation !== 'Alle' ? `${url}?ort=${encodeURIComponent(activeLocation)}` : url);
                          setActiveCategory(group.name);
                          setSearchQuery('');
                          setIsAllMode(false);
                          if(isMobileSidebarFilterOpen) setIsMobileSidebarFilterOpen(false);
                          window.scrollTo({top: 0, behavior: 'smooth'});
                        }}
                        className={`text-left border-none rounded-md px-3 py-2 text-[14.5px] cursor-pointer flex justify-between gap-2 transition-colors ${isActive ? 'bg-[#0F4C2E] text-white font-semibold' : 'bg-transparent text-[#1B211D] font-medium hover:bg-[#F3F0EA]'}`}
                      >
                        <span>{t(group.name)}</span>
                        <span className={isActive ? 'text-white/70 text-[14.5px]' : 'text-[#8A928B] text-[14.5px]'}>{count}</span>
                      </button>
                    )
                  })}
                </div>

                {(() => {
                  const activeGroup = categories.find(c => c.name === activeCategory || c.subcategories.includes(activeCategory));
                  if (activeGroup && activeGroup.subcategories.length > 0) {
                    return (
                      <>
                        <div className="font-display text-[14.5px] font-semibold tracking-[0.08em] uppercase text-[#8A928B] mb-[11px]">{lang === 'nl' ? 'Branche' : 'Branche'}</div>
                        <div className="flex gap-[7px] flex-wrap mb-[24px]">
                          {activeGroup.subcategories.map(sub => {
                            const isSubActive = activeCategory === sub;
                            return (
                              <button
                                key={sub}
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  const url = getPath(`/${encodeURIComponent(activeGroup.name)}/${encodeURIComponent(sub)}`);
                                  window.history.pushState(null, '', activeLocation !== 'Alle' ? `${url}?ort=${encodeURIComponent(activeLocation)}` : url);
                                  setActiveCategory(sub);
                                  setSearchQuery('');
                                  if(isMobileSidebarFilterOpen) setIsMobileSidebarFilterOpen(false);
                                  window.scrollTo({top: 0, behavior: 'smooth'});
                                }}
                                className={`border rounded-md px-3 py-1.5 text-[14.5px] font-medium cursor-pointer transition-colors ${isSubActive ? 'border-[#0F4C2E] bg-[#0F4C2E] text-white' : 'border-[#E7E2DA] bg-transparent text-[#1B211D] hover:border-[#0F4C2E]'}`}
                              >
                                {t(sub)}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    );
                  }
                  return null;
                })()}

                <div className="font-display text-[14.5px] font-semibold tracking-[0.08em] uppercase text-[#8A928B] mb-[11px]">{lang === 'nl' ? 'Dorp / Wijk' : 'Ortsteil'}</div>
                <div className="flex gap-[7px] flex-wrap mb-[24px]">
                  {['Alle', ...availableLocations].map(d => {
                    const isDistActive = activeLocation === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setActiveLocation(d);
                          if (activeCategory === 'Alle') {
                            const url = d !== 'Alle' 
                              ? buildLocalizedUrl({ view: 'all', location: d }, lang)
                              : getPath('/alle-unternehmen');
                            window.history.pushState(null, '', url);
                            setIsAllMode(true);
                          } else {
                            const basePath = `/${encodeURIComponent(categories.find(c => c.name === activeCategory || c.subcategories.includes(activeCategory))?.name || activeCategory)}${categories.some(c => c.subcategories.includes(activeCategory)) ? `/${encodeURIComponent(activeCategory)}` : ''}`;
                            const url = getPath(basePath);
                            window.history.pushState(null, '', d !== 'Alle' ? `${url}?ort=${encodeURIComponent(d)}` : url);
                          }
                          if(isMobileSidebarFilterOpen) setIsMobileSidebarFilterOpen(false);
                        }}
                        className={`border rounded-md px-3 py-1.5 text-[14.5px] font-medium cursor-pointer transition-colors ${isDistActive ? 'border-[#0F4C2E] bg-[#0F4C2E] text-white' : 'border-[#E7E2DA] bg-transparent text-[#1B211D] hover:border-[#0F4C2E]'}`}
                      >
                        {d === 'Alle' ? t("allTowns") : d}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                     window.history.pushState(null, '', getPath('/alle-unternehmen'));
                     setActiveCategory('Alle');
                     setActiveLocation('Alle');
                     setSearchQuery('');
                     setIsAllMode(true);
                     if(isMobileSidebarFilterOpen) setIsMobileSidebarFilterOpen(false);
                     window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="mt-6 w-full bg-transparent border border-[#E7E2DA] rounded-md p-2.5 text-[14px] font-medium cursor-pointer text-[#5F6B63] hover:border-[#0F4C2E] hover:text-[#0F4C2E] transition-colors"
                >
                  {lang === 'nl' ? 'Filters wissen' : 'Filter zurücksetzen'}
                </button>
              </div>
            </aside>


            {/* Main Area */}
            <div id="company-results-section" className="flex-1 min-w-0 w-full">

              {/* Search Bar & Sorting Controls – mobile: above banner */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 bg-white border border-[#EDE8E0] rounded-lg px-4 py-2.5 shadow-[0_2px_8px_rgba(27,33,29,0.03)] focus-within:border-[#0F4C2E] focus-within:shadow-[0_4px_12px_rgba(15,76,46,0.08)] transition-all">
                    <Search className="w-5 h-5 text-[#5F6B63] shrink-0" />
                    <input 
                      placeholder={
                        activeCategory === 'Alle'
                          ? (lang === 'nl' ? 'Zoek bedrijven, producten of diensten (bijv. schoenen, bakker, ski)...' : 'Unternehmen, Produkte oder Dienstleistungen suchen (z. B. Schuhe, Bäcker, Ski)…')
                          : (lang === 'nl' ? `In „${t(activeCategory)}" suchen...` : `In „${activeCategory}" nach Namen, Produkten oder Leistungen suchen…`)
                      } 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="border-none outline-none bg-transparent text-[15px] w-full text-[#1B211D] placeholder:text-[#8A928B]"
                    />
                    {activeCategory !== 'Alle' && (
                      <button
                        type="button"
                        onClick={() => handleCategoryChange('Alle')}
                        className="shrink-0 text-xs font-semibold bg-[#EDE9E1] hover:bg-[#E2DDD3] text-[#0F4C2E] px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
                        title={lang === 'nl' ? 'In alle categorieën zoeken' : 'In allen Kategorien suchen'}
                      >
                        <span>{t(activeCategory)}</span>
                        <X className="w-3 h-3 opacity-60 hover:opacity-100" />
                      </button>
                    )}
                    {searchQuery && (
                      <button 
                        type="button" 
                        onClick={() => setSearchQuery('')}
                        className="text-[#8A928B] hover:text-[#1B211D] p-1 rounded hover:bg-[#F3F0EA] transition-colors cursor-pointer"
                        title={lang === 'nl' ? 'Zoekopdracht wissen' : 'Suche zurücksetzen'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sorting Select Dropdown */}
                <div className="flex items-center gap-2 bg-white border border-[#EDE8E0] rounded-lg px-3.5 py-2.5 shrink-0 shadow-2xs">
                  <ArrowUpDown className="w-4 h-4 text-[#0F4C2E] shrink-0" />
                  <span className="text-xs font-bold text-[#5F6B63] hidden md:inline">{t("sortBy")}:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent border-none text-[14.5px] font-semibold text-[#1B211D] focus:outline-none cursor-pointer pr-1"
                  >
                    <option value="featured">{t("sortFeatured")}</option>
                    <option value="rating">{t("sortRating")}</option>
                    <option value="reviews_count">{t("sortReviewsCount")}</option>
                    <option value="name_asc">{t("sortNameAsc")}</option>
                    <option value="name_desc">{t("sortNameDesc")}</option>
                  </select>
                </div>
              </div>

              {/* Cross-category search banner */}
              {searchQuery.trim() && activeCategory !== 'Alle' && globalMatchesCount > filteredBusinesses.length && (
                <div className="mb-4 p-3 bg-[#E8F3ED] border border-[#0F4C2E]/20 rounded-lg flex items-center justify-between gap-3 text-sm text-[#0F4C2E] flex-wrap">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#F2761B] shrink-0" />
                    <span>
                      {lang === 'nl' 
                        ? `Er zijn ${globalMatchesCount} passende resultaten gevonden in alle categorieën.` 
                        : `Insgesamt ${globalMatchesCount} passende Treffer in anderen Kategorien gefunden.`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('Alle')}
                    className="font-bold text-[#0F4C2E] hover:text-[#155D38] underline cursor-pointer flex items-center gap-1"
                  >
                    <span>{lang === 'nl' ? 'In alle categorieën tonen' : 'In allen Kategorien anzeigen'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Mobile Sponsor Banner – below search/sort, always visible */}
              <div className="block lg:hidden mb-5 space-y-3">
                <SkyscraperBanner 
                  banners={ads} 
                  activeCategory={activeCategory} 
                  onInquire={(cat) => {
                    setInquiryCategory(cat || activeCategory);
                    setIsAdInquiryOpen(true);
                  }} 
                  isMobile={true} 
                />

                {(activeCategory === 'Tankstellen' || activeCategory === 'Mobilität & KFZ' || activeCategory === 'Einzelhandel') && (
                  <div className="w-full bg-gradient-to-r from-[#0F4C2E] to-[#0A3620] text-white rounded-xl p-4 flex items-center justify-between gap-3 shadow-md border border-[#0F4C2E]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-sm text-white border border-white/20 flex items-center justify-center font-bold shrink-0">
                        <Fuel className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-white block leading-tight">
                            {lang === 'nl' ? 'Actuele brandstofprijzen' : 'Aktuelle Spritpreise'}
                          </span>
                          <span className="text-[14px] bg-emerald-400/25 text-emerald-200 font-bold px-1.5 py-0.2 rounded border border-emerald-300/30 inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {lang === 'nl' ? 'Live data' : 'Live-Preise'}
                          </span>
                        </div>
                        <span className="text-[14.5px] text-emerald-100/80 block mt-0.5">
                          {lang === 'nl' ? 'Live tankstations & calculator' : 'Live Diesel, E10 & E5 vergleichen'}
                        </span>
                      </div>
                    </div>
                    <a
                      href={getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise')}
                      onClick={(e) => {
                        e.preventDefault();
                        resetToDirectory();
                        setIsFuelPricesMode(true);
                        window.history.pushState(null, '', getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise'));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1 bg-[#F2761B] hover:bg-[#D65F0C] text-white px-3.5 py-2 rounded-lg font-bold text-xs shrink-0 no-underline shadow-sm"
                    >
                      <span>{lang === 'nl' ? 'Bekijken →' : 'Ansehen →'}</span>
                    </a>
                  </div>
                )}

                {(activeCategory === 'Apotheken' || activeCategory === 'Ärzte & Praxen' || activeCategory === 'Zahnärzte' || activeCategory === 'Gesundheit & Medizin') && (
                  <div className="w-full bg-gradient-to-r from-[#991B1B] to-[#5C0F0F] text-white rounded-xl p-4 flex items-center justify-between gap-3 shadow-md border border-red-700">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-sm text-white border border-white/20 flex items-center justify-center font-bold shrink-0">
                        <Siren className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-white block leading-tight">
                            {lang === 'nl' ? 'Nooddiensten' : 'Notdienste & Notruf'}
                          </span>
                          <span className="text-[14px] bg-red-400/30 text-red-200 font-bold px-1.5 py-0.2 rounded border border-red-300/30">
                            24/7 Live
                          </span>
                        </div>
                        <span className="text-[14.5px] text-red-100/90 block mt-0.5">
                          {lang === 'nl' ? 'Apotheek-spoeddienst & ziekenhuizen' : 'Apotheken-Notdienst, Notaufnahmen & 112'}
                        </span>
                      </div>
                    </div>
                    <a
                      href={getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste')}
                      onClick={(e) => {
                        e.preventDefault();
                        resetToDirectory();
                        setIsEmergencyMode(true);
                        window.history.pushState(null, '', getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste'));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1 bg-white text-red-700 hover:bg-red-50 px-3.5 py-2 rounded-lg font-bold text-xs shrink-0 no-underline shadow-sm"
                    >
                      <span>{lang === 'nl' ? 'Bekijken →' : 'Ansehen →'}</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Directory Grid or Map */}
              {isLoading ? (
                <div className={`py-20 text-center ${theme.textMuted}`}>{t("loading")}</div>
              ) : viewMode === 'map' ? (
                <DirectoryMap businesses={filteredBusinesses} onSelectBusiness={(bus) => {
                  window.history.pushState(null, '', getPath(getBusinessPath(bus, lang)));
                  setSelectedBusiness(bus);
                }} />
              ) : (
                <>
                {searchQuery && (
                  <div className="mb-4 bg-[#E8F1EB] border border-[#C5DCCE] rounded-lg p-3.5 flex items-center justify-between gap-3 text-[14px]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[#0F4C2E] font-semibold flex items-center gap-1.5">
                        {parseSearchQuery(searchQuery).isNaturalLanguage && <Sparkles className="w-4 h-4 text-[#F2761B] shrink-0" />}
                        {t("searchResultsFor")}: <strong>„{searchQuery}“</strong>
                      </span>
                      <span className="text-[#5F6B63] text-xs">
                        ({filteredBusinesses.length} {filteredBusinesses.length === 1 ? (lang === 'nl' ? 'bedrijf' : 'Unternehmen') : (lang === 'nl' ? 'bedrijven' : 'Unternehmen')} {lang === 'nl' ? 'gevonden via AI- en profielzoekopdracht' : 'in Volltext- und KI-Suche gefunden'})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-[#0F4C2E] hover:underline font-bold text-xs shrink-0 cursor-pointer"
                    >
                      {t("resetSearch")} ✕
                    </button>
                  </div>
                )}

                <motion.div 
                  key={`${activeCategory}-${activeLocation}-${searchQuery}-${sortBy}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  {filteredBusinesses.length > 0 ? (
                    filteredBusinesses.map((bus) => (
                      <BusinessCard
                        key={bus.id}
                        business={bus}
                        lang={lang}
                        allBusinesses={businesses}
                        searchQuery={searchQuery}
                        layout={designSettings?.cardLayout}
                        onClick={(e) => {
                          e.preventDefault();
                          window.history.pushState(null, '', getPath(getBusinessPath(bus, lang)));
                          setSearchQuery(bus.name);
                          setSelectedBusiness(bus);
                        }}
                      />
                    ))
                  ) : (
                    <div className={`col-span-full py-16 text-center border-dashed border-2 ${activeThemeKey === 'modern' ? 'rounded-none' : 'rounded-lg'} ${theme.cardBorder} ${theme.textMuted}`}>
                      <p className="text-lg font-medium">{t("noBusinessesFound")}</p>
                      <p className="text-sm mt-1">{t("adjustSearchCriteria")}</p>
                      {activeCategory !== 'Alle' && (
                        <div className="mt-5">
                          <button
                            type="button"
                            onClick={() => handleCategoryChange('Alle')}
                            className="inline-flex items-center gap-2 bg-[#0F4C2E] hover:bg-[#155D38] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
                          >
                            <Search className="w-4 h-4" />
                            <span>
                              {globalMatchesCount > 0 
                                ? (lang === 'nl' ? `In alle categorieën zoeken (${globalMatchesCount} gevonden)` : `In allen Kategorien nach „${searchQuery}“ suchen (${globalMatchesCount} Treffer)`)
                                : (lang === 'nl' ? 'Alle bedrijven bekijken' : 'Alle Unternehmen anzeigen')}
                            </span>
                            <ArrowRight className="w-4 h-4 ml-0.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
                
                {/* SEO Text Footer */}
                {(() => {
                  const seoData = getSeoContent(activeCategory, activeLocation, filteredBusinesses.length);
                  return (
                    <section className="mt-[34px] bg-white border border-[#EDE8E0] rounded-lg p-8">
                      <h2 className="font-display text-[26px] font-bold m-0 mb-[14px]">
                        {seoData.introTitle}
                      </h2>
                      <div className="text-[16px] leading-[1.75] text-[#4A544D] max-w-[78ch] mb-8">
                        {seoData.introText}
                      </div>
                      
                      {/* FAQ Section */}
                      {seoData.faqs.length > 0 && (
                        <div className="mt-8 border-t border-[#F3F0EA] pt-8">
                          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "FAQPage",
                            "mainEntity": seoData.faqs.map(faq => ({
                              "@type": "Question",
                              "name": faq.question,
                              "acceptedAnswer": {
                                "@type": "Answer",
                                "text": faq.answer
                              }
                            }))
                          })}} />
                          <h3 className="font-display text-[20px] font-bold mb-[18px]">Häufig gestellte Fragen (FAQ)</h3>
                          <div className="grid gap-[12px]">
                            {seoData.faqs.map((faq, idx) => (
                              <details key={idx} className="bg-[#FAF8F5] border border-[#EDE8E0] rounded-md overflow-hidden group">
                                <summary className="font-semibold text-[15.5px] p-[18px] cursor-pointer flex justify-between items-center outline-none">
                                  {faq.question}
                                  <span className="text-[#0F4C2E] group-open:rotate-180 transition-transform duration-200">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                                  </span>
                                </summary>
                                <div className="px-[18px] pb-[20px] pt-0 text-[15px] text-[#4A544D] leading-relaxed">
                                  {faq.answer}
                                </div>
                              </details>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Aktuelle Öffnungszeiten */}
                      <div className="mt-10 border-t border-[#F3F0EA] pt-8">
                        <h2 className="font-display text-[22px] font-bold mb-[18px]">
                          {(() => {
                            const plurals: Record<string, string> = {
                              'Heizungstechnik': 'Heizungstechniker',
                              'Friseur': 'Friseure',
                              'Restaurant': 'Restaurants',
                              'Supermarkt': 'Supermärkte',
                              'Bekleidung': 'Bekleidungsgeschäfte',
                              'Bürobedarf': 'Bürobedarfsgeschäfte',
                              'Dienstleistungen': 'Dienstleister',
                              'Einzelhandel': 'Einzelhandelsgeschäfte',
                              'Handwerk': 'Handwerksbetriebe',
                              'Gastronomie': 'Gastronomiebetriebe',
                            };
                            const catName = activeCategory !== 'Alle' ? (plurals[activeCategory] || activeCategory) : 'Unternehmen';
                            const locName = activeLocation !== 'Alle' ? 'in ' + activeLocation : 'in Winterberg und Umgebung';
                            return `Welche ${catName} ${locName} haben aktuell geöffnet?`;
                          })()}
                        </h2>
                        {(() => {
                          const currentlyOpenBusinesses = filteredBusinesses.filter(bus => canDisplayOpeningHours(bus) && bus.openingHours && isOpenNow(bus.openingHours, t).isOpen);
                          return currentlyOpenBusinesses.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                              {currentlyOpenBusinesses.map(bus => (
                                <div 
                                  key={bus.id} 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    window.history.pushState(null, '', getPath(getBusinessPath(bus, lang)));
                                    setSearchQuery(bus.name);
                                    setSelectedBusiness(bus);
                                    window.scrollTo(0,0);
                                  }}
                                  className="bg-[#FAF8F5] border border-[#EDE8E0] rounded-md p-4 cursor-pointer hover:border-[#0F4C2E] transition-colors flex flex-col justify-between"
                                >
                                  <div>
                                    <div className="font-semibold text-[#1B211D] text-[15.5px] mb-1 leading-tight">{bus.name}</div>
                                    <div className="text-[14.5px] text-[#5F6B63]">{extractLocation(bus)}</div>
                                  </div>
                                  <div className="mt-3">
                                    <span className="inline-flex items-center gap-1.5 bg-[#E8F1EB] text-[#0F4C2E] px-2.5 py-1 rounded-md text-[14px] font-semibold">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#0F4C2E]"></span>
                                      Jetzt geöffnet
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[15px] text-[#5F6B63] mb-6">
                              {(() => {
                                const plurals: Record<string, string> = {
                                  'Heizungstechnik': 'Heizungstechniker',
                                  'Friseur': 'Friseure',
                                  'Restaurant': 'Restaurants',
                                  'Supermarkt': 'Supermärkte',
                                  'Bekleidung': 'Bekleidungsgeschäfte',
                                  'Bürobedarf': 'Bürobedarfsgeschäfte',
                                  'Dienstleistungen': 'Dienstleister',
                                  'Einzelhandel': 'Einzelhandelsgeschäfte',
                                  'Handwerk': 'Handwerksbetriebe',
                                  'Gastronomie': 'Gastronomiebetriebe',
                                };
                                const catName = activeCategory !== 'Alle' ? (plurals[activeCategory] || activeCategory) : 'Unternehmen';
                                return `Aktuell sind leider keine ${catName} geöffnet oder es wurden noch keine Öffnungszeiten hinterlegt.`;
                              })()}
                            </div>
                          );
                        })()}
                        
                        <div className="bg-[#FFF1E4] border border-[#FADBD5] rounded-md p-5 flex flex-col sm:flex-row items-center gap-4 justify-between mt-4">
                          <div className="text-[14px] text-[#4A544D]">
                            <strong className="text-[#D65F0C] block mb-1">Für Unternehmer</strong>
                            Für die Darstellung von Öffnungszeiten ist ein Premium-Eintrag notwendig.
                          </div>
                          <button 
                            type="button" 
                            onClick={() => { setIsSubmitMode(true); window.scrollTo(0,0); }}
                            className="whitespace-nowrap bg-[#F2761B] text-white border-none rounded-md px-5 py-2.5 text-[14px] font-semibold cursor-pointer hover:bg-[#D65F0C] transition-colors"
                          >
                            Jetzt abschließen
                          </button>
                        </div>
                      </div>

                      <div className="mt-[32px] pt-[20px] border-t border-[#F3F0EA] flex gap-[14px] items-center flex-wrap">
                        <span className="text-[15px] text-[#4A544D]">Ihr Betrieb fehlt in dieser Kategorie?</span>
                        <button type="button" onClick={() => { setIsSubmitMode(true); window.scrollTo(0,0); }} className="bg-[#F2761B] text-white border-none rounded-md px-5 py-2.5 text-[14.5px] font-semibold cursor-pointer hover:bg-[#D65F0C] transition-colors">
                          Kostenlos eintragen
                        </button>
                      </div>
                    </section>
                  );
                })()}
                </>
              )}
            </div>

            {/* Desktop Sticky Right Skyscraper Banner */}
            <div className="hidden lg:block shrink-0 sticky top-[100px] self-start z-20 space-y-4">
              <SkyscraperBanner 
                banners={ads} 
                activeCategory={activeCategory} 
                onInquire={(cat) => {
                  setInquiryCategory(cat || activeCategory);
                  setIsAdInquiryOpen(true);
                }} 
              />

              {/* Special Spritpreise CTA Card under advertisement */}
              {(activeCategory === 'Tankstellen' || activeCategory === 'Mobilität & KFZ' || activeCategory === 'Einzelhandel') && (
                <div className="w-full bg-[#0F4C2E] text-white p-5 border-t-[3px] border-t-[#F2761B] flex flex-col gap-3">
                  <div className="text-[14.5px] font-bold tracking-wider uppercase text-[#FFB37A]">
                    {lang === 'nl' ? 'Live data' : 'Live-Preise'}
                  </div>
                  <h4 className="font-display font-bold text-[18px] text-white m-0 leading-snug">
                    {lang === 'nl' ? 'Actuele brandstofprijzen' : 'Aktuelle Spritpreise'}
                  </h4>
                  <p className="text-[14.5px] text-white/80 m-0 leading-relaxed">
                    {lang === 'nl'
                      ? 'Live prijzen van alle tankstations in Winterberg vergelijken.'
                      : 'Live Diesel-, E10- & E5-Preise in Winterberg vergleichen.'}
                  </p>
                  <a
                    href={getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise')}
                    onClick={(e) => {
                      e.preventDefault();
                      resetToDirectory();
                      setIsFuelPricesMode(true);
                      window.history.pushState(null, '', getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise'));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full inline-flex items-center justify-center bg-[#F2761B] hover:bg-[#D65F0C] text-white py-2.5 px-4 rounded-sm font-bold text-[14.5px] transition-colors cursor-pointer no-underline mt-1"
                  >
                    {lang === 'nl' ? 'Brandstofprijzen bekijken →' : 'Spritpreise ansehen →'}
                  </a>
                </div>
              )}

              {/* Special Notdienste CTA Card under advertisement */}
              {(activeCategory === 'Apotheken' || activeCategory === 'Ärzte & Praxen' || activeCategory === 'Zahnärzte' || activeCategory === 'Gesundheit & Medizin') && (
                <div className="w-full bg-[#7F1D1D] text-white p-5 border-t-[3px] border-t-white/80 flex flex-col gap-3">
                  <div className="text-[14.5px] font-bold tracking-wider uppercase text-red-200">
                    {lang === 'nl' ? '24/7 Spoedhulp' : '24/7 Notfall-Auskunft'}
                  </div>
                  <h4 className="font-display font-bold text-[18px] text-white m-0 leading-snug">
                    {lang === 'nl' ? 'Nooddiensten & Notfall' : 'Notdienste & Notfallnummern'}
                  </h4>
                  <p className="text-[14.5px] text-red-100/85 m-0 leading-relaxed">
                    {lang === 'nl'
                      ? 'Actuele apotheek-spoeddienst, ziekenhuizen en 112 leidraad.'
                      : 'Tagesaktueller Apotheken-Notdienst, Notaufnahmen & Notruf-Leitfaden.'}
                  </p>
                  <a
                    href={getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste')}
                    onClick={(e) => {
                      e.preventDefault();
                      resetToDirectory();
                      setIsEmergencyMode(true);
                      window.history.pushState(null, '', getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste'));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full inline-flex items-center justify-center bg-white hover:bg-red-50 text-red-800 py-2.5 px-4 rounded-sm font-bold text-[14.5px] transition-colors cursor-pointer no-underline mt-1"
                  >
                    {lang === 'nl' ? 'Nooddiensten openen →' : 'Notdienste ansehen →'}
                  </a>
                </div>
              )}
            </div>
            </div>

          </>
        )}
        </Suspense>
        </ErrorBoundary>
      </main>

      {/* Mobile Full Screen Menu */}
      {isMobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-[99999] bg-[#FAF8F5] overflow-y-auto flex flex-col shadow-2xl">
          {/* Mobile Header (inside full screen menu) */}
          <div className="flex items-center justify-between p-4 border-b border-[#E7E2DA] sticky top-0 bg-[#FAF8F5] z-10 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="font-display text-[17px] font-extrabold tracking-wider text-[#0F4C2E]">WINTERBERG</span>
              <span className="text-xs text-[#0F4C2E] font-bold bg-[#E8F1EB] px-2 py-0.5 rounded-full">
                {lang === 'nl' ? 'Menu' : 'Menü'}
              </span>
            </div>
            <button 
              type="button"
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-2 transition-colors bg-white hover:bg-gray-100 border border-[#EDE8E0] rounded-full text-[#1B211D] shadow-xs cursor-pointer"
              aria-label="Menü schließen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 flex flex-col gap-4">
            {/* Mobile Language Switcher */}
            <div className="flex items-center justify-between p-3 bg-white border border-[#EDE8E0] rounded-xl shadow-xs">
              <span className="text-sm font-semibold text-[#1B211D] flex items-center gap-2">
                <span>🌐</span>
                <span>{t("language")}:</span>
              </span>
              <div className="flex items-center bg-[#F3F0EA] p-1 rounded-full border border-[#E7E2DA] gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    switchLanguage('de');
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-9 h-9 rounded-full text-[20px] flex items-center justify-center transition-all cursor-pointer ${
                    lang === 'de' ? 'bg-white shadow-sm ring-1 ring-black/10 scale-105' : 'opacity-40 hover:opacity-100'
                  }`}
                  title="Deutsch"
                  aria-label="Deutsch"
                >
                  <GermanFlag className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchLanguage('nl');
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-9 h-9 rounded-full text-[20px] flex items-center justify-center transition-all cursor-pointer ${
                    lang === 'nl' ? 'bg-white shadow-sm ring-1 ring-black/10 scale-105' : 'opacity-40 hover:opacity-100'
                  }`}
                  title="Nederlands"
                  aria-label="Nederlands"
                >
                  <DutchFlag className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Navigation Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={getPath("/alle-unternehmen")}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath('/alle-unternehmen'));
                  setActiveCategory('Alle');
                  setActiveLocation('Alle');
                  setSearchQuery('');
                  resetToDirectory();
                  setIsAllMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#EDE8E0] font-display font-bold text-sm text-[#1B211D] hover:border-[#0F4C2E] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-[#FAF8F5] text-[#0F4C2E] flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <span>{lang === 'nl' ? 'Alle bedrijven' : 'Alle Betriebe'}</span>
              </a>

              <a
                href={getPath("/die-besten")}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath('/die-besten'));
                  resetToDirectory();
                  setBestOfCategory('Alle');
                  setBestOfSubcategory(undefined);
                  setIsBestOfMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#EDE8E0] hover:border-[#F2761B] font-display font-bold text-sm text-[#1B211D] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-amber-50 text-[#F2761B] flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <span>{lang === 'nl' ? 'Bestenlijsten' : 'Bestenlisten'}</span>
              </a>

              <a
                href={getPath(lang === 'nl' ? '/themas/nieuwe-openingen-in-winterberg' : '/themen/neueroeffnungen-in-winterberg')}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/nieuwe-openingen-in-winterberg' : '/themen/neueroeffnungen-in-winterberg'));
                  resetToDirectory();
                  setIsOpeningsThemeMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#EDE8E0] hover:border-purple-600 font-display font-bold text-sm text-[#1B211D] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" />
                </div>
                <span>{lang === 'nl' ? 'Nieuwe openingen' : 'Neueröffnungen in Winterberg'}</span>
              </a>

              <a
                href={getPath(lang === 'nl' ? '/themas/kerstborrel-winterberg-2026' : '/themen/weihnachtsfeier-in-winterberg-2026')}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/kerstborrel-winterberg-2026' : '/themen/weihnachtsfeier-in-winterberg-2026'));
                  resetToDirectory();
                  setIsChristmasThemeMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#EDE8E0] hover:border-[#8B1E22] font-display font-bold text-sm text-[#1B211D] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-red-50 text-[#8B1E22] flex items-center justify-center shrink-0">
                  <TreePine className="w-4 h-4" />
                </div>
                <span>{lang === 'nl' ? 'Kerstborrel 2026' : 'Weihnachtsfeier in Winterberg 2026'}</span>
              </a>

              <a
                href={getPath(lang === 'nl' ? '/themas/oud-en-nieuw-vieren-winterberg-2026' : '/themen/silvester-feiern-in-winterberg-2026')}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/oud-en-nieuw-vieren-winterberg-2026' : '/themen/silvester-feiern-in-winterberg-2026'));
                  resetToDirectory();
                  setIsSilvesterThemeMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#EDE8E0] hover:border-amber-500 font-display font-bold text-sm text-[#1B211D] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <PartyPopper className="w-4 h-4" />
                </div>
                <span>{lang === 'nl' ? 'Oud en Nieuw vieren 2026' : 'Silvester feiern in Winterberg 2026'}</span>
              </a>

              <a
                href={getPath("/jobs")}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath('/jobs'));
                  resetToDirectory();
                  setIsJobsMode(true);
                  setJobsCategory(null);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3.5 rounded-lg bg-white border border-[#EDE8E0] font-display font-bold text-sm text-[#1B211D] hover:border-[#0F4C2E] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <span>Jobs & Karriere</span>
              </a>

              <a
                href={getPath(lang === 'nl' ? "/evenementen" : "/events")}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath(lang === 'nl' ? '/evenementen' : '/events'));
                  resetToDirectory();
                  setIsEventsMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3.5 rounded-lg bg-white border border-[#EDE8E0] font-display font-bold text-sm text-[#1B211D] hover:border-[#0F4C2E] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-purple-50 text-purple-800 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <span>{lang === 'nl' ? 'Evenementen' : 'Events'}</span>
              </a>

              <a
                href={getPath("/news")}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath('/news'));
                  resetToDirectory();
                  setIsNewsMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3.5 rounded-lg bg-white border border-[#EDE8E0] font-display font-bold text-sm text-[#1B211D] hover:border-[#0F4C2E] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <span>News</span>
              </a>

              <a
                href={getPath("/auftragsboerse")}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath('/auftragsboerse'));
                  resetToDirectory();
                  setIsAuftraegeMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3.5 rounded-lg bg-white border border-[#EDE8E0] font-display font-bold text-sm text-[#0F4C2E] hover:border-[#0F4C2E] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-[#0F4C2E] text-white flex items-center justify-center shrink-0">
                  <Hammer className="w-4 h-4 text-white" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span>{lang === 'nl' ? 'Opdrachten' : 'Auftragsbörse'}</span>
                  </div>
                  <span className="text-[14px] text-[#5F6B63] font-normal">Handwerk & Bau</span>
                </div>
              </a>

              <a
                href={getPath('/themen/skifahren-in-winterberg')}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath('/themen/skifahren-in-winterberg'));
                  resetToDirectory();
                  setIsSkiThemeMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3.5 rounded-lg bg-white border border-[#EDE8E0] font-display font-bold text-sm text-[#1B211D] hover:border-[#0F4C2E] transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
                  <Snowflake className="w-4 h-4 text-cyan-600" />
                </div>
                <span>{lang === 'nl' ? 'Skiën in Winterberg' : 'Skifahren in Winterberg'}</span>
              </a>

              <a
                href={getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste')}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste'));
                  resetToDirectory();
                  setIsEmergencyMode(true);
                  setIsMobileNavOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 font-display font-bold text-sm text-red-950 hover:border-red-500 transition-all shadow-xs"
              >
                <div className="w-8 h-8 rounded-md bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Siren className="w-4 h-4" />
                </div>
                <span>{lang === 'nl' ? 'Nooddiensten' : 'Notdienste'}</span>
              </a>
            </div>

            <div className="font-display text-xs font-bold uppercase tracking-[0.1em] text-[#8A928B] px-1 mt-2">
              Branchen & Kategorien
            </div>

            <nav className="flex flex-col gap-1.5">
              {categories.map((group) => {
                const isExpanded = expandedGroups.includes(group.name);
                const count = businesses.filter(b => b.category === group.name).length;
                return (
                  <div key={t(group.name)} className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={getPath(`/${encodeURIComponent(group.name)}`)}
                        onClick={(e) => {
                          e.preventDefault();
                          window.history.pushState(null, '', getPath(`/${encodeURIComponent(group.name)}`));
                          setActiveCategory(group.name);
                          resetToDirectory();
                          if (!isExpanded) {
                            setExpandedGroups(prev => [...prev, group.name]);
                          }
                          setIsMobileNavOpen(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex-1 flex items-center justify-between px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                          activeCategory === group.name ? 'bg-[#0F4C2E] text-white font-semibold' : 'bg-white text-[#1B211D] border border-[#EDE8E0]'
                        }`}
                      >
                        <span>{t(group.name)}</span>
                        <span className={`text-[14.5px] font-bold px-2 py-0.5 rounded ${activeCategory === group.name ? 'bg-white/20 text-white' : 'bg-[#FAF8F5] text-[#5F6B63]'}`}>
                          {count}
                        </span>
                      </a>
                      {group.subcategories.length > 0 && (
                        <button
                          onClick={() => {
                            setExpandedGroups(prev =>
                              isExpanded ? prev.filter(g => g !== group.name) : [...prev, group.name]
                            );
                          }}
                          className="p-3 flex items-center justify-center transition-colors text-[#8A928B] hover:text-black rounded-md bg-white border border-[#EDE8E0]"
                          aria-label="Unterkategorien anzeigen"
                        >
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                    {isExpanded && group.subcategories.length > 0 && (
                      <div className="flex flex-col gap-1 ml-3 border-l-2 border-[#0F4C2E]/20 pl-2.5 my-1">
                        {group.subcategories.map((sub) => (
                          <a
                            key={sub}
                            href={getPath(`/${encodeURIComponent(group.name)}/${encodeURIComponent(sub)}`)}
                            onClick={(e) => {
                              e.preventDefault();
                              window.history.pushState(null, '', getPath(`/${encodeURIComponent(group.name)}/${encodeURIComponent(sub)}`));
                              setActiveCategory(sub);
                              resetToDirectory();
                              setIsMobileNavOpen(false);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`block w-full text-left px-3 py-2 text-[14.5px] font-medium rounded-md transition-colors ${
                              activeCategory === sub ? 'bg-[#0F4C2E] text-white' : 'text-[#5F6B63] hover:bg-black/5'
                            }`}
                          >
                            {sub}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto p-4 pt-4 border-t border-[#EDE8E0] bg-white flex flex-col gap-2.5">
            <button 
              type="button"
              onClick={() => {
                resetToDirectory();
                window.history.pushState(null, '', getPath('/eintragen'));
                setIsSubmitMode(true);
                setIsMobileNavOpen(false);
                window.scrollTo(0, 0);
              }}
              className="w-full py-3 px-4 font-bold text-sm text-center flex items-center justify-center gap-2 bg-[#F2761B] hover:bg-[#D65F0C] text-white rounded-md shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> {t("createEntry")}
            </button>
            <button 
              type="button"
              onClick={() => {
                setIsMobileNavOpen(false);
                window.dispatchEvent(new CustomEvent('open-pwa-install'));
              }}
              className="w-full py-3 px-4 font-bold text-sm text-center flex items-center justify-center gap-2 bg-[#0F4C2E] hover:bg-[#06301C] text-white rounded-md shadow-sm transition-colors cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-[#FCD34D]" /> {lang === 'nl' ? 'Winterberg App installeren' : 'Winterberg App installieren'}
            </button>
            <ShareButton 
              lang={lang} 
              variant="drawer-button" 
            />
            <button 
              type="button"
              onClick={() => {
                resetToDirectory();
                setIsAdminMode(true);
                setIsMobileNavOpen(false);
                window.scrollTo(0, 0);
              }}
              className="w-full py-3 px-4 font-bold text-sm text-center flex items-center justify-center gap-2 bg-white text-[#1B211D] border border-[#EDE8E0] hover:border-[#0F4C2E] rounded-md transition-colors cursor-pointer"
            >
              {currentUser ? (
                <>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center bg-[#F2761B] text-white text-[14px]">
                    {currentUser.email ? currentUser.email.substring(0, 2).toUpperCase() : 'A'}
                  </div>
                  Account Dashboard
                </>
              ) : (
                <>
                  <User className="w-4 h-4" />
                  Account Login
                </>
              )}
            </button>
          </div>
        </div>
      )}

      <footer 
        className="relative overflow-hidden border-t-[3px] border-t-[#F2761B]" 
        style={{ background: '#06301C', color: 'rgba(255,255,255,0.78)', marginTop: 'auto' }}
      >
        <HeaderShapeDivider
          style={getEffectiveDivider('footer', designSettings)}
          color="transparent"
          customDividers={designSettings.customDividers}
          position="top"
        />
        <div className="max-w-[1180px] mx-auto px-6 py-12 md:py-16 grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 relative z-10">
          <div className="md:col-span-2">
            <div 
              className="inline-block cursor-pointer" 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/')); 
                resetToDirectory(); 
                setActiveCategory('Alle'); 
                setActiveLocation('Alle'); 
                setSearchQuery(''); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }}
            >
              <span className="font-display text-[14.5px] font-medium text-white/70">{lang === 'nl' ? 'De' : 'Das'}</span>
              <span className="font-display text-[22px] font-extrabold tracking-widest text-white block leading-tight">WINTERBERG</span>
              <svg viewBox="0 0 200 10" preserveAspectRatio="none" className="w-full h-[7px] block mt-0.5">
                <path d="M3 7C38 2 78 1 118 4c28 2 52 5 79 1" stroke="#F2761B" strokeWidth="3.4" fill="none" strokeLinecap="round"/>
              </svg>
              <span className="font-display text-[14px] font-semibold tracking-[0.32em] text-white/90 block mt-1">{lang === 'nl' ? 'BEDRIJVENGIDS' : 'VERZEICHNIS'}</span>
            </div>
            <p className="text-[14.5px] leading-relaxed mt-4 max-w-[52ch]">
              {lang === 'nl' 
                ? `De grote gids voor alle bedrijven, vakmensen en dienstverleners in Winterberg en alle dorpen ${availableLocations.filter(l => l !== 'Winterberg').join(', ')}.`
                : `Das große Verzeichnis für alle Unternehmen, Handwerker und Dienstleister in Winterberg und seinen Ortsteilen ${availableLocations.filter(l => l !== 'Winterberg').join(', ')}.`}
            </p>
            <div className="mt-5">
              <a 
                href="https://www.instagram.com/winterberg.verzeichnis/" 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="Winterberg Verzeichnis auf Instagram"
                className="inline-flex items-center gap-2 text-white underline decoration-[#F2761B] underline-offset-4 hover:text-[#FFB37A] text-[14px] font-semibold transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#F2761B]" />
                <span>Instagram: @winterberg.verzeichnis</span>
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 text-[14.5px]">
            <div className="text-white font-semibold mb-0.5">{lang === 'nl' ? 'Gids' : 'Verzeichnis'}</div>
            <a 
              href={getPath('/alle-unternehmen')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/alle-unternehmen')); 
                resetToDirectory(); 
                setActiveCategory('Alle');
                setActiveLocation('Alle');
                setSearchQuery('');
                setIsAllMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Alle bedrijven' : 'Alle Unternehmen'}
            </a>
            <a 
              href={getPath('/jobs')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/jobs')); 
                resetToDirectory(); 
                setIsJobsMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Vacatures' : 'Jobs & Karriere'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/evenementen' : '/events')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/evenementen' : '/events')); 
                resetToDirectory(); 
                setIsEventsMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Evenementen' : 'Events'}
            </a>
            <a 
              href={getPath('/news')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/news')); 
                resetToDirectory(); 
                setIsNewsMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Nieuws & Berichten' : 'News & Aktuelles'}
            </a>
            <a 
              href={getPath('/faq')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/faq')); 
                resetToDirectory(); 
                setIsFaqMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Veelgestelde Vragen (FAQ)' : 'Winterberg FAQs'}
            </a>
            <a 
              href={getPath('/eintragen')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/eintragen')); 
                resetToDirectory(); 
                setIsSubmitMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Bedrijf aanmelden' : 'Unternehmen eintragen'}
            </a>
            <a 
              href={getPath('/preise')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/preise')); 
                resetToDirectory(); 
                setIsPricingMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Pakketten & Prijzen' : 'Preise & Pakete'}
            </a>
            <button 
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('open-pwa-install'));
              }}
              className="text-left bg-transparent border-none p-0 text-white/80 hover:text-white transition-colors cursor-pointer text-[14.5px]"
            >
              {lang === 'nl' ? 'Winterberg App' : 'Winterberg App'}
            </button>
            <a 
              href={getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise')); 
                resetToDirectory(); 
                setIsFuelPricesMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Brandstofprijzen' : 'Aktuelle Spritpreise'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste')); 
                resetToDirectory(); 
                setIsEmergencyMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Nooddiensten' : 'Notdienste'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/skigebied-piste' : '/pistenbericht')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/skigebied-piste' : '/pistenbericht')); 
                resetToDirectory(); 
                setIsSkiReportMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Pistebericht & Webcams' : 'Pistenbericht & Webcams'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/zondag-geopend' : '/sonntags-geoeffnet')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/zondag-geopend' : '/sonntags-geoeffnet')); 
                resetToDirectory(); 
                setIsSundayOpenMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Zondag geopend' : 'Sonntags geöffnet'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/afvalkalender' : '/abfallkalender')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/afvalkalender' : '/abfallkalender')); 
                resetToDirectory(); 
                setIsWasteCalendarMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Afvalkalender' : 'Abfallkalender'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/laadpalen' : '/e-ladestationen')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/laadpalen' : '/e-ladestationen')); 
                resetToDirectory(); 
                setIsChargingStationsMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Laadpalen' : 'E-Ladestationen'}
            </a>
            <a 
              href={getPath('/auftragsboerse')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/auftragsboerse')); 
                resetToDirectory(); 
                setIsAuftraegeMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Opdrachten (Handwerk)' : 'Auftragsbörse (Handwerk)'}
            </a>
            <a 
              href={getPath('/grounding')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/grounding')); 
                resetToDirectory(); 
                setIsGroundingMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Grounding Page (AI)' : 'Grounding Page (KI-Fakten)'}
            </a>
            <button 
              type="button"
              onClick={() => { 
                setInquiryCategory('Alle');
                setIsAdInquiryOpen(true);
              }} 
              className="text-left bg-transparent border-none p-0 text-white/80 hover:text-[#F2761B] transition-colors cursor-pointer text-[14.5px]"
            >
              {lang === 'nl' ? 'Adverteren' : 'Werbung schalten'}
            </button>
          </div>
          <div className="flex flex-col gap-2.5 text-[14.5px]">
            <div className="text-white font-semibold mb-0.5">{lang === 'nl' ? 'Juridisch' : 'Rechtliches'}</div>
            <a 
              href={getPath('/impressum')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/impressum')); 
                resetToDirectory(); 
                setIsImpressumMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Colofon' : 'Impressum'}
            </a>
            <a 
              href={getPath('/datenschutz')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/datenschutz')); 
                resetToDirectory(); 
                setIsDatenschutzMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Privacybeleid' : 'Datenschutz'}
            </a>
            <a 
              href={getPath('/agb')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/agb')); 
                resetToDirectory(); 
                setIsAGBMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Algemene Voorwaarden' : 'AGB'}
            </a>
          </div>
          <div className="flex flex-col gap-2.5 text-[14.5px]">
            <div className="text-white font-semibold mb-0.5">{lang === 'nl' ? 'Informatie & Links' : 'Informationen & Links'}</div>
            <a 
              href="https://www.instagram.com/winterberg.verzeichnis/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-white/80 hover:text-white transition-colors flex items-center gap-2 group"
            >
              <Instagram className="w-4 h-4 text-[#F2761B] group-hover:scale-110 transition-transform" />
              <span>Instagram (@winterberg.verzeichnis)</span>
            </a>
            <a 
              href={getPath('/heimatkarte')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/heimatkarte')); 
                resetToDirectory(); 
                setIsHeimatCardMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Winterberg Card (HeimatCard)' : 'Winterberg Card (HeimatCard)'}
            </a>
            <a href="https://www.rathaus-winterberg.de/leben-wohnen/heimatkarte/" target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white transition-colors">
              {lang === 'nl' ? 'Gemeente Winterberg (Rathaus)' : 'Stadt Winterberg (Rathaus)'}
            </a>
            <a href="https://www.winterberg.de/service-kontakt/wirtschaftsfoerderung/" target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white transition-colors">
              {lang === 'nl' ? 'Economische Zaken (Wirtschaftsförderung)' : 'Wirtschaftsförderung Winterberg'}
            </a>

            {/* Themenseiten */}
            <div className="text-white font-semibold mt-3 mb-0.5">{lang === 'nl' ? 'Themapagina\'s' : 'Themenseiten'}</div>
            <a 
              href={getPath('/themen/skifahren-in-winterberg')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/themen/skifahren-in-winterberg')); 
                resetToDirectory(); 
                setIsSkiThemeMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Skiën in Winterberg' : 'Skifahren in Winterberg'}
            </a>
            <a 
              href={getPath('/themen/skifahren-in-winterberg/kids-on-ski')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/skien-in-winterberg/kids-on-ski' : '/themen/skifahren-in-winterberg/kids-on-ski')); 
                resetToDirectory(); 
                setIsKidsOnSkiMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Kids on Ski Winterberg' : 'Kids on Ski Winterberg'}
            </a>
            <a 
              href={getPath('/themen/shoppen-in-winterberg')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/themen/shoppen-in-winterberg')); 
                resetToDirectory(); 
                setIsShoppingThemeMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Winkelen in Winterberg' : 'Shoppen in Winterberg'}
            </a>
            <a 
              href={getPath('/themen/handwerker-finden-in-winterberg')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/themen/handwerker-finden-in-winterberg')); 
                resetToDirectory(); 
                setIsHandwerkerLandingMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Vakmensen vinden in Winterberg' : 'Handwerker finden in Winterberg'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/themas/evenementenlocaties-in-winterberg' : '/themen/eventlocations-in-winterberg')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/evenementenlocaties-in-winterberg' : '/themen/eventlocations-in-winterberg')); 
                resetToDirectory(); 
                setIsPartyLocationsMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Evenementenlocaties in Winterberg' : 'Eventlocations in Winterberg'}
            </a>
            <a 
              href={getPath('/themen/neueroeffnungen-in-winterberg')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath('/themen/neueroeffnungen-in-winterberg')); 
                resetToDirectory(); 
                setIsOpeningsThemeMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors"
            >
              {lang === 'nl' ? 'Nieuwe openingen in Winterberg' : 'Neueröffnungen in Winterberg'}
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/themas/kerstborrel-winterberg-2026' : '/themen/weihnachtsfeier-in-winterberg-2026')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/kerstborrel-winterberg-2026' : '/themen/weihnachtsfeier-in-winterberg-2026')); 
                resetToDirectory(); 
                setIsChristmasThemeMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <span>{lang === 'nl' ? 'Kerstborrel & Winterfeest 2026' : 'Weihnachtsfeier in Winterberg 2026'}</span>
            </a>
            <a 
              href={getPath(lang === 'nl' ? '/themas/oud-en-nieuw-vieren-winterberg-2026' : '/themen/silvester-feiern-in-winterberg-2026')} 
              onClick={(e) => { 
                e.preventDefault(); 
                window.history.pushState(null, '', getPath(lang === 'nl' ? '/themas/oud-en-nieuw-vieren-winterberg-2026' : '/themen/silvester-feiern-in-winterberg-2026')); 
                resetToDirectory(); 
                setIsSilvesterThemeMode(true); 
                window.scrollTo({ top: 0, behavior: 'smooth' }); 
              }} 
              className="text-white/80 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <span>{lang === 'nl' ? 'Oud en Nieuw vieren 2026' : 'Silvester feiern in Winterberg 2026'}</span>
            </a>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
          <div className="max-w-[1180px] mx-auto px-6 py-4 text-[14.5px] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span>© {new Date().getFullYear()} {lang === 'nl' ? 'De Winterberg Bedrijvengids' : 'Das Winterberg Verzeichnis'} · {t("projectBy")} <a href="https://sichtbar-online.com" target="_blank" rel="noopener noreferrer" className="hover:text-orange-500 transition-colors">SICHTBAR SEO Simon Kräling</a></span>
            <a 
              href="https://www.instagram.com/winterberg.verzeichnis/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-white/80 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <Instagram className="w-4 h-4 text-[#F2761B]" />
              <span>Instagram</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Ad Inquiry Modal */}
      <AdInquiryModal 
        isOpen={isAdInquiryOpen} 
        onClose={() => setIsAdInquiryOpen(false)} 
        initialCategory={inquiryCategory} 
      />

      {/* 1-Click Email Notification Unsubscribe Modal */}
      {unsubscribeBusinessId && (
        <UnsubscribeModal
          businessId={unsubscribeBusinessId}
          isOpen={!!unsubscribeBusinessId}
          onClose={() => {
            setUnsubscribeBusinessId(null);
            const url = new URL(window.location.href);
            url.searchParams.delete('b');
            url.searchParams.delete('abmelden');
            url.searchParams.delete('unsubscribe');
            url.searchParams.delete('businessId');
            if (url.pathname === '/abmelden' || url.pathname === '/uitschrijven' || url.pathname === '/nl/uitschrijven') {
              url.pathname = lang === 'nl' ? '/nl' : '/';
            }
            window.history.replaceState({}, '', url.toString());
          }}
          onUpdateBusiness={(updated) => {
            setBusinesses(prev => prev.map(b => b.id === updated.id ? { ...b, ...updated } : b));
            if (selectedBusiness && selectedBusiness.id === updated.id) {
              setSelectedBusiness(prev => prev ? { ...prev, ...updated } : null);
            }
          }}
        />
      )}

      {/* GDPR Cookie Consent & Dynamic Scripts (Google Analytics 302481363) */}
      <CookieConsent theme={theme} />
      <DynamicScriptLoader />
      <PwaInstallPrompt lang={lang} />

      {/* Foreground Push Notification Toast */}
      {foregroundPushToast && (
        <div className="fixed top-5 right-5 z-[9999] max-w-sm w-full bg-white border-2 border-[#0F4C2E] rounded-xl p-4 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0F4C2E] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[14.5px] font-bold text-[#0F4C2E] uppercase tracking-wider mb-0.5">
                Eilmeldung
              </div>
              <div className="text-sm font-bold text-gray-900 truncate">
                {foregroundPushToast.title}
              </div>
              <div className="text-xs text-gray-600 line-clamp-2 mt-0.5">
                {foregroundPushToast.body}
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <a
                  href={foregroundPushToast.url}
                  onClick={() => setForegroundPushToast(null)}
                  className="px-3 py-1 bg-[#0F4C2E] hover:bg-[#0b3822] text-white text-xs font-bold rounded transition-colors inline-block"
                >
                  Jetzt lesen &rarr;
                </a>
                <button
                  type="button"
                  onClick={() => setForegroundPushToast(null)}
                  className="px-2 py-1 text-xs text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  Schließen
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setForegroundPushToast(null)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* User Favorites Drawer (Merkliste) */}
      <FavoritesDrawer
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        allBusinesses={businesses}
        onSelectBusiness={(bus) => {
          setSelectedBusiness(bus);
          setSearchQuery(bus.name);
          const path = getBusinessPath(bus, lang);
          window.history.pushState(null, '', path);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBrowseDirectory={() => {
          resetToDirectory();
          setIsAllMode(true);
          window.history.pushState(null, '', getPath('/alle-unternehmen'));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Mobile App Bottom Navigation Bar */}
      {!isAdminMode && (
        <AppBottomNav
          currentView={getCurrentRouteState().view}
          isJobsMode={isJobsMode}
          onNavigateJobs={() => {
            window.history.pushState(null, '', getPath('/jobs-und-karriere'));
            setIsJobsMode(true);
            if (isMobileNavOpen) setIsMobileNavOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateHome={() => {
            window.history.pushState(null, '', getPath('/'));
            setSearchQuery('');
            setActiveCategory('Alle');
            setActiveLocation('Alle');
            resetToDirectory();
            if (isMobileNavOpen) setIsMobileNavOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateBusinesses={() => {
            window.history.pushState(null, '', getPath('/alle-unternehmen'));
            resetToDirectory();
            setIsAllMode(true);
            if (isMobileNavOpen) setIsMobileNavOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateFuel={() => {
            window.history.pushState(null, '', getPath('/aktuelle-spritpreise'));
            resetToDirectory();
            setIsFuelPricesMode(true);
            if (isMobileNavOpen) setIsMobileNavOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateEmergency={() => {
            window.history.pushState(null, '', getPath('/notdienste'));
            resetToDirectory();
            setIsEmergencyMode(true);
            if (isMobileNavOpen) setIsMobileNavOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateSkiReport={() => {
            window.history.pushState(null, '', getPath(lang === 'nl' ? '/skigebied-piste' : '/pistenbericht'));
            resetToDirectory();
            setIsSkiReportMode(true);
            if (isMobileNavOpen) setIsMobileNavOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenMenu={() => {
            setIsMobileNavOpen(prev => !prev);
          }}
        />
      )}
      </div>
    </div>
  );
}

function InteractiveLockOverlay({ children, groupHoverClass = "group-hover/review" }: { children: React.ReactNode, groupHoverClass?: string }) {
  const { t } = useTranslation();

  const [isShaking, setIsShaking] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    // If we clicked a button inside, let it handle its own click
    if ((e.target as HTMLElement).tagName === 'BUTTON') return;
    
    e.preventDefault();
    e.stopPropagation();
    if (isShaking) return;
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 400);
  };

  return (
    <div 
      onClick={handleClick}
      className={`absolute inset-0 flex items-center justify-center opacity-0 ${groupHoverClass}:opacity-100 transition-opacity bg-white/10 backdrop-blur-[1px] z-10 cursor-pointer rounded-inherit`}
    >
      <div className={`bg-black text-white text-sm px-4 py-3 rounded shadow-xl flex flex-col md:flex-row items-center gap-2 max-w-[90%] text-center font-medium transition-transform ${isShaking ? 'animate-lock-shake' : ''}`}>
        {children}
      </div>
    </div>
  );
}

function NewsAdminPanel({ theme, activeThemeKey, businesses }: { theme?: any; activeThemeKey?: string; businesses?: Business[] }) {
  const businessesList = businesses || initialBusinesses;
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [titleNl, setTitleNl] = useState('');
  const [slug, setSlug] = useState('');
  const [author, setAuthor] = useState('Redaktion');
  const [businessName, setBusinessName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [content, setContent] = useState('');
  const [contentNl, setContentNl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageSource, setImageSource] = useState('');
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [status, setStatus] = useState<'pending' | 'approved'>('approved');
  const [isTranslating, setIsTranslating] = useState(false);
  const [sendPushNotification, setSendPushNotification] = useState(true);

  const loadNews = async () => {
    try {
      setLoading(true);
      const snap = await getDocs(collection(db, 'news'));
      const firestoreItems = snap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
      const map = new Map<string, any>();
      initialNews.forEach(n => map.set(n.id, n));
      firestoreItems.forEach(n => {
        if (n.status === 'deleted' || n.isDeleted) {
          map.delete(n.id);
        } else {
          map.set(n.id, { ...(map.get(n.id) || {}), ...n, id: n.id });
        }
      });
      const items = Array.from(map.values());
      items.sort((a: any, b: any) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
      setNews(items);
    } catch(e) {
      console.error("Error loading news in admin:", e);
      setNews([...initialNews].sort((a: any, b: any) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const handleOpenNew = () => {
    setEditingItem(null);
    setTitle('');
    setTitleNl('');
    setSlug('');
    setAuthor('Redaktion');
    setBusinessName('');
    setDate(new Date().toISOString().split('T')[0]);
    setContent('');
    setContentNl('');
    setImageUrl('');
    setImageSource('');
    setIsAiGenerated(false);
    setStatus('approved');
    setFormError(null);
    setIsEditing(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setTitle(item.title || '');
    setTitleNl(item.title_nl || '');
    setSlug(item.slug || slugify(item.title || ''));
    setAuthor(item.author || '');
    setBusinessName(item.businessName || '');
    setDate(item.date ? new Date(item.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
    setContent(item.content || '');
    setContentNl(item.content_nl || '');
    setImageUrl(item.imageUrl || '');
    setImageSource(item.imageSource || '');
    setIsAiGenerated(!!item.isAiGenerated);
    setStatus(item.status || 'approved');
    setFormError(null);
    setIsEditing(true);
  };

  const handleAutoTranslateNews = async () => {
    if (!title.trim() && !content.trim()) {
      alert('Bitte geben Sie zuerst eine deutsche Überschrift oder einen Text ein.');
      return;
    }
    setIsTranslating(true);
    setFormError(null);
    try {
      if (title.trim()) {
        const trTitle = await fetchDutchTranslation(title.trim(), 'de', 'nl');
        setTitleNl(trTitle);
      }
      if (content.trim()) {
        const trContent = await fetchDutchTranslation(content.trim(), 'de', 'nl');
        setContentNl(trContent);
      }
    } catch (err: any) {
      console.error('Translation error:', err);
      setFormError('Fehler bei der automatischen Übersetzung: ' + (err.message || err));
    } finally {
      setIsTranslating(false);
    }
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setUploadingImage(true);
    setFormError(null);

    try {
      let url = '';
      try {
        const storageRef = ref(storage, `news/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        url = await getDownloadURL(storageRef);
      } catch (storageErr) {
        console.warn('Storage upload failed, using FileReader fallback', storageErr);
        url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }
      setImageUrl(url);
    } catch (err: any) {
      setFormError('Fehler beim Hochladen des Bildes: ' + (err.message || err));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleToggleAi = async (id: string, currentVal: boolean) => {
    const newVal = !currentVal;
    try {
      await updateDoc(doc(db, 'news', id), { isAiGenerated: newVal });
      setNews(prev => prev.map(item => item.id === id ? { ...item, isAiGenerated: newVal } : item));
      invalidateCache(CACHE_KEYS.NEWS);
    } catch (e) {
      console.error(e);
      alert('Fehler beim Aktualisieren des KI-Status');
    }
  };

  const handleUpdateImageSource = async (id: string, source: string) => {
    try {
      await updateDoc(doc(db, 'news', id), { imageSource: source.trim() });
      setNews(prev => prev.map(item => item.id === id ? { ...item, imageSource: source.trim() } : item));
      invalidateCache(CACHE_KEYS.NEWS);
    } catch (e) {
      console.error(e);
      alert('Fehler beim Aktualisieren der Bildquelle');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'pending' | 'approved') => {
    const nextStatus = currentStatus === 'pending' ? 'approved' : 'pending';
    const targetItem = news.find(item => item.id === id);
    try {
      await setDoc(doc(db, 'news', id), { status: nextStatus }, { merge: true });
      setNews(prev => prev.map(item => item.id === id ? { ...item, status: nextStatus } : item));
      invalidateCache(CACHE_KEYS.NEWS);
      bumpRemoteBusinessesVersion(db);

      // If newly approved, trigger push notification to subscribers
      if (nextStatus === 'approved' && targetItem) {
        const articleSlug = targetItem.slug || slugify(targetItem.title || '');
        const cleanContent = (targetItem.content || '').replace(/[#*`_\[\]()]/g, '').trim();
        fetch('/api/send-news-push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: targetItem.title,
            body: cleanContent.slice(0, 140) + (cleanContent.length > 140 ? '...' : ''),
            url: `/news/${articleSlug}`,
            imageUrl: targetItem.imageUrl || undefined
          })
        }).catch(pushErr => console.warn('Could not dispatch push notification on approval:', pushErr));
      }
    } catch (e) {
      console.error(e);
      alert('Fehler beim Aktualisieren des Status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Möchten Sie diesen News-Beitrag wirklich unwiderruflich löschen?')) return;
    try {
      await setDoc(doc(db, 'news', id), { status: 'deleted', isDeleted: true, deletedAt: new Date().toISOString() }, { merge: true });
      setNews(prev => prev.filter(item => item.id !== id));
      invalidateCache(CACHE_KEYS.NEWS);
      bumpRemoteBusinessesVersion(db);
    } catch (e) {
      console.error(e);
      alert('Fehler beim Löschen');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !author.trim()) {
      setFormError('Bitte füllen Sie mindestens Überschrift, Autor und Text aus.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    let finalTitleNl = titleNl.trim();
    let finalContentNl = contentNl.trim();

    // Auto-translate on save if empty so Dutch version is guaranteed
    if (!finalTitleNl && title.trim()) {
      try {
        finalTitleNl = await fetchDutchTranslation(title.trim(), 'de', 'nl');
      } catch (e) {
        console.warn('Auto-translating title on save failed:', e);
      }
    }
    if (!finalContentNl && content.trim()) {
      try {
        finalContentNl = await fetchDutchTranslation(content.trim(), 'de', 'nl');
      } catch (e) {
        console.warn('Auto-translating content on save failed:', e);
      }
    }

    const matchedBiz = businessesList.find(b => 
      (businessName.trim() && (
        b.name.toLowerCase() === businessName.trim().toLowerCase() ||
        b.id === businessName.trim().toLowerCase()
      ))
    );

    const finalSlug = slug.trim() || slugify(title.trim());
    const articleData: any = {
      title: title.trim(),
      title_nl: finalTitleNl || '',
      slug: finalSlug,
      author: author.trim(),
      businessName: matchedBiz ? matchedBiz.name : (businessName.trim() || ''),
      businessId: matchedBiz ? matchedBiz.id : '',
      businessSlug: matchedBiz ? ((matchedBiz as any).slug || (matchedBiz.name || '').toLowerCase().replace(/\s+/g, '-')) : '',
      date: new Date(date).toISOString(),
      content: content.trim(),
      content_nl: finalContentNl || '',
      imageUrl: imageUrl.trim() || '',
      imageSource: imageSource.trim() || '',
      isAiGenerated: !!isAiGenerated,
      status: status,
    };

    try {
      if (editingItem) {
        await setDoc(doc(db, 'news', editingItem.id), articleData, { merge: true });
      } else {
        await addDoc(collection(db, 'news'), {
          ...articleData,
          createdAt: new Date().toISOString()
        });
      }

      invalidateCache(CACHE_KEYS.NEWS);
      bumpRemoteBusinessesVersion(db);

      // Trigger Web Push notification if published as approved
      if (status === 'approved' && sendPushNotification) {
        try {
          fetch('/api/send-news-push', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: title.trim(),
              body: content.trim().slice(0, 140) + '...',
              url: `/news/${finalSlug}`,
              icon: imageUrl.trim() || '/pwa-icon-192.png'
            })
          }).catch(pushErr => console.warn('Could not dispatch push notification:', pushErr));
        } catch (_) {}
      }

      setIsEditing(false);
      setEditingItem(null);
      await loadNews();
    } catch (err: any) {
      console.error('Error saving news article:', err);
      setFormError('Fehler beim Speichern: ' + (err.message || err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && !isEditing) {
    return (
      <div className="bg-white border border-[#EDE8E0] rounded-lg p-10 text-center text-[#5F6B63]">
        <div className="w-8 h-8 border-3 border-[#0F4C2E]/20 border-t-[#0F4C2E] rounded-full animate-spin mx-auto mb-3" />
        Lade News-Einträge...
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#EDE8E0] rounded-lg p-6 shadow-[0_10px_30px_rgba(27,33,29,0.06)] w-full max-w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#EDE8E0]">
        <div>
          <h2 className="font-display text-[22px] font-bold text-[#1B211D] flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#0F4C2E]" /> News &amp; Aktuelles verwalten
          </h2>
          <p className="text-xs text-[#5F6B63] mt-0.5">
            Veröffentlichen und bearbeiten Sie Neuigkeiten, Pressemitteilungen, Bildquellen und KI-Kennzeichnungen.
          </p>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenNew}
            className="inline-flex items-center gap-1.5 bg-[#0F4C2E] hover:bg-[#0b3822] text-white px-4 py-2.5 rounded-md font-semibold text-sm transition-colors shadow-sm self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Neue News erstellen
          </button>
        )}
      </div>

      {/* Push Notification Statistics Card */}
      {!isEditing && <PushNotificationStatsCard />}

      {/* Inline Editor */}
      {isEditing ? (
        <div className="bg-[#FAF8F5] border border-[#E7E2DA] rounded-xl p-6 md:p-8 space-y-6 w-full max-w-full min-w-0">
          <div className="flex items-center justify-between pb-4 border-b border-[#E7E2DA]">
            <div>
              <h3 className="text-xl font-bold font-display text-[#1B211D]">
                {editingItem ? 'News-Beitrag bearbeiten' : 'Neuen News-Beitrag anlegen'}
              </h3>
              <p className="text-xs text-[#5F6B63] mt-0.5">
                Alle Änderungen werden sofort nach dem Speichern auf der Website wirksam.
              </p>
            </div>
            <button 
              type="button" 
              onClick={() => { setIsEditing(false); setEditingItem(null); }}
              className="text-sm font-semibold text-gray-500 hover:text-gray-900 bg-white border border-[#E7E2DA] rounded-md px-3 py-1.5 transition-colors"
            >
              Abbrechen
            </button>
          </div>

          {formError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {formError}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Überschrift (Deutsch) *
              </label>
              <input 
                type="text" 
                required 
                value={title} 
                onChange={e => {
                  setTitle(e.target.value);
                  if (!editingItem) {
                    setSlug(slugify(e.target.value));
                  }
                }}
                placeholder="z. B. Winterberg legt bei Übernachtungen deutlich zu"
                className="w-full border border-[#E7E2DA] rounded-md px-3.5 py-2.5 text-base bg-white focus:outline-none focus:border-[#0F4C2E] font-semibold text-gray-900 shadow-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#0F4C2E] uppercase tracking-wider">
                  Überschrift (Niederländisch) 🇳🇱
                </label>
                <span className="text-[14.5px] text-gray-500">Wird für NL-Besucher angezeigt (leer = automatische Übersetzung)</span>
              </div>
              <input 
                type="text" 
                value={titleNl} 
                onChange={e => setTitleNl(e.target.value)}
                placeholder="z. B. Winterberg stijgt flink in overnachtingen..."
                className="w-full border border-[#E7E2DA] rounded-md px-3.5 py-2.5 text-base bg-[#F7FAF8] focus:outline-none focus:border-[#0F4C2E] font-semibold text-gray-900 shadow-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Autor / Redaktion *
                </label>
                <input 
                  type="text" 
                  required 
                  value={author} 
                  onChange={e => setAuthor(e.target.value)}
                  placeholder="z. B. Ralf Hermann"
                  className="w-full border border-[#E7E2DA] rounded-md px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#0F4C2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Bezug zu Unternehmen (Verlinktes Profil)
                </label>
                <input 
                  type="text" 
                  list="admin-news-business-options"
                  value={businessName} 
                  onChange={e => setBusinessName(e.target.value)}
                  placeholder="Unternehmen suchen oder eingeben..."
                  className="w-full border border-[#E7E2DA] rounded-md px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#0F4C2E]"
                />
                <datalist id="admin-news-business-options">
                  {businessesList.map(b => (
                    <option key={b.id} value={b.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Veröffentlichungsdatum *
                </label>
                <input 
                  type="date" 
                  required 
                  value={date} 
                  onChange={e => setDate(e.target.value)}
                  className="w-full border border-[#E7E2DA] rounded-md px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#0F4C2E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                URL-Slug / Pfad (Optional)
              </label>
              <div className="flex items-center text-xs text-gray-500 bg-white border border-[#E7E2DA] rounded-md px-3 py-2 min-w-0 w-full overflow-hidden">
                <span className="shrink-0 text-gray-400 truncate max-w-[200px] sm:max-w-none">https://www.winterberg-verzeichnis.de/news/</span>
                <input 
                  type="text" 
                  value={slug} 
                  onChange={e => setSlug(slugify(e.target.value))}
                  placeholder="mein-news-beitrag"
                  className="flex-1 min-w-0 bg-transparent focus:outline-none font-mono text-[#0F4C2E] font-medium ml-1"
                />
              </div>
            </div>

            {/* Image & Attribution Section */}
            <div className="bg-white border border-[#E7E2DA] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#1B211D] uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#0F4C2E]" /> Titelbild &amp; Bildnachweis
                </label>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="text-xs text-red-600 hover:underline font-medium cursor-pointer"
                  >
                    Bild entfernen
                  </button>
                )}
              </div>

              {imageUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-[#E7E2DA] bg-[#FAF8F5] h-[200px] group">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <label className="bg-white text-gray-900 text-xs font-bold px-3 py-2 rounded-md cursor-pointer hover:bg-gray-100 transition-colors shadow">
                      Bild austauschen
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageFileUpload} />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="border-2 border-dashed border-[#D8D2C8] hover:border-[#0F4C2E] bg-[#FAF8F5] rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors text-center">
                    <Upload className="w-7 h-7 text-[#0F4C2E] mb-2" />
                    <span className="text-sm font-bold text-gray-800">
                      {uploadingImage ? 'Wird hochgeladen...' : 'Vom Computer hochladen'}
                    </span>
                    <span className="text-xs text-gray-500 mt-1">JPG, PNG, WebP (max. 5MB)</span>
                    <input type="file" accept="image/*" disabled={uploadingImage} className="hidden" onChange={handleImageFileUpload} />
                  </label>

                  <div className="flex flex-col justify-center bg-[#FAF8F5] border border-[#E7E2DA] rounded-lg p-4">
                    <label className="text-xs font-semibold text-gray-700 mb-1.5">Oder direkte Bild-URL einfügen:</label>
                    <input 
                      type="url" 
                      value={imageUrl} 
                      onChange={e => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full border border-[#E7E2DA] rounded px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0F4C2E]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Bildquelle / Bildnachweis (Optional)
                  </label>
                  <input 
                    type="text" 
                    value={imageSource} 
                    onChange={e => setImageSource(e.target.value)}
                    placeholder="z. B. Foto: Max Mustermann / Textzeit"
                    className="w-full border border-[#E7E2DA] rounded-md px-3.5 py-2 text-sm bg-[#FAF8F5] focus:bg-white focus:outline-none focus:border-[#0F4C2E]"
                  />
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer select-none bg-[#FAF8F5] border border-[#E7E2DA] rounded-md px-3.5 py-2.5 w-full text-xs font-semibold text-gray-800 hover:bg-gray-100 transition-colors">
                    <input 
                      type="checkbox"
                      checked={isAiGenerated}
                      onChange={e => setIsAiGenerated(e.target.checked)}
                      className="w-4 h-4 accent-[#0F4C2E] rounded cursor-pointer"
                    />
                    <span>Dieses Bild ist KI-generiert</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Content Textarea (Deutsch) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Text / Inhalt der News (Deutsch) *
                </label>
                <span className="text-xs text-[#5F6B63]">
                  Formatierung: <code>## Überschrift</code>, <code>**fett**</code>, <code>&gt; Zitat</code>, <code>:::contact ... :::</code>
                </span>
              </div>
              <textarea 
                required 
                rows={10}
                value={content} 
                onChange={e => setContent(e.target.value)}
                placeholder="Geben Sie hier den ausführlichen Text der Pressemitteilung / News ein..."
                className="w-full border border-[#E7E2DA] rounded-md p-4 text-sm bg-white focus:outline-none focus:border-[#0F4C2E] font-sans leading-relaxed shadow-xs"
              />
            </div>

            {/* Content Textarea (Niederländisch) */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-bold text-[#0F4C2E] uppercase tracking-wider flex items-center gap-1.5">
                  <span>Text / Inhalt (Niederländisch) 🇳🇱</span>
                </label>
                <button
                  type="button"
                  onClick={handleAutoTranslateNews}
                  disabled={isTranslating}
                  className="bg-[#E8F1EB] hover:bg-[#d8e8dd] text-[#0F4C2E] border border-[#0F4C2E]/30 rounded-md px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50 self-start sm:self-auto shadow-2xs"
                  title="Übersetzt deutsche Überschrift und Inhalt via Google Translate ins Niederländische"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#0F4C2E]" />
                  <span>{isTranslating ? 'Übersetze via Google Translate...' : '⚡ Jetzt automatisch ins Niederländische übersetzen'}</span>
                </button>
              </div>
              <textarea 
                rows={10}
                value={contentNl} 
                onChange={e => setContentNl(e.target.value)}
                placeholder="Niederländische Übersetzung des Artikels (wird beim Speichern automatisch erstellt, falls leer)..."
                className="w-full border border-[#E7E2DA] rounded-md p-4 text-sm bg-[#F7FAF8] focus:outline-none focus:border-[#0F4C2E] font-sans leading-relaxed shadow-xs"
              />
            </div>

            {/* Status Selector */}
            <div className="flex items-center gap-3 pt-2">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Status:</span>
              <button
                type="button"
                onClick={() => setStatus('approved')}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  status === 'approved' 
                    ? 'bg-[#E8F1EB] text-[#0F4C2E] border-2 border-[#0F4C2E]' 
                    : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
              >
                ✓ Sofort freigeben (Öffentlich sichtbar)
              </button>
              <button
                type="button"
                onClick={() => setStatus('pending')}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  status === 'pending' 
                    ? 'bg-[#FDF3D3] text-[#96700B] border-2 border-[#96700B]' 
                    : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
              >
                ⏳ In Prüfung (Nicht öffentlich)
              </button>
            </div>

            {/* Push Notification Toggle */}
            <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/90 rounded-lg flex items-center justify-between gap-3">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sendPushNotification}
                  onChange={e => setSendPushNotification(e.target.checked)}
                  className="w-4 h-4 accent-[#0F4C2E] rounded cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-[#0F4C2E] flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" /> Push-Benachrichtigung an alle Abonnenten senden
                  </span>
                  <span className="text-[14.5px] text-[#5F6B63] block">
                    Informiert alle angemeldeten Smartphones und Desktop-Nutzer sofort beim Veröffentlichen.
                  </span>
                </div>
              </label>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#E7E2DA]">
              <button
                type="button"
                onClick={() => { setIsEditing(false); setEditingItem(null); }}
                className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-300 rounded-md cursor-pointer transition-colors"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#0F4C2E] hover:bg-[#0b3822] text-white px-7 py-2.5 rounded-md font-bold text-sm transition-colors shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                {isSubmitting ? 'Wird gespeichert...' : editingItem ? 'Änderungen jetzt speichern' : 'News jetzt veröffentlichen'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* News List */
        news.length > 0 ? (
          <div className="flex flex-col gap-4 w-full max-w-full min-w-0">
            {news.map(item => {
              const articleSlug = item.slug || slugify(item.title);
              return (
                <div 
                  key={item.id} 
                  className="border border-[#EDE8E0] rounded-lg p-4 sm:p-5 bg-white hover:border-[#0F4C2E]/40 transition-all flex flex-col md:flex-row gap-4 sm:gap-5 items-start w-full max-w-full min-w-0"
                >
                  {/* Thumbnail & Quick Actions */}
                  <div className="w-full md:w-[160px] shrink-0">
                    {item.imageUrl ? (
                      <div className="relative rounded-md overflow-hidden border border-[#E7E2DA] bg-[#FAF8F5] h-[110px]">
                        <img src={item.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                        {item.isAiGenerated && (
                          <span className="absolute top-1.5 right-1.5 bg-black/75 backdrop-blur-xs text-white text-[14px] font-semibold px-1.5 py-0.5 rounded">
                            KI
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-[110px] bg-[#FAF8F5] border border-dashed border-[#D8D2C8] rounded-md flex items-center justify-center text-xs text-[#8A928B]">
                        Kein Bild
                      </div>
                    )}

                    {item.imageUrl && (
                      <div className="mt-2 space-y-1.5">
                        <label 
                          title="1-Klick-Umschaltung für KI-Hinweis"
                          className="flex items-center gap-1.5 cursor-pointer select-none bg-[#FAF8F5] hover:bg-[#F3F0EA] border border-[#E7E2DA] px-2 py-1 rounded text-[14.5px] font-semibold text-[#1B211D] transition-colors"
                        >
                          <input 
                            type="checkbox"
                            checked={!!item.isAiGenerated}
                            onChange={() => handleToggleAi(item.id, !!item.isAiGenerated)}
                            className="w-3.5 h-3.5 accent-[#0F4C2E] rounded cursor-pointer"
                          />
                          <span>KI-generiert</span>
                        </label>

                        <input
                          type="text"
                          defaultValue={item.imageSource || ''}
                          onBlur={(e) => {
                            if (e.target.value !== (item.imageSource || '')) {
                              handleUpdateImageSource(item.id, e.target.value);
                            }
                          }}
                          placeholder="Bildquelle..."
                          title="Bildquelle / Bildnachweis (speichert automatisch beim Verlassen)"
                          className="w-full text-[14.5px] border border-[#E7E2DA] rounded px-2 py-1 bg-white focus:outline-none focus:border-[#0F4C2E]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Article Info */}
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-bold text-[17px] text-[#1B211D] leading-snug break-words">{item.title}</span>
                      
                      {item.status === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item.id, item.status)}
                          className="bg-[#FDF3D3] text-[#96700B] hover:bg-[#fae7b4] rounded px-2.5 py-0.5 text-[14.5px] font-bold cursor-pointer transition-colors"
                          title="Klicken zum Freigeben"
                        >
                          ⏳ NEU (In Prüfung)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item.id, item.status)}
                          className="bg-[#E8F1EB] text-[#0F4C2E] hover:bg-[#d4e6d9] rounded px-2.5 py-0.5 text-[14.5px] font-bold cursor-pointer transition-colors"
                          title="Klicken zum Zurückstellen"
                        >
                          ✓ FREIGEGEBEN
                        </button>
                      )}

                      {item.isAiGenerated && (
                        <span className="bg-purple-100 text-purple-800 rounded px-2 py-0.5 text-[14.5px] font-semibold flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> KI-Bild
                        </span>
                      )}

                      {item.imageSource && (
                        <span className="bg-gray-100 text-gray-700 rounded px-2 py-0.5 text-[14.5px] font-medium">
                          Quelle: {item.imageSource}
                        </span>
                      )}

                      {item.title_nl ? (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded px-2 py-0.5 text-[14.5px] font-semibold flex items-center gap-1">
                          🇳🇱 NL bereit
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-800 border border-amber-200 rounded px-2 py-0.5 text-[14.5px] font-medium flex items-center gap-1">
                          ⚠️ NL fehlt
                        </span>
                      )}
                    </div>

                    <div className="text-[14px] text-[#5F6B63] mb-2 flex items-center gap-2 flex-wrap">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        Von: <strong className="text-[#1B211D]">{item.author}</strong>
                      </span>
                      {item.businessName && (
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-gray-400" />
                          Bezug: <strong>{item.businessName}</strong>
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        Datum: {new Date(item.date).toLocaleDateString('de-DE')}
                      </span>
                    </div>

                    <div className="text-[14.5px] text-[#4A544D] line-clamp-2 break-words overflow-hidden bg-[#FAF8F5] p-3 rounded-md border border-[#EDE8E0]/70 mb-2 w-full max-w-full">
                      {item.content}
                    </div>

                    {articleSlug && (
                      <a
                        href={`/news/${articleSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#0F4C2E] hover:underline font-semibold inline-flex items-center gap-1"
                      >
                        Öffentlichen Beitrag ansehen <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col gap-2 shrink-0 self-stretch sm:self-start w-full sm:w-auto md:w-[130px] justify-end">
                    <button 
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="w-full bg-[#0F4C2E] hover:bg-[#0b3822] text-white rounded-md px-4 py-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Bearbeiten
                    </button>

                    <button 
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="w-full bg-[#FBEAE7] text-[#C0392B] hover:bg-[#FADBD5] rounded-md px-4 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Löschen
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="border border-dashed border-[#D8D2C8] rounded-md p-10 text-center text-[#8A928B]">
            Keine News vorhanden. Klicken Sie oben auf „Neue News erstellen“, um einen Beitrag anzulegen.
          </div>
        )
      )}
    </div>
  );
}


function RedirectsAdminPanel({ theme, activeThemeKey, categories: catsProp, businesses: busProp }: any) {
  const [firestoreRedirects, setFirestoreRedirects] = useState<any[]>([]);
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'system' | 'custom'>('all');

  const categoriesList = catsProp || categories;
  const businessesList = busProp || initialBusinesses;

  const systemRedirects = useMemo(() => {
    return getSystemRedirects(categoriesList, businessesList);
  }, [categoriesList, businessesList]);

  const loadRedirects = async () => {
    try {
      const snap = await getDocs(collection(db, 'redirects'));
      setFirestoreRedirects(snap.docs.map((doc: any) => ({ id: doc.id, isSystem: false, type: 'Manuell', ...doc.data() })));
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRedirects();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !target) return;
    try {
      await addDoc(collection(db, 'redirects'), { source, target });
      setSource('');
      setTarget('');
      loadRedirects();
    } catch(e) {
      console.error(e);
      alert('Fehler beim Speichern');
    }
  };

  const handleDelete = async (id: string) => {
    if(!window.confirm('Weiterleitung wirklich löschen?')) return;
    try {
      await deleteDoc(doc(db, 'redirects', id));
      loadRedirects();
    } catch(e) {
      console.error(e);
    }
  };

  const allRedirects = useMemo(() => {
    const combined = [
      ...firestoreRedirects,
      ...systemRedirects.map(sr => ({ ...sr, id: sr.id }))
    ];
    return combined;
  }, [firestoreRedirects, systemRedirects]);

  const filteredRedirects = useMemo(() => {
    return allRedirects.filter(r => {
      if (activeFilter === 'system' && !r.isSystem) return false;
      if (activeFilter === 'custom' && r.isSystem) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (r.source && r.source.toLowerCase().includes(q)) || (r.target && r.target.toLowerCase().includes(q));
    });
  }, [allRedirects, activeFilter, searchQuery]);

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold mb-1 font-display">301 Redirects (Weiterleitungen)</h3>
          <p className="text-sm opacity-70 max-w-2xl">
            Hier werden alle permanenten (301) Weiterleitungen verwaltet – inklusive der automatisch generierten System-Redirects für umgezogene Kategorien & Betriebe.
          </p>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-black/5 border border-black/10 rounded-xl p-4">
          <div className="text-xs uppercase font-bold opacity-60 mb-1">Gesamt Aktive 301-Redirects</div>
          <div className="text-2xl font-black font-mono text-[#0F4C2E]">{allRedirects.length}</div>
          <div className="text-xs opacity-70 mt-1">In Express, static _redirects & SSG</div>
        </div>
        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4">
          <div className="text-xs uppercase font-bold text-emerald-800 mb-1">Kategorie-Umzug (System)</div>
          <div className="text-2xl font-black font-mono text-emerald-700">{systemRedirects.length}</div>
          <div className="text-xs text-emerald-800/80 mt-1">Automatisch 301 abgesichert (DE & NL)</div>
        </div>
        <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-4">
          <div className="text-xs uppercase font-bold text-blue-800 mb-1">Manuell (Firestore)</div>
          <div className="text-2xl font-black font-mono text-blue-700">{firestoreRedirects.length}</div>
          <div className="text-xs text-blue-800/80 mt-1">Individuell angelegte Weiterleitungen</div>
        </div>
      </div>
      
      {/* Form for manual redirects */}
      <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-3 items-end mb-8 bg-black/5 p-5 rounded-xl border border-black/10">
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold uppercase mb-1.5 opacity-70">Ausgangs-URL (z.B. /alte-seite)</label>
          <input value={source} onChange={e=>setSource(e.target.value)} required placeholder="/alte-seite" className="w-full px-3 py-2 bg-white border border-black/10 rounded focus:outline-none text-sm font-mono" />
        </div>
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold uppercase mb-1.5 opacity-70">Ziel-URL (z.B. /neue-seite)</label>
          <input value={target} onChange={e=>setTarget(e.target.value)} required placeholder="/neue-seite" className="w-full px-3 py-2 bg-white border border-black/10 rounded focus:outline-none text-sm font-mono" />
        </div>
        <button type="submit" className={`w-full md:w-auto px-6 py-2 text-sm font-medium transition-colors ${theme.primaryBtn} ${activeThemeKey === 'modern' ? 'rounded-none' : 'rounded-md'}`}>Hinzufügen</button>
      </form>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div className="flex items-center gap-1.5 bg-black/5 p-1 rounded-lg border border-black/10 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${activeFilter === 'all' ? 'bg-white shadow-xs text-[#1B211D]' : 'opacity-60 hover:opacity-100'}`}
          >
            Alle ({allRedirects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('system')}
            className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${activeFilter === 'system' ? 'bg-white shadow-xs text-emerald-800' : 'opacity-60 hover:opacity-100'}`}
          >
            System-Redirects ({systemRedirects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('custom')}
            className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${activeFilter === 'custom' ? 'bg-white shadow-xs text-blue-800' : 'opacity-60 hover:opacity-100'}`}
          >
            Manuell ({firestoreRedirects.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="URLs filtern..."
            className="w-full pl-3 pr-8 py-1.5 text-xs bg-white border border-black/15 rounded-lg focus:outline-none focus:border-[#0F4C2E]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs opacity-50 hover:opacity-100"
            >
              ✕
            </button>
          )}
        </div>
      </div>
      
      {loading ? (
        <p className="opacity-70 text-sm py-8 text-center">Lade Weiterleitungen...</p>
      ) : filteredRedirects.length === 0 ? (
        <p className="text-sm opacity-70 italic py-8 text-center">Keine Weiterleitungen gefunden.</p>
      ) : (
        <div className="overflow-x-auto border border-black/10 rounded-xl bg-white shadow-2xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-black/10 bg-black/5 opacity-80 text-xs uppercase tracking-wider font-bold">
                <th className="py-3 px-4 font-bold">Sprache</th>
                <th className="py-3 px-4 font-bold">Ausgangs-URL (Alt)</th>
                <th className="py-3 px-4 font-bold">Ziel-URL (Neu)</th>
                <th className="py-3 px-4 font-bold">Typ / Status</th>
                <th className="py-3 px-4 font-bold text-right">Aktion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filteredRedirects.map(r => (
                <tr key={r.id} className="hover:bg-black/2 transition-colors text-xs">
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span className="text-base select-none" title={r.source?.startsWith('/nl') ? 'Niederländisch' : 'Deutsch'}>
                      {r.source?.startsWith('/nl') ? '🇳🇱' : '🇩🇪'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-medium text-[#B91C1C]">
                    {r.source}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-medium text-[#0F4C2E]">
                    <span className="text-black/40 mr-1.5">➔</span>
                    {r.target}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    {r.isSystem ? (
                      r.statusCode === 302 ? (
                        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded text-[14.5px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          302 Temporär ({r.type || 'Deaktiviert'})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[14.5px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          301 Permanent ({r.type || 'Kategorie'})
                        </span>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-[14.5px] font-bold">
                        {r.statusCode === 302 ? '302 Manuell' : '301 Manuell'}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                    {r.isSystem ? (
                      <span className="text-[14.5px] opacity-40 font-medium italic">Aktiv (Geschützt)</span>
                    ) : (
                      <button onClick={() => handleDelete(r.id)} className="text-red-500 hover:text-red-700 p-1.5 transition-colors rounded hover:bg-red-50" title="Löschen">
                        <Trash2 className="w-3.5 h-3.5"/>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminDashboard({ theme, activeThemeKey, businesses, setBusinesses, onBusinessAdded, onRefreshBusinesses, token, setToken, reviewsEnabled, setReviewsEnabled, seoSettings, setSeoSettings, designSettings, setDesignSettings, ads, setAds, pricingSettings, setPricingSettings, onBack, onOpenAuftragsboerse }: any) {

  const { t } = useTranslation();
  const { currentUser, userProfile } = useAuth();
  const [view, setView] = useState<'list' | 'add' | 'edit'>('list');
  const [activeTab, setActiveTab] = useState<'entries' | 'users' | 'widgets' | 'seo' | 'design' | 'pricing' | 'reviews' | 'abrechnung' | 'werbung' | 'news' | 'redirects' | 'scripts' | 'test_kachel' | 'claims' | 'questions' | 'tenders' | 'events' | 'hero_header'>('entries');
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [generatorBusiness, setGeneratorBusiness] = useState<Business | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isRefreshingReviews, setIsRefreshingReviews] = useState(false);

  useEffect(() => {
    if (activeTab === 'reviews' && onRefreshBusinesses) {
      setIsRefreshingReviews(true);
      onRefreshBusinesses(true).finally(() => setIsRefreshingReviews(false));
    }
  }, [activeTab]);

  const [pendingClaimsCount, setPendingClaimsCount] = useState<number>(0);

  useEffect(() => {
    const isUserAdmin = userProfile?.role === 'admin' || isAdminEmail(currentUser?.email);
    if (!isUserAdmin) return;
    try {
      const q = query(collection(db, 'claims'), where('status', '==', 'pending'));
      const unsub = onSnapshot(q, (snapshot) => {
        setPendingClaimsCount(snapshot.size);
      }, (err) => {
        console.warn('Could not listen to pending claims:', err);
      });
      return () => unsub();
    } catch (e) {
      console.warn('Claims listener error:', e);
    }
  }, [currentUser?.email, userProfile?.role]);

  const [activeAdminCategory, setActiveAdminCategory] = useState<string>('Alle');
  const [activeAdminLocation, setActiveAdminLocation] = useState<string>('Alle');
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [deactivatingBusiness, setDeactivatingBusiness] = useState<Business | null>(null);
  const [deactivationType, setDeactivationType] = useState<'301' | '302'>('301');
  const [deactivationReason, setDeactivationReason] = useState<string>('');
  const [approvingBusinessId, setApprovingBusinessId] = useState<string | null>(null);

  const handleLogout = () => {
    signOut(auth);
    onBack();
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    try {
      await deleteDoc(doc(db, 'businesses', id));
      setBusinesses((businesses: Business[]) => businesses.filter(b => b.id !== id));
      invalidateCache(CACHE_KEYS.BUSINESSES);
      bumpRemoteBusinessesVersion(db);
    } catch (e) {
      console.error(e);
      alert('Fehler beim Löschen');
    }
  };

  const updateBusinessInFirestore = async (businessId: string, transform: (b: Business) => Business) => {
    let updatedBusiness: Business | null = null;
    setBusinesses((prev: Business[]) => prev.map(b => {
      if (b.id === businessId) {
        updatedBusiness = transform(b);
        return updatedBusiness;
      }
      return b;
    }));
    
    if (updatedBusiness) {
      // Also update local cache so approved reviews persist locally even if Firestore rejects or quotas out!
      const cached = getCachedItem<Business[]>(CACHE_KEYS.BUSINESSES, CACHE_TTLS.BUSINESSES, true) || [];
      const updatedCache = cached.map(b => b.id === businessId ? updatedBusiness! : b);
      if (!cached.find(b => b.id === businessId)) {
        updatedCache.push(updatedBusiness);
      }
      setCachedItem(CACHE_KEYS.BUSINESSES, updatedCache);

      try {
        await setDoc(doc(db, 'businesses', businessId), updatedBusiness);
        bumpRemoteBusinessesVersion(db);
      } catch(e) {
        console.warn("Firestore update delayed or quota exceeded, preserved in local cache:", e);
      }
    }
  };

  const handleReviewAction = async (businessId: string, reviewId: string, action: 'approve' | 'reject' | 'delete' | 'reply', replyText?: string) => {
    // 1. Optimistic UI update and cache update
    setBusinesses((prev: Business[]) => prev.map(b => {
      if (b.id === businessId) {
        let updatedReviews = b.reviews || [];
        if (action === 'approve') {
          updatedReviews = updatedReviews.map(r => r.id === reviewId ? { ...r, status: 'approved' } : r);
        } else if (action === 'reject' || action === 'delete') {
          updatedReviews = updatedReviews.filter(r => r.id !== reviewId);
        } else if (action === 'reply' && replyText !== undefined) {
          updatedReviews = updatedReviews.map(r => r.id === reviewId ? { ...r, ownerReply: replyText } : r);
        }
        const updated = { ...b, reviews: updatedReviews };
        
        // Cache update
        const cached = getCachedItem<Business[]>(CACHE_KEYS.BUSINESSES, CACHE_TTLS.BUSINESSES, true) || [];
        const updatedCache = cached.map(cb => cb.id === businessId ? updated : cb);
        if (!cached.find(cb => cb.id === businessId)) updatedCache.push(updated);
        setCachedItem(CACHE_KEYS.BUSINESSES, updatedCache);

        return updated;
      }
      return b;
    }));

    // 2. Call serverless API with admin privileges
    try {
      const response = await fetch('/api/manage-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, reviewId, action, replyText })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      const result = await response.json();
      if (result.version) {
        setLocalVersion(CACHE_KEYS.BUSINESSES_VERSION, result.version);
      }
    } catch (apiErr) {
      console.warn('Backend API /api/manage-review failed or unavailable, falling back to direct Firestore updateDoc:', apiErr);
      try {
        const { doc, updateDoc } = await import('firebase/firestore');
        const currentBus = businesses.find((b: Business) => b.id === businessId);
        if (currentBus) {
          let updatedReviews = currentBus.reviews || [];
          if (action === 'approve') {
            updatedReviews = updatedReviews.map(r => r.id === reviewId ? { ...r, status: 'approved' } : r);
          } else if (action === 'reject' || action === 'delete') {
            updatedReviews = updatedReviews.filter(r => r.id !== reviewId);
          } else if (action === 'reply' && replyText !== undefined) {
            updatedReviews = updatedReviews.map(r => r.id === reviewId ? { ...r, ownerReply: replyText } : r);
          }
          await updateDoc(doc(db, 'businesses', businessId), { reviews: updatedReviews });
          bumpRemoteBusinessesVersion(db);
        }
      } catch (fallbackErr) {
        console.error('Failed to persist review update in Firestore:', fallbackErr);
        alert('Fehler beim Speichern der Bewertung in der Datenbank. Bitte versuchen Sie es erneut.');
      }
    }
  };

  if (!currentUser) {
    return <Login theme={theme} activeThemeKey={activeThemeKey} onBack={onBack} />;
  }

  const isAdmin = userProfile?.role === 'admin' || isAdminEmail(currentUser?.email);

  const ownerBusinessId = userProfile?.businessId || (userProfile as any)?.ownedBusinessId;
  const currentUid = currentUser?.uid;
  const normalizedUserEmail = currentUser?.email ? currentUser.email.toLowerCase().trim() : '';

  const allowedBusinesses = isAdmin 
    ? businesses 
    : businesses.filter((b: Business) => 
        (ownerBusinessId && b.id === ownerBusinessId) || 
        (currentUid && b.ownerId === currentUid) || 
        (userProfile?.uid && b.ownerId === userProfile?.uid) || 
        (b.ownerEmail && normalizedUserEmail && b.ownerEmail.toLowerCase().trim() === normalizedUserEmail)
      );

  // Security guard: If a non-admin is in view 'add', reset to 'list'
  if (view === 'add' && !isAdmin) {
    setView('list');
  }

  // Security guard: If non-admin has activeTab that is admin-only, reset to entries
  const ownerAllowedTabs = ['entries', 'events', 'reviews', 'widgets', 'abrechnung'];
  if (!isAdmin && !ownerAllowedTabs.includes(activeTab)) {
    setActiveTab('entries');
  }



  if (view === 'add' || view === 'edit') {
    return (
      <AdminPanel 
        theme={theme} 
        activeThemeKey={activeThemeKey} 
        businesses={businesses}
        setBusinesses={setBusinesses}
        onBusinessAdded={() => { onBusinessAdded(); setView('list'); }} 
        onCancel={() => setView('list')} 
        token={token}
        businessToEdit={editingBusiness}
        isAdmin={isAdmin}
      />
    );
  }

  const filteredAdminBusinesses = allowedBusinesses.filter((bus: Business, idx: number, arr: Business[]) => {
    // Defense-in-depth: ensure each business ID appears at most once in the admin list
    if (arr.findIndex(b => b.id === bus.id) !== idx) return false;

    let matchesCategory = true;
    if (activeAdminCategory === 'In Prüfung') {
      matchesCategory = bus.status === 'pending';
    } else if (activeAdminCategory === 'Aktiv') {
      matchesCategory = bus.status !== 'pending' && bus.isActive !== false;
    } else if (activeAdminCategory === 'Beansprucht') {
      matchesCategory = isBusinessClaimed(bus);
    } else if (activeAdminCategory === 'Deaktiviert') {
      matchesCategory = isBusinessDeactivated(bus);
    } else if (activeAdminCategory !== 'Alle') {
      const inAdditional = bus.additionalCategories?.some(ac => ac.category === activeAdminCategory || ac.subcategory === activeAdminCategory);
      matchesCategory = bus.category === activeAdminCategory || bus.subcategory === activeAdminCategory || !!inAdditional;
    }

    const busLocation = extractLocation(bus);
    const matchesLocation = activeAdminLocation === 'Alle' || busLocation === activeAdminLocation;
    
    const searchStr = adminSearchQuery.toLowerCase();
    const matchesSearch = !searchStr || 
                          bus.name.toLowerCase().includes(searchStr) || 
                          (bus.description && bus.description.toLowerCase().includes(searchStr)) ||
                          (bus.email && bus.email.toLowerCase().includes(searchStr)) ||
                          (bus.ownerEmail && bus.ownerEmail.toLowerCase().includes(searchStr));
                          
    return matchesCategory && matchesLocation && matchesSearch;
  }).sort((a, b) => a.name.localeCompare(b.name));

  // --- 2-Stufige Backend-Navigation (Variante A) ---
  type AdminCategoryKey = 'content' | 'business' | 'design' | 'tech';

  interface AdminSubTab {
    id: 'entries' | 'users' | 'widgets' | 'seo' | 'design' | 'pricing' | 'reviews' | 'abrechnung' | 'werbung' | 'news' | 'redirects' | 'scripts' | 'test_kachel' | 'claims' | 'questions' | 'tenders' | 'events' | 'hero_header';
    label: string;
    badge?: number | string;
    icon: any;
  }

  interface AdminCategoryGroup {
    key: AdminCategoryKey;
    label: string;
    shortDesc: string;
    icon: any;
    tabs: AdminSubTab[];
  }

  const pendingReviewsCount = allowedBusinesses.flatMap((b: Business) => (b.reviews || []).filter(r => r.status === 'pending')).length;
  const pendingBusinessesCount = allowedBusinesses.filter((b: Business) => b.status === 'pending').length;

  const adminCategories: AdminCategoryGroup[] = [
    {
      key: 'content',
      label: 'Inhalte & Redaktion',
      shortDesc: 'Einträge, Events, News, Reviews & Q&A',
      icon: FileText,
      tabs: [
        { id: 'entries', label: 'Einträge', badge: pendingBusinessesCount > 0 ? pendingBusinessesCount : undefined, icon: Building2 },
        { id: 'events' as const, label: 'Events & Termine', icon: Calendar },
        ...(isAdmin ? [{ id: 'news' as const, label: 'News & Aktuelles', icon: Newspaper }] : []),
        { id: 'reviews', label: 'Bewertungen', badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined, icon: Star },
        ...(isAdmin ? [{ id: 'questions' as const, label: 'Fragen & Antworten', icon: MessageSquare }] : [])
      ]
    },
    {
      key: 'business',
      label: 'Geschäft & Partner',
      shortDesc: 'Freigaben, Mitglieder, Abrechnung & Tarife',
      icon: Briefcase,
      tabs: [
        ...(isAdmin ? [
          { id: 'claims' as const, label: 'Freigaben', badge: pendingClaimsCount > 0 ? pendingClaimsCount : undefined, icon: ShieldCheck },
          { id: 'users' as const, label: 'Mitglieder', icon: Users },
          { id: 'tenders' as const, label: 'Auftragsbörse', icon: Hammer }
        ] : []),
        { id: 'abrechnung', label: 'Abrechnung', icon: CreditCard },
        ...(isAdmin ? [
          { id: 'pricing' as const, label: 'Preise & Aktionen', icon: Award },
          { id: 'werbung' as const, label: 'Werbung', icon: Sparkles }
        ] : []),
        { id: 'widgets', label: 'Widget & Siegel', icon: Sparkles }
      ]
    },
    ...(isAdmin ? [
      {
        key: 'design' as AdminCategoryKey,
        label: 'Design & Optik',
        shortDesc: 'Hero-Header, Schriften & Divider',
        icon: Palette,
        tabs: [
          { id: 'hero_header' as const, label: 'Startseite Hero-Header (10 Optionen)', icon: Layout },
          { id: 'design' as const, label: 'Design, Fonts & Divider', icon: Palette },
          { id: 'test_kachel' as const, label: 'Kachel-Layouts (15 Optionen)', icon: Layers }
        ]
      },
      {
        key: 'tech' as AdminCategoryKey,
        label: 'Technik & SEO',
        shortDesc: 'SEO, 301/302 Redirects & Skripte',
        icon: Settings,
        tabs: [
          { id: 'seo' as const, label: 'SEO & Indexierung', icon: SearchCode },
          { id: 'redirects' as const, label: 'Redirects (301/302)', icon: ArrowUpDown },
          { id: 'scripts' as const, label: 'Skripte & Tracking', icon: Code2 }
        ]
      }
    ] : [])
  ];

  const activeCategoryKey: AdminCategoryKey = adminCategories.find(cat => cat.tabs.some(t => t.id === activeTab))?.key || adminCategories[0]?.key || 'content';

  const currentCategory = adminCategories.find(c => c.key === activeCategoryKey) || adminCategories[0];

  return (
    <main className="flex-1 max-w-[1180px] mx-auto w-full px-6 py-[32px] pb-[80px]">
      <div className="flex justify-between items-center gap-4 flex-wrap mb-[22px]">
        <div>
            <h2 className="text-[26px] font-bold tracking-tight mb-[4px]">
              {isAdmin ? 'Adminbereich' : 'Unternehmens-Dashboard'}
            </h2>
            <div className="text-[14.5px] text-[#5F6B63]">
              Angemeldet als {currentUser?.email}
              {!isAdmin && allowedBusinesses.length === 1 && (
                <span className="font-semibold text-[#0F4C2E]"> · Inhaber von {allowedBusinesses[0].name}</span>
              )}
            </div>
        </div>
        <button 
          onClick={handleLogout}
          className="bg-white border border-[#E7E2DA] rounded-md px-[18px] py-[10px] text-[14px] font-medium cursor-pointer hover:border-[#0F4C2E] hover:text-[#0F4C2E] transition-colors"
        >
          Abmelden
        </button>
      </div>

      {isAdmin && pendingClaimsCount > 0 && (
        <div className="mb-6 p-4.5 rounded-xl bg-[#FFF8F1] border-2 border-[#FBD9BC] flex items-center justify-between gap-4 shadow-sm flex-wrap">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#F2761B]/15 text-[#D65F0C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-[15.5px] text-[#1B211D]">
                {pendingClaimsCount === 1 
                  ? '1 neue Übernahme-Anfrage wartet auf Freigabe' 
                  : `${pendingClaimsCount} offene Übernahme-Anfragen warten auf Freigabe`}
              </div>
              <p className="text-xs text-[#5F6B63] m-0 mt-0.5">
                Ein Inhaber hat einen Basiseintrag beansprucht. Bitte prüfen Sie die Angaben im Reiter „Freigaben“.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('claims')}
            className="bg-[#0F4C2E] hover:bg-[#06301C] text-white px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 shadow-xs flex items-center gap-1.5"
          >
            <span>Zu den Freigaben</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isAdmin ? (
        /* Übersichtliche Inhaber-Navigation */
        <div className="mb-6 bg-white border border-[#EDE8E0] rounded-xl p-2 flex flex-wrap items-center gap-2 shadow-xs">
          {[
            { id: 'entries' as const, label: 'Mein Unternehmen', icon: Building2 },
            { id: 'events' as const, label: 'Events & Termine', icon: Calendar },
            { id: 'reviews' as const, label: 'Kundenbewertungen', icon: Star, badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined },
            { id: 'widgets' as const, label: 'Trust-Siegel & Widget', icon: Sparkles },
            { id: 'abrechnung' as const, label: 'Abrechnung & Premium', icon: CreditCard },
          ].map((tab) => {
            const isTabActive = activeTab === tab.id;
            const TabIcon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer inline-flex items-center gap-2 ${
                  isTabActive
                    ? 'bg-[#0F4C2E] text-white shadow-sm'
                    : 'text-[#5F6B63] hover:text-[#1B211D] hover:bg-[#FAF8F5]'
                }`}
              >
                <TabIcon className={`w-4 h-4 ${isTabActive ? 'text-white' : 'text-[#8A928B]'}`} />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className={`text-[14px] font-extrabold px-1.5 py-0.5 rounded-sm ${
                    isTabActive ? 'bg-white text-[#0F4C2E]' : 'bg-[#F2761B] text-white'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        /* 2-Stufiges Navigationsmenü (Admin) */
        <div className="mb-6 space-y-2.5">
          {/* Ebene 1: Hauptkategorien */}
          <div className={`grid gap-2 ${adminCategories.length <= 2 ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
            {adminCategories.map((category) => {
              const isCategoryActive = activeCategoryKey === category.key;
              const CategoryIcon = category.icon;
              
              // Total pending badge inside this category
              const totalCategoryBadge = category.tabs.reduce((sum, t) => sum + (typeof t.badge === 'number' ? t.badge : 0), 0);

              return (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => {
                    if (!isCategoryActive && category.tabs.length > 0) {
                      setActiveTab(category.tabs[0].id);
                    }
                  }}
                  className={`relative text-left p-3 sm:p-3.5 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                    isCategoryActive
                      ? 'bg-[#0F4C2E] border-[#0F4C2E] text-white shadow-md ring-2 ring-[#0F4C2E]/20'
                      : 'bg-white border-[#EDE8E0] text-[#1B211D] hover:border-[#0F4C2E]/40 hover:bg-[#FAF8F5]'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isCategoryActive
                      ? 'bg-white/15 text-[#F2761B]'
                      : 'bg-[#FAF8F5] border border-[#EDE8E0] text-[#5F6B63]'
                  }`}>
                    <CategoryIcon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs sm:text-sm truncate leading-tight">
                        {category.label}
                      </span>
                      {totalCategoryBadge > 0 && (
                        <span className="bg-[#F2761B] text-white text-[14px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0">
                          {totalCategoryBadge}
                        </span>
                      )}
                    </div>
                    <div className={`text-[14.5px] truncate mt-0.5 ${
                      isCategoryActive ? 'text-white/75' : 'text-[#8A928B]'
                    }`}>
                      {category.shortDesc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Ebene 2: Unterreiter der aktiven Kategorie */}
          <div className="bg-white border border-[#EDE8E0] rounded-xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#8A928B] uppercase tracking-wider border-r border-[#EDE8E0] mr-1">
              <span>{currentCategory.label}:</span>
            </div>

            {currentCategory.tabs.map((tab) => {
              const isTabActive = activeTab === tab.id;
              const TabIcon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer inline-flex items-center gap-2 ${
                    isTabActive
                      ? 'bg-[#E8F1EB] text-[#0F4C2E] font-bold border border-[#0F4C2E]/25 shadow-xs'
                      : 'text-[#5F6B63] hover:text-[#1B211D] hover:bg-[#FAF8F5] border border-transparent'
                  }`}
                >
                  <TabIcon className={`w-4 h-4 ${isTabActive ? 'text-[#0F4C2E]' : 'text-[#8A928B]'}`} />
                  <span>{tab.label}</span>

                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span className={`text-[14px] font-extrabold px-1.5 py-0.5 rounded-sm ${
                      isTabActive ? 'bg-[#0F4C2E] text-white' : 'bg-[#F2761B] text-white'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'entries' ? (
        <>
          <div className="bg-white border border-[#EDE8E0] rounded-lg p-6 shadow-[0_10px_30px_rgba(27,33,29,0.06)]">
          {isAdmin ? (
            <div className="flex flex-col gap-[16px] mb-[24px]">
              <div className="flex gap-[12px] flex-wrap items-center">
                <input 
                  placeholder="Unternehmen, E-Mail oder Text suchen..." 
                  value={adminSearchQuery}
                  onChange={(e) => setAdminSearchQuery(e.target.value)}
                  className="flex-1 min-w-[220px] border border-[#E7E2DA] rounded-md px-3.5 py-2.5 text-[15px] bg-[#FAF8F5] focus:outline-none focus:border-[#0F4C2E]"
                />
                <button 
                  onClick={() => { setEditingBusiness(null); setView('add'); }}
                  className="bg-[#0F4C2E] text-white border-none rounded-md px-5 py-2.5 text-[14.5px] font-semibold cursor-pointer hover:bg-[#06301C] transition-colors ml-auto"
                >
                  + Neues Unternehmen
                </button>
              </div>
              
              <div className="flex gap-2 flex-wrap mb-4 items-center">
                <div className="flex gap-2 flex-wrap flex-1">
                  {['Alle', 'Aktiv', 'Beansprucht', 'Deaktiviert', 'In Prüfung', ...categories.map(c => c.name)].map(c => (
                    <button 
                      key={c}
                      onClick={() => setActiveAdminCategory(c)}
                      className={`border rounded-md px-3 py-1.5 text-[14.5px] cursor-pointer transition-colors ${activeAdminCategory === c ? 'bg-[#0F4C2E] text-white border-[#0F4C2E]' : 'bg-[#FAF8F5] text-[#4A544D] border-[#E7E2DA] hover:border-[#0F4C2E]'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <select
                  value={activeAdminLocation}
                  onChange={(e) => setActiveAdminLocation(e.target.value)}
                  className="border border-[#E7E2DA] rounded-md px-3 py-1.5 text-[14.5px] bg-[#FAF8F5] focus:outline-none focus:border-[#0F4C2E]"
                >
                  <option value="Alle">Alle Ortsteile</option>
                  {Array.from(new Set(allowedBusinesses.map((b: Business) => extractLocation(b)))).filter(d => d && d !== 'Hallenberg' && d !== 'Winterberg-Siedlinghausen').sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="mb-5 pb-4 border-b border-[#EDE8E0] flex items-center justify-between flex-wrap gap-3">
              <div>
                <h3 className="font-display text-[19px] font-bold text-[#1B211D] m-0">
                  {allowedBusinesses.length === 1 ? allowedBusinesses[0].name : 'Ihr Unternehmensprofil'}
                </h3>
                <p className="text-xs text-[#5F6B63] mt-0.5 m-0">
                  Verwalten Sie die Daten, Ansprechpartner, Leistungen und Inhalte Ihres offiziellen Eintrags.
                </p>
              </div>
            </div>
          )}
          
          <div className="grid gap-[8px]">
            {filteredAdminBusinesses.map((bus: Business, i: number, arr: Business[]) => {
              const firstLetter = bus.name.charAt(0).toUpperCase();
              const prevLetter = i > 0 ? arr[i-1].name.charAt(0).toUpperCase() : '';
              const showHeader = firstLetter !== prevLetter;
              
              return (
                <React.Fragment key={`${bus.id}-${i}`}>
                  {showHeader && (
                    <div className="flex items-center gap-[12px] mt-[16px] mb-[8px]">
                      <span className="text-[15px] font-bold text-[#0F4C2E] bg-[#E8F1EB] rounded-full min-w-[28px] h-[28px] flex items-center justify-center">
                        {firstLetter}
                      </span>
                      <div className="flex-1 border-t-2 border-dotted border-[#E7E2DA]"></div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-[14px] items-center border border-[#EDE8E0] rounded-md px-4 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-[9px] flex-wrap">
                        <span className="font-semibold text-[15.5px]">{bus.name}</span>
                        {bus.isPremium && <span className="bg-[#FFF1E4] text-[#D65F0C] rounded px-2 py-0.5 text-[14.5px] font-bold">PREMIUM</span>}
                        {(bus.ownerEmail || bus.ownerId) && (
                          <span
                            className="bg-[#E8F1EB] text-[#0F4C2E] border border-[#C5DFCE] rounded px-2 py-0.5 text-[14.5px] font-bold inline-flex items-center gap-1"
                            title={bus.ownerEmail ? `Beansprucht von: ${bus.ownerEmail}` : 'Vom Inhaber beansprucht'}
                          >
                            <ShieldCheck className="w-3 h-3 shrink-0" />
                            <span>BEANSPRUCHT{bus.ownerEmail ? ` (${bus.ownerEmail})` : ''}</span>
                          </span>
                        )}
                        {isBusinessDeactivated(bus) ? (
                          <span className="bg-[#FBEAE7] text-[#C0392B] border border-[#FCD5CC] rounded px-2 py-0.5 text-[14.5px] font-bold inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            DEAKTIVIERT ({(bus as any).deactivationRedirectType || '301'})
                          </span>
                        ) : bus.status === 'pending' ? (
                          <span className="bg-[#FDF3D3] text-[#96700B] rounded px-2 py-0.5 text-[14.5px] font-bold">IN PRÜFUNG</span>
                        ) : (
                          <span className="bg-[#E8F1EB] text-[#0F4C2E] rounded px-2 py-0.5 text-[14.5px] font-bold">AKTIV</span>
                        )}
                      </div>
                      <div className="text-[14.5px] text-[#5F6B63] mt-[3px]">
                        {bus.category} {bus.subcategory ? `· ${bus.subcategory}` : ''} {bus.district ? `· ${bus.district}` : ''}
                      </div>
                    </div>
                    <div className="flex gap-[8px] items-center flex-wrap">
                      {isAdmin && (
                        isBusinessDeactivated(bus) ? (
                          <button 
                            onClick={async () => {
                              const updated: Business = {
                                ...bus,
                                isActive: true,
                                deactivationRedirectType: undefined,
                                deactivationReason: undefined,
                                deactivatedAt: undefined
                              };
                              try {
                                await setDoc(doc(db, 'businesses', bus.id), updated, { merge: true });
                                try {
                                  await deleteDoc(doc(db, 'redirects', `deact-${bus.id}-de`));
                                  await deleteDoc(doc(db, 'redirects', `deact-${bus.id}-nl`));
                                } catch(e) {}
                                invalidateCache(CACHE_KEYS.BUSINESSES);
                                invalidateCache(CACHE_KEYS.REDIRECTS);
                                bumpRemoteBusinessesVersion(db);
                                setBusinesses((prev: Business[]) => prev.map((b: Business) => b.id === bus.id ? updated : b));
                              } catch (e) {
                                console.error("Reactivation error", e);
                                alert("Fehler beim Aktivieren");
                              }
                            }}
                            className="bg-[#E8F1EB] text-[#0F4C2E] hover:bg-[#D6E7DC] border-none rounded-md px-3.5 py-2 text-[14.5px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5"
                            title="Profil reaktivieren und Weiterleitungen aufheben"
                          >
                            <Eye className="w-4 h-4" />
                            <span>Aktivieren</span>
                          </button>
                        ) : bus.status !== 'pending' ? (
                          <button 
                            onClick={() => {
                              setDeactivatingBusiness(bus);
                              setDeactivationType((bus as any).deactivationRedirectType || '301');
                              setDeactivationReason((bus as any).deactivationReason || '');
                            }}
                            className="bg-[#FFF0ED] text-[#C0392B] hover:bg-[#FCD5CC] border border-[#FCD5CC] rounded-md px-3.5 py-2 text-[14.5px] font-medium cursor-pointer transition-colors inline-flex items-center gap-1.5"
                            title="Unternehmen deaktivieren und Weiterleitung einrichten"
                          >
                            <EyeOff className="w-4 h-4" />
                            <span>Deaktivieren</span>
                          </button>
                        ) : null
                      )}

                      {isAdmin && bus.status === 'pending' && (
                        <button 
                          disabled={approvingBusinessId === bus.id}
                          onClick={async () => {
                            if (approvingBusinessId === bus.id) return;
                            setApprovingBusinessId(bus.id);
                            try {
                              const res = await fetch('/api/approve-business', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ id: bus.id })
                              });
                              
                              if (!res.ok) {
                                let errMsg = 'Serverfehler beim Freischalten';
                                try {
                                  const errJson = await res.json();
                                  if (errJson.error) errMsg = errJson.error;
                                } catch (_) {}
                                throw new Error(errMsg);
                              }
                              
                              const updated: Business = { ...bus, status: 'approved', isActive: true };
                              const nextBusinesses = businesses.map((b: Business) => b.id === bus.id ? updated : b);
                              setBusinesses(nextBusinesses);
                              setCachedItem(CACHE_KEYS.BUSINESSES, nextBusinesses);
                              invalidateCache(CACHE_KEYS.BUSINESSES);
                              try {
                                await bumpRemoteBusinessesVersion(db);
                              } catch(e) {}
                              if (typeof onRefreshBusinesses === 'function') {
                                await onRefreshBusinesses(true);
                              } else if (typeof onBusinessAdded === 'function') {
                                onBusinessAdded();
                              }
                            } catch (e: any) {
                              console.error("Approve error:", e);
                              alert("Fehler beim Freischalten: " + (e?.message || 'Unbekannter Fehler'));
                            } finally {
                              setApprovingBusinessId(null);
                            }
                          }}
                          className="bg-[#E8F1EB] text-[#0F4C2E] border-none rounded-md px-3.5 py-2 text-[14.5px] font-medium cursor-pointer hover:bg-[#D6E7DC] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {approvingBusinessId === bus.id ? 'Wird freigegeben...' : 'Freigeben'}
                        </button>
                      )}

                      <button 
                        onClick={() => { setGeneratorBusiness(bus); setIsGeneratorOpen(true); }}
                        className="bg-[#E8F1EB] text-[#0F4C2E] hover:bg-[#D6E7DC] border-none rounded-md px-3.5 py-2 text-[14.5px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5"
                        title="Trust-Siegel & Bewertungs-Widget konfigurieren"
                      >
                        <span>⚡ Widget</span>
                      </button>

                      <a
                        href={getBusinessPath(bus)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#FAF8F5] text-[#5F6B63] border border-[#EDE8E0] hover:bg-[#EAE5DB] hover:text-[#1B211D] rounded-md px-3 py-2 text-[14.5px] font-medium transition-colors inline-flex items-center gap-1"
                        title="Öffentliches Profil im Verzeichnis anzeigen"
                      >
                        <span>Live-Profil</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button 
                        onClick={() => { setEditingBusiness(bus); setView('edit'); }}
                        className={`${isAdmin ? 'bg-[#F3F0EA] hover:bg-[#EAE5DB] text-[#1B211D]' : 'bg-[#0F4C2E] hover:bg-[#06301C] text-white shadow-sm'} border-none rounded-md px-4 py-2 text-[14.5px] font-semibold cursor-pointer transition-colors`}
                      >
                        {isAdmin ? 'Bearbeiten' : 'Profil bearbeiten'}
                      </button>

                      {!isAdmin && !bus.isPremium && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('abrechnung')}
                          className="bg-[#FFF1E4] text-[#D65F0C] hover:bg-[#FCE6D3] border border-[#F2761B]/30 rounded-md px-3 py-2 text-[14.5px] font-bold cursor-pointer transition-colors"
                        >
                          🌟 Auf Premium upgraden
                        </button>
                      )}

                      {isAdmin && (
                        <button 
                          onClick={() => handleDelete(bus.id)}
                          className="bg-[#FBEAE7] text-[#C0392B] border-none rounded-md px-3.5 py-2 text-[14.5px] font-medium cursor-pointer hover:bg-[#FADBD5]"
                        >
                          Löschen
                        </button>
                      )}
                </div>
              </div>
            </React.Fragment>
            );
          })}
            {filteredAdminBusinesses.length === 0 && (
              <div className="border border-dashed border-[#D8D2C8] rounded-xl p-8 text-center bg-[#FAF8F5]">
                <ShieldCheck className="w-12 h-12 text-[#0F4C2E] mx-auto mb-3 opacity-80" />
                <h3 className="font-display text-[18px] font-bold text-[#1B211D] mb-1">
                  {isAdmin ? 'Keine Einträge gefunden.' : 'Noch kein Unternehmenseintrag zugeordnet'}
                </h3>
                <p className="text-sm text-[#5F6B63] max-w-[55ch] mx-auto mb-4">
                  {isAdmin 
                    ? 'Es wurden keine Unternehmen passend zu den aktuellen Such- und Filterkriterien gefunden.' 
                    : 'Ihr Konto ist derzeit noch keinem freigegebenen Unternehmenseintrag zugeordnet. Wenn Sie kürzlich einen Antrag auf Profil-Übernahme eingereicht haben, wird dieser aktuell durch das Redaktionsteam geprüft.'}
                </p>
                {!isAdmin && (
                  <div className="inline-flex items-center gap-2 text-xs bg-white border border-[#E7E2DA] rounded-lg px-4 py-2 text-[#5F6B63]">
                    <span>Angemeldet mit:</span>
                    <strong className="text-[#1B211D]">{currentUser?.email}</strong>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Schnell-Deaktivierungs Modal mit 301 / 302 Auswahl */}
        {deactivatingBusiness && (
          <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white rounded-sm max-w-lg w-full p-6 shadow-2xl border border-[#EDE8E0] relative animate-in zoom-in-95">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E7E2DA]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                    <EyeOff className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1B211D] m-0">Unternehmen deaktivieren</h3>
                    <div className="text-xs text-[#5F6B63]">{deactivatingBusiness.name}</div>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => setDeactivatingBusiness(null)}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer"
                  title="Schließen"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-sm text-[#1B211D]">
                <p className="text-xs text-[#5F6B63] leading-relaxed bg-[#FAF8F5] p-3 rounded-lg border border-[#E7E2DA]">
                  Das Profil wird für Besucher gesperrt und aus Suche, Karte, Kategorien sowie Sitemap entfernt. 
                  Jeder direkte Aufruf der URL wird automatisch auf die Übersichtsseite weitergeleitet.
                </p>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1B211D] mb-2">
                    Art der Weiterleitung (HTTP-Statuscode):
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-start gap-3 p-3 rounded-xl border border-[#E7E2DA] hover:border-red-400 cursor-pointer transition-colors bg-white">
                      <input 
                        type="radio" 
                        name="modalRedirectType" 
                        value="301" 
                        checked={deactivationType === '301'} 
                        onChange={() => setDeactivationType('301')}
                        className="accent-[#0F4C2E] mt-0.5 w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <div className="font-bold text-red-700 text-xs">301 – Permanent weiterleiten (Empfohlen für dauerhaft geschlossene Betriebe)</div>
                        <div className="text-[14.5px] text-[#5F6B63] mt-0.5">
                          Suchmaschinen übertragen das Link-Gewicht auf die Übersichtsseite und entfernen das Profil mittelfristig aus dem Suchindex.
                        </div>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 p-3 rounded-xl border border-[#E7E2DA] hover:border-amber-400 cursor-pointer transition-colors bg-white">
                      <input 
                        type="radio" 
                        name="modalRedirectType" 
                        value="302" 
                        checked={deactivationType === '302'} 
                        onChange={() => setDeactivationType('302')}
                        className="accent-[#0F4C2E] mt-0.5 w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <div className="font-bold text-amber-700 text-xs">302 – Temporär weiterleiten (Für Umbau, Pause, Saisonende)</div>
                        <div className="text-[14.5px] text-[#5F6B63] mt-0.5">
                          Suchmaschinen behalten das Ranking im Suchindex, sodass die Seite bei späterer Reaktivierung sofort wieder rankt.
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1B211D] mb-1.5">
                    Grund / Notiz (optional):
                  </label>
                  <input 
                    type="text" 
                    value={deactivationReason}
                    onChange={(e) => setDeactivationReason(e.target.value)}
                    placeholder="z.B. Betriebsurlaub bis 01.11. oder Aufgabe"
                    className="w-full border border-[#E7E2DA] rounded-lg px-3 py-2 text-xs bg-white focus:outline-none focus:border-[#0F4C2E]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-[#E7E2DA]">
                <button 
                  type="button"
                  onClick={() => setDeactivatingBusiness(null)}
                  className="px-4 py-2 rounded-lg border border-[#E7E2DA] text-xs font-semibold text-[#5F6B63] hover:bg-gray-100 cursor-pointer"
                >
                  Abbrechen
                </button>
                <button 
                  type="button"
                  onClick={async () => {
                    if (!deactivatingBusiness) return;
                    const bus = deactivatingBusiness;
                    const updated: Business = {
                      ...bus,
                      isActive: false,
                      deactivationRedirectType: deactivationType,
                      deactivationReason: deactivationReason || undefined,
                      deactivatedAt: new Date().toISOString()
                    };
                    try {
                      await setDoc(doc(db, 'businesses', bus.id), updated, { merge: true });
                      const pathDe = getBusinessPath(bus, 'de');
                      const pathNl = getBusinessPath(bus, 'nl');
                      await setDoc(doc(db, 'redirects', `deact-${bus.id}-de`), {
                        source: pathDe,
                        target: '/alle-unternehmen',
                        statusCode: deactivationType,
                        businessId: bus.id,
                        reason: deactivationReason || 'deactivated',
                        createdAt: new Date().toISOString()
                      });
                      await setDoc(doc(db, 'redirects', `deact-${bus.id}-nl`), {
                        source: pathNl,
                        target: '/nl/alle-bedrijven',
                        statusCode: deactivationType,
                        businessId: bus.id,
                        reason: deactivationReason || 'deactivated',
                        createdAt: new Date().toISOString()
                      });
                      invalidateCache(CACHE_KEYS.BUSINESSES);
                      invalidateCache(CACHE_KEYS.REDIRECTS);
                      bumpRemoteBusinessesVersion(db);
                      setBusinesses((prev: Business[]) => prev.map((b: Business) => b.id === bus.id ? updated : b));
                      setDeactivatingBusiness(null);
                    } catch (err) {
                      console.error("Deactivation failed", err);
                      alert("Fehler beim Deaktivieren");
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Jetzt deaktivieren ({deactivationType} Redirect)</span>
                </button>
              </div>
            </div>
          </div>
        )}
        </>
        ) : activeTab === 'widgets' ? (
          <div className="bg-white border border-[#EDE8E0] rounded-lg p-6 shadow-[0_10px_30px_rgba(27,33,29,0.06)]">
            <div className="flex justify-between items-start flex-wrap gap-4 mb-6">
              <div>
                <h2 className="font-display text-[21px] font-bold m-0 mb-1">Bewertungs- & Trust-Siegel für Ihre Website</h2>
                <p className="text-[14.5px] text-[#4A544D] max-w-[65ch]">
                  Binden Sie Ihr offizielles Winterberg-Verzeichnis Siegel oder interaktives Bewertungs-Widget direkt auf Ihrer Firmenwebsite ein. 
                  Das Siegel stärkt das Vertrauen lokaler Kunden und signalisiert geprüfte Qualität.
                </p>
              </div>
            </div>

            <div className="grid gap-4">
              {allowedBusinesses.map((bus: Business) => {
                const revCount = (bus.reviews || []).filter(r => r.status === 'approved').length;
                const avg = revCount > 0 
                  ? ((bus.reviews || []).filter(r => r.status === 'approved').reduce((a, b) => a + (Number(b.rating) || 5), 0) / revCount).toFixed(1)
                  : '5.0';

                return (
                  <div key={bus.id} className="border border-[#EDE8E0] rounded-xl p-5 bg-[#FAF8F5] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#0F4C2E]/40 transition-all">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-bold text-[17px] text-[#1B211D]">{bus.name}</span>
                        {bus.isPremium ? (
                          <span className="bg-[#FFF1E4] text-[#D65F0C] rounded-full px-2.5 py-0.5 text-[14.5px] font-bold">
                            PREMIUM WHITE-LABEL
                          </span>
                        ) : (
                          <span className="bg-emerald-100 text-[#0F4C2E] rounded-full px-2.5 py-0.5 text-[14.5px] font-bold">
                            BASIS-SIEGEL (KOSTENLOS)
                          </span>
                        )}
                      </div>
                      <div className="text-[14.5px] text-[#5F6B63] flex items-center gap-3">
                        <span>{bus.category} {bus.district ? `· ${bus.district}` : ''}</span>
                        <span>·</span>
                        <span className="text-[#F2761B] font-bold">{avg} ★ ({revCount} Bewertungen)</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setGeneratorBusiness(bus); setIsGeneratorOpen(true); }}
                        className="bg-[#0F4C2E] hover:bg-[#06301C] text-white border-none rounded-md px-4 py-2.5 text-[14px] font-semibold cursor-pointer transition-colors shadow-sm inline-flex items-center gap-2"
                      >
                        <span>⚡ Widget & Code konfigurieren</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {allowedBusinesses.length === 0 && (
                <div className="border border-dashed border-[#D8D2C8] rounded-md p-8 text-center text-[#8A928B]">
                  Keine Unternehmen zugeordnet.
                </div>
              )}
            </div>
          </div>

        ) : activeTab === 'events' ? (
          <EventsAdminPanel 
            businesses={businesses} 
            setBusinesses={setBusinesses} 
            isAdmin={isAdmin}
            currentUser={currentUser}
            allowedBusinesses={allowedBusinesses}
            onRefreshBusinesses={onRefreshBusinesses}
          />
        ) : activeTab === 'news' ? (
          <NewsAdminPanel theme={theme} activeThemeKey={activeThemeKey} businesses={businesses} />
        ) : activeTab === 'reviews' ? (
          <div className="bg-white border border-[#EDE8E0] rounded-lg p-6 shadow-[0_10px_30px_rgba(27,33,29,0.06)]">
            <div className="flex items-center justify-between mb-[16px]">
              <h2 className="font-display text-[21px] font-bold m-0">Offene Bewertungen</h2>
              <button
                type="button"
                onClick={async () => {
                  if (onRefreshBusinesses) {
                    setIsRefreshingReviews(true);
                    try {
                      await onRefreshBusinesses(true);
                    } finally {
                      setIsRefreshingReviews(false);
                    }
                  }
                }}
                disabled={isRefreshingReviews}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#EDE8E0] bg-[#FAF8F5] text-[#0F4C2E] hover:bg-[#EAE5DB] transition-colors cursor-pointer disabled:opacity-50"
                title="Bewertungen live aus der Datenbank neu laden"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingReviews ? 'animate-spin' : ''}`} />
                {isRefreshingReviews ? 'Wird geladen...' : 'Aktualisieren'}
              </button>
            </div>
            
            {allowedBusinesses.flatMap((b: Business) => (b.reviews || []).filter(r => r.status === 'pending').map(r => ({ ...r, businessId: b.id, businessName: b.name }))).length > 0 ? (
              <div className="grid gap-[10px] mb-[30px]">
                {allowedBusinesses.flatMap((b: Business) => (b.reviews || []).filter(r => r.status === 'pending').map(r => ({ ...r, businessId: b.id, businessName: b.name }))).map((review) => (
                  <div key={review.id} className="border border-[#EDE8E0] rounded-md p-4">
                    <div className="flex justify-between gap-[12px] items-center">
                      <div className="font-semibold text-[15px]">{review.businessName}</div>
                      <div className="text-[#F2761B] tracking-[2px]">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</div>
                    </div>
                    <div className="text-[14.5px] text-[#8A928B] mt-[2px]">{review.authorName} · {review.createdAt ? new Date(review.createdAt).toLocaleDateString('de-DE') : (review.date ? new Date(review.date).toLocaleDateString('de-DE') : '')}</div>
                    {review.text ? (
                      <p className="my-[10px] text-[15px] text-[#4A544D] leading-[1.6]">{review.text}</p>
                    ) : (
                      <p className="my-[10px] text-[14.5px] text-[#8A928B] italic">(Reine Sterne-Bewertung ohne Text)</p>
                    )}
                    
                    {/* Attached Review Images in Admin */}
                    {Array.isArray(review.images) && review.images.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {review.images.map((imgUrl: string, idx: number) => (
                          <a 
                            key={idx} 
                            href={imgUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="w-16 h-16 rounded-lg overflow-hidden border border-[#EDE8E0] block bg-black/5 hover:opacity-80 transition-opacity"
                            title="Bild in neuem Tab öffnen"
                          >
                            <img src={imgUrl} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    )}

                    {isAdmin ? (
                      <div className="flex gap-[8px]">
                        <button 
                          onClick={() => handleReviewAction(review.businessId, review.id, 'approve')}
                          className="bg-[#0F4C2E] text-white border-none rounded-md px-4 py-2 text-[14.5px] font-semibold cursor-pointer hover:bg-[#06301C] transition-colors"
                        >
                          Freigeben
                        </button>
                        <button 
                          onClick={() => handleReviewAction(review.businessId, review.id, 'reject')}
                          className="bg-[#FBEAE7] text-[#C0392B] border-none rounded-md px-4 py-2 text-[14.5px] font-semibold cursor-pointer hover:bg-[#FADBD5]"
                        >
                          Ablehnen
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-[#5F6B63] bg-[#FAF8F5] border border-[#E7E2DA] rounded-md px-3 py-1.5 inline-block">
                        ⏳ Wird redaktionell vor Veröffentlichung geprüft
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-[#D8D2C8] rounded-md p-6 text-center text-[#8A928B] mb-[30px]">
                Keine offenen Bewertungen.
              </div>
            )}

            <h2 className="font-display text-[21px] font-bold m-0 mb-[16px]">Freigegebene Bewertungen</h2>
            {allowedBusinesses.flatMap((b: Business) => (b.reviews || []).filter(r => r.status === 'approved').map(r => ({ ...r, businessId: b.id, businessName: b.name, isPremium: b.isPremium }))).length > 0 ? (
              <div className="grid gap-[10px]">
                {allowedBusinesses.flatMap((b: Business) => (b.reviews || []).filter(r => r.status === 'approved').map(r => ({ ...r, businessId: b.id, businessName: b.name, isPremium: b.isPremium }))).map((review) => (
                  <div key={review.id} className="border border-[#EDE8E0] rounded-md p-4">
                    <div className="flex justify-between gap-[12px] items-center">
                      <div className="font-semibold text-[15px]">{review.businessName}</div>
                      <div className="text-[#F2761B] tracking-[2px]">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</div>
                    </div>
                    <div className="text-[14.5px] text-[#8A928B] mt-[2px]">{review.authorName} · {review.date ? new Date(review.date).toLocaleDateString('de-DE') : ''}</div>
                    {review.text ? (
                      <p className="my-[8px] text-[15px] text-[#4A544D] leading-[1.6]">{review.text}</p>
                    ) : (
                      <p className="my-[8px] text-[14.5px] text-[#8A928B] italic">(Reine Sterne-Bewertung ohne Text)</p>
                    )}
                    
                    {/* Attached Review Images in Admin (approved) */}
                    {Array.isArray(review.images) && review.images.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {review.images.map((imgUrl: string, idx: number) => (
                          <a 
                            key={idx} 
                            href={imgUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="w-16 h-16 rounded-lg overflow-hidden border border-[#EDE8E0] block bg-black/5 hover:opacity-80 transition-opacity"
                            title="Bild in neuem Tab öffnen"
                          >
                            <img src={imgUrl} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    )}

                    {review.ownerReply && (
                      <div className="mt-2 pl-4 border-l-2 border-[#E7E2DA] text-[14px] text-[#5F6B63] italic">
                        <strong>Antwort:</strong> {review.ownerReply}
                      </div>
                    )}

                    <div className="mt-[12px] flex flex-wrap gap-[8px] items-center">
                      <button 
                        onClick={() => {
                          if (!review.isPremium) {
                            alert('Diese Funktion ist nur im Premium-Paket verfügbar. Bitte rüsten Sie auf Premium auf, um auf Kundenbewertungen zu antworten.');
                            return;
                          }
                          const reply = window.prompt("Ihre Antwort:", review.ownerReply || "");
                          if (reply !== null) {
                            handleReviewAction(review.businessId, review.id, 'reply', reply);
                          }
                        }}
                        className={`border-none rounded-md px-3.5 py-2 text-[14.5px] font-semibold cursor-pointer transition-colors ${review.isPremium ? 'bg-[#F3F0EA] hover:bg-[#EAE5DB]' : 'bg-[#FAF8F5] text-[#A3ABA5]'}`}
                        title={!review.isPremium ? 'Nur für Premium-Kunden' : ''}
                      >
                        Antworten {!review.isPremium && '🔒'}
                      </button>
                      {isAdmin && (
                        <button 
                          onClick={() => {
                            if (window.confirm("Bewertung wirklich löschen?")) {
                              handleReviewAction(review.businessId, review.id, 'delete');
                            }
                          }}
                          className="bg-[#FBEAE7] text-[#C0392B] border-none rounded-md px-3.5 py-2 text-[14.5px] font-semibold cursor-pointer hover:bg-[#FADBD5]"
                        >
                          Entfernen
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-[#D8D2C8] rounded-md p-6 text-center text-[#8A928B]">
                Noch keine freigegebenen Bewertungen.
              </div>
            )}
          </div>
        ) : activeTab === 'abrechnung' ? (
          <AbrechnungAdminPanel 
            isAdmin={isAdmin} 
            currentUser={currentUser} 
            allowedBusinesses={allowedBusinesses} 
            businesses={businesses} 
            setBusinesses={setBusinesses} 
            onEditBusiness={(bus: Business) => {
              setEditingBusiness(bus);
              setView('edit');
            }}
          />
        
        ) : activeTab === 'pricing' && isAdmin ? (
          <AdminPricingManager 
            theme={theme}
            pricingSettings={pricingSettings}
            onUpdatePricing={(newPricing) => setPricingSettings(newPricing)}
          />
        ) : activeTab === 'hero_header' && isAdmin ? (
          <AdminHeroHeaderManager 
            designSettings={designSettings} 
            setDesignSettings={setDesignSettings} 
            theme={theme} 
            activeThemeKey={activeThemeKey}
            onNavigateHome={() => {
              if (onBack) onBack();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeTab === 'design' && isAdmin ? (
          <AdminDesignManager 
            designSettings={designSettings} 
            setDesignSettings={setDesignSettings} 
            theme={theme} 
            activeThemeKey={activeThemeKey} 
          />
        ) : activeTab === 'werbung' && isAdmin ? (
          <AdminAdsManager ads={ads} setAds={setAds} businesses={businesses} currentUser={currentUser} isAdmin={isAdmin} />
        ) : activeTab === 'redirects' && isAdmin ? (
          <RedirectsAdminPanel theme={theme} activeThemeKey={activeThemeKey} categories={categories} businesses={businesses} />
        ) : activeTab === 'scripts' && isAdmin ? (
          <ScriptManager theme={theme} activeThemeKey={activeThemeKey} />
        ) : activeTab === 'test_kachel' && isAdmin ? (
          <TestKachelPreview 
            designSettings={designSettings} 
            setDesignSettings={setDesignSettings} 
            businesses={businesses} 
          />
        ) : activeTab === 'claims' && isAdmin ? (
          <ClaimsAdminPanel businesses={businesses} setBusinesses={setBusinesses} />
        ) : activeTab === 'users' && isAdmin ? (
          <UsersAdminPanel businesses={businesses} />
        ) : activeTab === 'questions' && isAdmin ? (
          <QuestionsAdminPanel />
        ) : activeTab === 'tenders' && isAdmin ? (
          <TendersAdminPanel 
            onOpenLiveBoerse={onOpenAuftragsboerse}
          />
        ) : activeTab === 'seo' && isAdmin ? (
          <SeoAdminPanel theme={theme} activeThemeKey={activeThemeKey} seoSettings={seoSettings} setSeoSettings={setSeoSettings} businesses={businesses} />
        ) : null}

        {generatorBusiness && (
          <WidgetGeneratorModal
            business={generatorBusiness}
            isOpen={isGeneratorOpen}
            onClose={() => setIsGeneratorOpen(false)}
            onUpgrade={() => {
              setIsGeneratorOpen(false);
              window.open('/preise', '_blank');
            }}
          />
        )}
      </main>
  );
}

function SeoAdminPanel({ theme, activeThemeKey, seoSettings, setSeoSettings, businesses }: any) {
  const { t } = useTranslation();

  const [formData, setFormData] = useState<SeoSettings>(seoSettings);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSeoSettings(formData);
    localStorage.setItem('seoSettings', JSON.stringify(formData));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const inputClass = `w-full px-4 py-3 border focus:outline-none focus:ring-2 focus:border-orange-500 focus:ring-orange-500/20 transition-all bg-white ${theme.cardBorder} ${theme.textBase} ${activeThemeKey === 'modern' ? 'rounded-none' : 'rounded-md shadow-sm'}`;
  const labelClass = `block text-sm font-medium mb-1.5 ${theme.textBase}`;

  return (
    <div className={`w-full max-w-2xl mx-auto p-6 md:p-8 border ${theme.cardBg} ${theme.cardBorder} ${theme.cardShadow} ${activeThemeKey === 'modern' ? 'rounded-none' : 'rounded-xl'}`}>
      <h3 className="text-xl font-bold mb-6">SEO & Sitemap Einstellungen</h3>
      
      {isSaved && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md">
          Einstellungen für SEO erfolgreich gespeichert!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className={labelClass}>Seiten Titel (Meta Title) *</label>
          <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className={inputClass} placeholder="Mein Unternehmens-Verzeichnis" />
        </div>

        <div>
          <label className={labelClass}>Seiten Beschreibung (Meta Description) *</label>
          <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={inputClass} rows={3} placeholder="Kurze SEO-Beschreibung der Seite..." />
        </div>

        <div>
          <label className={labelClass}>Basis-URL der Website *</label>
          <input required type="url" value={formData.baseUrl} onChange={e => setFormData({...formData, baseUrl: e.target.value})} className={inputClass} placeholder="https://mein-verzeichnis.de" />
          <p className="text-xs mt-1.5 opacity-70">Wird für die Generierung der korrekten Sitemap benötigt.</p>
        </div>

        <div>
           <label className={labelClass}>Google Site Verification <span className="opacity-60 font-normal">(Optional)</span></label>
           <input type="text" value={formData.googleSiteVerification || ''} onChange={e => setFormData({...formData, googleSiteVerification: e.target.value})} className={inputClass} placeholder="z.B. ABcDefGH..." />
           <p className="text-xs mt-1.5 opacity-70">Fügt den HTML-Meta-Tag für die Search Console-Inhaberschaft hinzu. (Code aus dem content-Attribut eingeben).</p>
        </div>

        <div>
           <label className={labelClass}>Google Analytics 4 Mess-ID <span className="opacity-60 font-normal">(z. B. G-XXXXXXXXXX)</span></label>
           <input type="text" value={formData.googleAnalyticsId || ''} onChange={e => setFormData({...formData, googleAnalyticsId: e.target.value.trim()})} className={inputClass} placeholder="z.B. G-302481363 oder G-MXFC2V1GXZ" />
           <p className="text-xs mt-1.5 opacity-70">Geben Sie hier Ihre GA4 Mess-ID ein (zu finden in Google Analytics unter <em>Verwaltung &rarr; Datenstreams &rarr; Web-Stream</em>).</p>
        </div>

        <div className="pt-4 pb-8 border-b border-black/10">
          <button type="submit" className={`px-6 py-2 font-medium w-full md:w-auto transition-colors ${theme.primaryBtn} ${activeThemeKey === 'modern' ? 'rounded-none' : 'rounded-md'}`}>
            SEO & Analytics Einstellungen speichern
          </button>
        </div>
      </form>

      <div className="pt-6">
        <h4 className="font-bold mb-3 flex items-center gap-2"><MapPin className="w-5 h-5 text-orange-500" /> Google Search Console</h4>
        <p className="text-sm opacity-80 mb-5 leading-relaxed">
          Geben Sie oben Ihren Verifizierungs-Code ein (wird automatisch als Meta-Tag gesetzt). Ihre <strong>sitemap.xml</strong> wird automatisch im Hintergrund generiert und ist <a href="/sitemap.xml" target="_blank" className="underline hover:text-orange-500">hier (/sitemap.xml) erreichbar</a>.
        </p>
      </div>
    </div>
  );
}

function AbrechnungAdminPanel({ isAdmin, currentUser, allowedBusinesses, businesses, setBusinesses, onEditBusiness }: any) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(true);

  useEffect(() => {
    async function loadInvoices() {
      try {
        setLoadingInvoices(true);
        const snap = await getDocs(collection(db, 'invoices'));
        const list: any[] = [];
        snap.forEach(docSnap => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        list.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
        
        if (isAdmin) {
          setInvoices(list);
        } else {
          const userSubIds = allowedBusinesses.map((b: Business) => (b as any).stripeSubscriptionId).filter(Boolean);
          const filtered = list.filter(inv => 
            (inv.customerEmail && currentUser?.email && inv.customerEmail.toLowerCase() === currentUser.email.toLowerCase()) ||
            userSubIds.includes(inv.subscriptionId)
          );
          setInvoices(filtered);
        }
      } catch (e) {
        console.error("Error loading invoices", e);
      } finally {
        setLoadingInvoices(false);
      }
    }
    loadInvoices();
  }, [isAdmin, currentUser, allowedBusinesses]);

  const handleCancelSubscription = async (bus: Business) => {
    if (confirm(`Möchten Sie das Abonnement für "${bus.name}" wirklich kündigen? Es läuft dann noch bis zum Ende der aktuellen Abrechnungsperiode weiter.`)) {
      if (!(bus as any).stripeSubscriptionId) {
        const docRef = doc(db, 'businesses', bus.id);
        await updateDoc(docRef, { isPremium: false, subscriptionStatus: 'canceled' });
        setBusinesses(businesses.map((b: Business) => b.id === bus.id ? { ...b, isPremium: false, subscriptionStatus: 'canceled' } : b));
        alert("Erfolgreich gekündigt (Manuelles Downgrade).");
        return;
      }

      try {
        const res = await fetch('/api/cancel-subscription', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscriptionId: (bus as any).stripeSubscriptionId })
        });
        const data = await res.json();
        if (data.success) {
          const docRef = doc(db, 'businesses', bus.id);
          await updateDoc(docRef, { cancelAtPeriodEnd: true, cancelAt: data.cancelAt, subscriptionStatus: 'canceling' });
          setBusinesses(businesses.map((b: Business) => b.id === bus.id ? { ...b, cancelAtPeriodEnd: true, cancelAt: data.cancelAt, subscriptionStatus: 'canceling' } : b));
          alert(data.message);
        } else {
          alert("Fehler bei der Kündigung: " + (data.error || "Unbekannter Fehler"));
        }
      } catch (err) {
        alert("Fehler bei der Verbindung zum Server.");
      }
    }
  };

  return (
    <div className="bg-white border border-[#EDE8E0] rounded-lg p-6 shadow-[0_10px_30px_rgba(27,33,29,0.06)]">
      {isAdmin ? (
        <>
          <div className="flex gap-[18px] flex-wrap mb-[24px]">
            <div className="bg-[#FFF8F1] border border-[#FBD9BC] rounded-md px-5 py-4 flex-1 min-w-[200px]">
              <div className="text-[14.5px] text-[#96551F]">Premium-Kunden</div>
              <div className="font-display text-[32px] font-bold text-[#D65F0C] my-[4px]">
                {businesses.filter((b: Business) => b.isPremium).length}
              </div>
            </div>
            <div className="bg-[#E8F1EB] border border-[#C5DFCE] rounded-md px-5 py-4 flex-1 min-w-[200px]">
              <div className="text-[14.5px] text-[#0F4C2E]">Generierte Rechnungen</div>
              <div className="font-display text-[32px] font-bold text-[#0F4C2E] my-[4px]">
                {invoices.length}
              </div>
            </div>
          </div>

          {/* Aktuelle Premium-Kunden Übersicht */}
          <div className="mb-[36px]">
            <div className="flex items-center justify-between gap-3 mb-[16px]">
              <div>
                <h2 className="font-display text-[21px] font-bold m-0 flex items-center gap-2">
                  <span className="text-[#D65F0C]">★</span>
                  Aktuelle Premium-Kunden ({businesses.filter((b: Business) => b.isPremium).length})
                </h2>
                <p className="text-[14.5px] text-[#5F6B63] m-0 mt-0.5">
                  Alle aktuell freigeschalteten Premium-Unternehmen mit Kontaktdaten und Abonnement-Status
                </p>
              </div>
            </div>

            {businesses.filter((b: Business) => b.isPremium).length > 0 ? (
              <div className="overflow-x-auto border border-[#EDE8E0] rounded-lg">
                <table className="w-full text-left text-[14px] border-collapse bg-white">
                  <thead>
                    <tr className="border-b border-[#EDE8E0] bg-[#FAF8F5] text-[#5F6B63] text-[14.5px]">
                      <th className="py-3 px-4 font-semibold">Unternehmen</th>
                      <th className="py-3 px-4 font-semibold">Ortsteil / Kategorie</th>
                      <th className="py-3 px-4 font-semibold">Kontakt / E-Mail</th>
                      <th className="py-3 px-4 font-semibold">Abo-Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Aktionen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {businesses.filter((b: Business) => b.isPremium).map((bus: Business) => {
                      const isStripe = !!(bus as any).stripeSubscriptionId;
                      const isCanceling = !!(bus as any).cancelAtPeriodEnd;
                      const contactEmail = bus.ownerEmail || bus.email || bus.contactPerson?.email || '';

                      return (
                        <tr key={bus.id} className="border-b border-[#EDE8E0] hover:bg-[#FAF8F5]/80 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <span className="text-amber-500 text-xs">★</span>
                              {onEditBusiness ? (
                                <button
                                  type="button"
                                  onClick={() => onEditBusiness(bus)}
                                  className="font-bold text-[#1B211D] hover:text-[#0F4C2E] hover:underline transition-colors text-left cursor-pointer p-0 bg-transparent border-none text-[14px]"
                                  title="Unternehmensprofil im Backend bearbeiten"
                                >
                                  {bus.name}
                                </button>
                              ) : (
                                <span className="font-bold text-[#1B211D]">{bus.name}</span>
                              )}
                            </div>
                            <div className="text-[14px] text-[#8A928B] flex items-center gap-2 mt-0.5">
                              <span>ID: {bus.id}</span>
                              {bus.phone && <span>· 📞 {bus.phone}</span>}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-[#1B211D] font-medium">{extractLocation(bus)}</div>
                            <div className="text-[14px] text-[#5F6B63]">{bus.category}{bus.subcategory ? ` · ${bus.subcategory}` : ''}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            {contactEmail ? (
                              <a href={`mailto:${contactEmail}`} className="text-[#0F4C2E] hover:underline font-medium block">
                                {contactEmail}
                              </a>
                            ) : (
                              <span className="text-[#8A928B] italic">Keine E-Mail hinterlegt</span>
                            )}
                            {bus.website && (
                              <a href={bus.website} target="_blank" rel="noopener noreferrer" className="text-[14px] text-[#F2761B] hover:underline inline-flex items-center gap-1 mt-0.5">
                                <span>Website</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {isCanceling ? (
                              <span className="bg-amber-100 text-amber-800 text-[14.5px] font-semibold px-2.5 py-1 rounded-full inline-block">
                                Kündigung vorgemerkt
                              </span>
                            ) : isStripe ? (
                              <span className="bg-emerald-100 text-[#0F4C2E] text-[14.5px] font-semibold px-2.5 py-1 rounded-full inline-block">
                                Stripe-Abo aktiv
                              </span>
                            ) : (
                              <span className="bg-blue-50 text-blue-700 text-[14.5px] font-semibold px-2.5 py-1 rounded-full inline-block">
                                Direkt / Manuell freigeschaltet
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {onEditBusiness && (
                                <button 
                                  type="button"
                                  onClick={() => onEditBusiness(bus)}
                                  className="px-2.5 py-1 rounded text-xs font-semibold bg-[#0F4C2E] text-white hover:bg-[#06301C] transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                                  title="Unternehmensprofil im Backend bearbeiten"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  <span>Bearbeiten</span>
                                </button>
                              )}
                              <a 
                                href={getBusinessPath(bus)} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 rounded text-xs font-semibold bg-[#FAF8F5] text-[#5F6B63] border border-[#EDE8E0] hover:bg-[#EAE5DB] hover:text-[#1B211D] transition-colors inline-flex items-center gap-1"
                                title="Öffentliches Live-Profil in neuem Tab öffnen"
                              >
                                <span>Live-Profil</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                              {!isCanceling && (
                                <button
                                  type="button"
                                  onClick={() => handleCancelSubscription(bus)}
                                  className="px-2.5 py-1 rounded text-xs font-semibold bg-[#FBEAE7] text-[#C0392B] border border-red-200 hover:bg-[#FADBD5] transition-colors cursor-pointer"
                                  title="Abo kündigen bzw. Downgrade auf Basis-Eintrag"
                                >
                                  Kündigen
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border border-dashed border-[#D8D2C8] rounded-md p-6 text-center text-[#8A928B]">
                Aktuell sind keine Premium-Kunden im Verzeichnis vorhanden.
              </div>
            )}
          </div>
          
          <h2 className="font-display text-[21px] font-bold m-0 mb-[16px]">Alle Rechnungen (Admin-Ansicht)</h2>
          
          {loadingInvoices ? (
            <div className="py-6 text-center text-[#5F6B63]">Rechnungen werden geladen...</div>
          ) : invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px] border-collapse">
                <thead>
                  <tr className="border-b border-[#EDE8E0] text-[#5F6B63]">
                    <th className="py-3 px-4 font-semibold">Datum</th>
                    <th className="py-3 px-4 font-semibold">Kunde / E-Mail</th>
                    <th className="py-3 px-4 font-semibold">Betrag</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">PDF</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="border-b border-[#EDE8E0] hover:bg-[#FAF8F5]">
                      <td className="py-3 px-4 font-medium">{inv.date ? new Date(inv.date).toLocaleDateString('de-DE') : '-'}</td>
                      <td className="py-3 px-4">{inv.customerEmail || inv.customerId || '-'}</td>
                      <td className="py-3 px-4 font-bold text-[#0F4C2E]">{Number(inv.amount || 0).toFixed(2).replace('.', ',')} €</td>
                      <td className="py-3 px-4"><span className="bg-[#E8F1EB] text-[#0F4C2E] px-2.5 py-1 rounded text-xs font-semibold">Bezahlt</span></td>
                      <td className="py-3 px-4 text-right">
                        {inv.pdfUrl ? (
                          <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-[#F2761B] hover:underline font-semibold">
                            Download
                          </a>
                        ) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border border-dashed border-[#D8D2C8] rounded-md p-6 text-center text-[#8A928B]">
              Noch keine Rechnungen in der Datenbank vorhanden.
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="font-display text-[21px] font-bold m-0 mb-[16px]">Ihr Abonnement</h2>
          {allowedBusinesses.filter((b: Business) => b.isPremium).length > 0 ? (
            <div>
              {allowedBusinesses.filter((b: Business) => b.isPremium).map((bus: Business) => (
                <div key={bus.id} className="border border-[#EDE8E0] rounded-md p-5 mb-5 bg-[#FAF8F5]">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="font-bold text-[18px] text-[#0F4C2E]">{bus.name}</div>
                      <div className="text-[14px] text-[#5F6B63]">
                        Premium-Eintrag {(bus as any).cancelAtPeriodEnd ? '(Läuft zum Periodenende aus)' : '(Aktiv)'}
                      </div>
                    </div>
                    {!(bus as any).cancelAtPeriodEnd && (
                      <button 
                        onClick={() => handleCancelSubscription(bus)}
                        className="bg-white border border-[#D8D2C8] text-[#C0392B] px-3.5 py-1.5 rounded-md text-[14.5px] font-semibold hover:border-[#C0392B] transition-colors cursor-pointer"
                      >
                        Abo kündigen
                      </button>
                    )}
                  </div>
                  <div className="text-[14.5px] text-[#4A544D] bg-[#E8F1EB] p-3 rounded-md">
                    <strong>Hinweis:</strong> Die Kündigungsfrist beträgt 14 Tage zum Ende der jeweiligen Vertragslaufzeit. Jahresabonnements gehen bei nicht fristgerechter Kündigung automatisch in ein monatlich kündbares Abonnement zum regulären Monatspreis über.
                  </div>
                </div>
              ))}

              <h2 className="font-display text-[21px] font-bold m-0 mb-[16px]">Ihre Rechnungen</h2>
              <p className="text-[14px] text-[#5F6B63] mb-4">
                Ihre Rechnungen werden automatisch von Stripe generiert und nach jeder erfolgreichen Zahlung hier bereitgestellt.
              </p>
              
              {loadingInvoices ? (
                <div className="py-6 text-center text-[#5F6B63]">Rechnungen werden geladen...</div>
              ) : invoices.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[14px] border-collapse">
                    <thead>
                      <tr className="border-b border-[#EDE8E0] text-[#5F6B63]">
                        <th className="py-3 px-4 font-semibold">Datum</th>
                        <th className="py-3 px-4 font-semibold">Betrag</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Rechnung</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((inv) => (
                        <tr key={inv.id} className="border-b border-[#EDE8E0] hover:bg-[#FAF8F5]">
                          <td className="py-3 px-4 font-medium">{inv.date ? new Date(inv.date).toLocaleDateString('de-DE') : '-'}</td>
                          <td className="py-3 px-4 font-bold text-[#0F4C2E]">{Number(inv.amount || 0).toFixed(2).replace('.', ',')} €</td>
                          <td className="py-3 px-4"><span className="bg-[#E8F1EB] text-[#0F4C2E] px-2.5 py-1 rounded text-xs font-semibold">Bezahlt</span></td>
                          <td className="py-3 px-4 text-right">
                            {inv.pdfUrl ? (
                              <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-[#F2761B] hover:underline font-semibold">
                                PDF herunterladen
                              </a>
                            ) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="border border-dashed border-[#D8D2C8] rounded-md p-6 text-center text-[#8A928B]">
                  Noch keine Rechnungen für diesen Account vorhanden.
                </div>
              )}
            </div>
          ) : (
            <div className="border border-dashed border-[#D8D2C8] rounded-md p-6 text-center text-[#8A928B]">
              Sie haben aktuell kein aktives Premium-Abonnement.
            </div>
          )}
        </>
      )}
    </div>
  );
}
