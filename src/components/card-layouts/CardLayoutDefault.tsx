import React from 'react';
import { MapPin, Heart, ShieldCheck, ArrowRight, Phone, Navigation, Star, Sparkles, Check, CheckCircle2 } from 'lucide-react';
import { Business } from '../../types';
import { formatBusinessAddress, isSundayOpen, isBusinessClaimed } from '../../utils';
import RankingBadge from '../RankingBadge';
import BusinessCategoryIcon from '../BusinessCategoryIcon';

export interface CardSharedData {
  business: Business;
  lang: 'de' | 'nl';
  businessUrl: string;
  allBusinesses: Business[];
  searchQuery: string;
  onClick: (e: React.MouseEvent) => void;
  className?: string;
  isFav: boolean;
  toggleFavorite: (id: string) => void;
  avgRating: string | null;
  reviewCount: number;
  cardUsps: string[];
  cardRankingBadges: any[];
  imageSrc: string | null;
  lowerSearch: string;
  localized: any;
  t: (key: string) => string;
}

// ----------------------------------------------------------------------
// Common subcomponents to ensure consistent behavior across layouts
// ----------------------------------------------------------------------

export function BusinessTitleLink({
  href,
  onClick,
  className = '',
  children,
}: {
  href: string;
  onClick: (e: React.MouseEvent) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button === 0) {
          e.preventDefault();
          e.stopPropagation();
          onClick(e);
        } else {
          e.stopPropagation();
        }
      }}
      className={`text-inherit no-underline ${className}`}
    >
      {children}
    </a>
  );
}

export function FavoriteButton({ isFav, toggleFavorite, businessId, lang, className = '' }: { 
  isFav: boolean; 
  toggleFavorite: (id: string) => void; 
  businessId: string; 
  lang: string; 
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleFavorite(businessId);
      }}
      title={isFav ? (lang === 'nl' ? 'Verwijderen uit favorieten' : 'Aus Favoriten entfernen') : (lang === 'nl' ? 'Toevoegen aan favorieten' : 'Als Favorit merken')}
      aria-label={isFav ? 'Aus Favoriten entfernen' : 'Als Favorit merken'}
      className={`w-7 h-7 rounded-sm flex items-center justify-center transition-colors cursor-pointer pointer-events-auto shrink-0 border ${
        isFav
          ? 'bg-white border-red-200 text-red-500'
          : 'bg-white/95 border-[#E2DDD3] text-gray-500 hover:text-red-500 hover:border-red-200'
      } ${className}`}
    >
      <Heart className={`w-4 h-4 transition-transform ${isFav ? 'fill-red-500 text-red-500 scale-110' : ''}`} />
    </button>
  );
}

export function FallbackBannerImage({ business }: { business: Business }) {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#06301C] via-[#0F4C2E] to-[#1B211D] flex items-center justify-center relative overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay" 
        style={{ backgroundImage: 'url(/winterberg-header.webp)' }}
      />
      <div className="relative z-10">
        <BusinessCategoryIcon 
          category={business.category} 
          subcategory={business.subcategory} 
          name={business.name} 
          isPremium={business.isPremium} 
          size="xl" 
          className="shadow-md"
        />
      </div>
    </div>
  );
}

export function StandardBadges({ data, showRating = true }: { data: CardSharedData; showRating?: boolean }) {
  const { business, lang, avgRating, reviewCount } = data;
  return (
    <div className="flex items-center gap-1.5 flex-wrap pointer-events-none">
      {business.isPremium && (
        <div className="bg-white/95 text-[#D65F0C] border border-[#E2DDD3] px-2 py-0.5 text-[14.5px] font-bold uppercase tracking-wider">
          Premium
        </div>
      )}
      {!business.isPremium && isBusinessClaimed(business) && (
        <div className="bg-white/95 text-[#0F4C2E] border border-[#E2DDD3] px-2 py-0.5 text-[14.5px] font-bold uppercase tracking-wider">
          {lang === 'nl' ? 'Geverifieerd' : 'Verifiziert'}
        </div>
      )}
      {isSundayOpen(business.openingHours) && (
        <div className="bg-white/95 text-[#0F4C2E] border border-[#E2DDD3] px-2 py-0.5 text-[14.5px] font-semibold">
          {lang === 'nl' ? 'Zondag open' : 'So. geöffnet'}
        </div>
      )}
      {showRating && avgRating && (
        <div className="bg-white/95 border border-[#E2DDD3] px-2 py-0.5 flex items-center gap-1">
          <span className="font-bold text-[14px] text-[#1B211D] tabular-nums">{avgRating}</span>
          <span className="text-[14.5px] text-[#5F6B63]">({reviewCount})</span>
        </div>
      )}
    </div>
  );
}

export function ClaimFooterHint({ business, lang }: { business: Business; lang: 'de' | 'nl' }) {
  if (!isBusinessClaimed(business)) {
    return (
      <div className="mt-2 pt-2.5 border-t border-[#E2DDD3] flex items-center justify-between text-[14px] text-[#0F4C2E]">
        <span className="font-semibold group-hover:underline underline-offset-2">
          {lang === 'nl' ? 'Uw bedrijf? Nu gratis claimen →' : 'Ihr Betrieb? Kostenlos übernehmen →'}
        </span>
      </div>
    );
  }
  if (!business.isPremium) {
    return (
      <div className="mt-2 pt-2.5 border-t border-[#E2DDD3] flex items-center justify-between text-[14px] text-[#0F4C2E]">
        <span className="font-semibold">
          {lang === 'nl' ? 'Door eigenaar geverifieerd' : 'Vom Inhaber verifiziert'}
        </span>
      </div>
    );
  }
  return null;
}

export function TagsList({ data, maxServices = 3, maxProducts = 2 }: { data: CardSharedData; maxServices?: number; maxProducts?: number }) {
  const { localized } = data;
  const items = [
    ...(Array.isArray(localized.services) ? localized.services.slice(0, maxServices) : []),
    ...(Array.isArray(localized.products) ? localized.products.slice(0, maxProducts) : [])
  ].filter(Boolean);
  if (items.length === 0) return null;
  return (
    <p className="text-[14.5px] text-[#707A73] leading-snug mb-3 line-clamp-2">
      {items.join(' · ')}
    </p>
  );
}

// ======================================================================
// 15 DISTINCT CARD LAYOUT RENDERERS
// ======================================================================

// ----------------------------------------------------------------------
// 01. DEFAULT (Der Klassiker - Aktueller Standard)
// ----------------------------------------------------------------------
export function LayoutDefault({ data }: { data: CardSharedData }) {
  const { business, lang, onClick, className = '', isFav, toggleFavorite, avgRating, reviewCount, cardUsps, cardRankingBadges, imageSrc, localized, t } = data;

  return (
    <div 
      onClick={onClick}
      className={`group bg-white border border-[#E2DDD3] hover:border-[#0F4C2E] flex flex-col transition-colors duration-150 cursor-pointer ${className}`}
    >
      <div className="h-[195px] w-full bg-[#F3F0EA] relative shrink-0 overflow-hidden">
        <div className="w-full h-full overflow-hidden">
          {imageSrc ? (
            <img 
              src={imageSrc} 
              alt={business.name} 
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              loading="lazy" decoding="async" />
          ) : (
            <FallbackBannerImage business={business} />
          )}
        </div>

        <div className="absolute top-2.5 left-2.5 right-2.5 flex justify-between items-start z-10">
          <div className="pointer-events-none">
            {business.isPremium ? (
              <span className="bg-white/95 text-[#D65F0C] border border-[#E2DDD3] px-2 py-0.5 text-[14px] font-bold uppercase tracking-wider">
                Premium
              </span>
            ) : isBusinessClaimed(business) ? (
              <span className="bg-white/95 text-[#0F4C2E] border border-[#E2DDD3] px-2 py-0.5 text-[14px] font-bold uppercase tracking-wider">
                {lang === 'nl' ? 'Geverifieerd' : 'Verifiziert'}
              </span>
            ) : null}
          </div>
          <FavoriteButton isFav={isFav} toggleFavorite={toggleFavorite} businessId={business.id} lang={lang} />
        </div>
      </div>

      <div className="px-5 pt-4 pb-5 flex flex-col flex-1 bg-white">
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <div className="text-[14.5px] font-bold text-[#D65F0C] tracking-wider uppercase line-clamp-1">
            {t(business.category)}{business.subcategory ? ` · ${t(business.subcategory)}` : ''}
          </div>
          {isSundayOpen(business.openingHours) && (
            <span className="text-[14.5px] font-semibold text-[#0F4C2E] shrink-0">
              {lang === 'nl' ? 'Zondag open' : 'So. offen'}
            </span>
          )}
        </div>

        <h3 className="font-display text-[20px] font-bold text-[#1B211D] mb-2 leading-tight group-hover:text-[#0F4C2E] group-hover:underline underline-offset-2 transition-colors">
          <BusinessTitleLink href={data.businessUrl} onClick={onClick}>
            {business.name}
          </BusinessTitleLink>
        </h3>

        {cardUsps.length > 0 && (
          <p className="text-[14px] font-medium text-[#0F4C2E] mb-2.5 leading-snug">
            {cardUsps.slice(0, 2).join(' · ')}
          </p>
        )}

        {localized.description && (
          <p className="text-[14px] text-[#525C55] leading-relaxed mb-3 line-clamp-3">
            {localized.description}
          </p>
        )}

        <TagsList data={data} />

        <div className="mt-auto pt-3 border-t border-[#E2DDD3] flex items-baseline justify-between gap-3 text-[#707A73]">
          <span className="text-[14.5px] leading-tight truncate">
            {formatBusinessAddress(business.address, business.district)}
          </span>
          {avgRating && (
            <span className="text-[14.5px] font-bold text-[#1B211D] tabular-nums shrink-0">
              {avgRating} <span className="font-normal text-[#707A73]">({reviewCount})</span>
            </span>
          )}
        </div>

        <ClaimFooterHint business={business} lang={lang} />
      </div>
    </div>
  );
}
