import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  X,
  ChevronRight,
  Map as MapIcon,
  Plus
} from 'lucide-react';
import { Business, CategoryGroup } from '../types';
import { useTranslation } from '../i18n';
import { getBusinessPath } from '../utils/routes';

export const ALL_DISTRICTS = [
  'Winterberg',
  'Altastenberg',
  'Altenfeld',
  'Elkeringhausen',
  'Grönebach',
  'Hildfeld',
  'Hoheleye',
  'Langewiese',
  'Lenneplätze',
  'Mollseifen',
  'Neuastenberg',
  'Niedersfeld',
  'Siedlinghausen',
  'Silbach',
  'Züschen'
];

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryGroup[];
  businesses: Business[];
  onSelectCategory: (category: string, subcategory?: string) => void;
  onSelectAll: () => void;
  onSelectBestOf?: () => void;
  onSelectFuelPrices?: () => void;
  onSelectEmergency?: () => void;
  onSelectSkiReport?: () => void;
  onSelectSundayOpen?: () => void;
  onSelectWasteCalendar?: () => void;
  onSelectChargingStations?: () => void;
  onSelectOpenings?: () => void;
  onSelectSilvester?: () => void;
  onSelectLocation: (location: string) => void;
  onOpenMap: () => void;
  onOpenSubmit: () => void;
  getPath: (path: string) => string;
  onSearch?: (query: string, location?: string) => void;
  onSelectBusiness?: (business: Business) => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({
  isOpen,
  onClose,
  categories,
  businesses,
  onSelectCategory,
  onSelectAll,
  onSelectBestOf,
  onSelectFuelPrices,
  onSelectEmergency,
  onSelectSkiReport,
  onSelectSundayOpen,
  onSelectWasteCalendar,
  onSelectChargingStations,
  onSelectOpenings,
  onSelectLocation,
  onOpenMap,
  onOpenSubmit,
  getPath,
  onSearch,
  onSelectBusiness,
}) => {
  const { t, lang } = useTranslation();
  const [searchInput, setSearchInput] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('Alle');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(70);
  const [activeCatName, setActiveCatName] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (categories.length > 0 && (!activeCatName || !categories.some(c => c.name === activeCatName))) {
      setActiveCatName(categories[0].name);
    }
  }, [categories, activeCatName]);

  useEffect(() => {
    const updateHeaderBottom = () => {
      const headerEl = document.querySelector('header');
      if (headerEl) {
        setHeaderBottom(headerEl.getBoundingClientRect().bottom);
      }
    };
    if (isOpen) {
      updateHeaderBottom();
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const updateHeaderBottom = () => {
      const headerEl = document.querySelector('header');
      if (headerEl) {
        setHeaderBottom(headerEl.getBoundingClientRect().bottom);
      }
    };
    window.addEventListener('resize', updateHeaderBottom);
    window.addEventListener('scroll', updateHeaderBottom);
    return () => {
      window.removeEventListener('resize', updateHeaderBottom);
      window.removeEventListener('scroll', updateHeaderBottom);
    };
  }, []);

  const suggestions = useMemo(() => {
    const q = searchInput.toLowerCase().trim();
    if (!q || q.length < 2) return [];
    return businesses.filter(b => {
      const matchName = b.name.toLowerCase().includes(q);
      const matchCat = (b.category || '').toLowerCase().includes(q);
      const matchSub = (b.subcategory || '').toLowerCase().includes(q);
      const matchServices = (b.services || []).some(s => s.toLowerCase().includes(q));
      const matchProducts = (b.products || []).some(p => p.toLowerCase().includes(q));
      const matchDistrict = (b.district || '').toLowerCase().includes(q);
      return matchName || matchCat || matchSub || matchServices || matchProducts || matchDistrict;
    }).slice(0, 6);
  }, [businesses, searchInput]);

  const activeCategory = categories.find(c => c.name === activeCatName) || categories[0];

  const handleExecuteSearch = () => {
    setShowSuggestions(false);
    if (onSearch) {
      onSearch(searchInput.trim(), selectedLocation);
    } else {
      onSelectAll();
    }
    onClose();
  };

  const navigateFallback = (path: string, handler?: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (handler) {
      handler();
    } else {
      window.history.pushState(null, '', getPath(path));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onClose();
  };

  const activeCategoryCount = activeCategory
    ? businesses.filter(b => b.category === activeCategory.name).length
    : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Ruhiger Backdrop ohne Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            style={{ top: `${headerBottom}px` }}
            className="fixed inset-x-0 bottom-0 bg-black/40 z-[9990]"
            onClick={onClose}
          />

          {/* Mega Menu Panel: scharfe Kanten, klare 3-Spalten-Struktur */}
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            style={{ top: `${headerBottom}px` }}
            className="fixed left-0 right-0 z-[9999] pointer-events-none"
          >
            <div
              className="w-full bg-white border-t-2 border-b-2 border-[#0F4C2E] overflow-hidden pointer-events-auto flex flex-col"
              style={{ maxHeight: `calc(100vh - ${headerBottom + 12}px)` }}
              onMouseLeave={(e) => {
                const currentTarget = e.currentTarget;
                if (!currentTarget.contains(e.relatedTarget as Node)) {
                  onClose();
                }
              }}
            >
              {/* Obere Suchleiste */}
              <div className="bg-[#FAF8F5] border-b border-[#E2DDD3] shrink-0">
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 bg-white border border-[#C9C2B6] focus-within:border-[#0F4C2E] px-3 py-2">
                        <Search className="w-4 h-4 text-[#0F4C2E] shrink-0" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchInput}
                          onChange={(e) => {
                            setSearchInput(e.target.value);
                            setShowSuggestions(true);
                          }}
                          onFocus={() => setShowSuggestions(true)}
                          onBlur={() => setTimeout(() => setShowSuggestions(false), 220)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleExecuteSearch();
                            else if (e.key === 'Escape') setShowSuggestions(false);
                          }}
                          placeholder={
                            lang === 'nl'
                              ? 'Bedrijf, categorie of trefwoord zoeken (bijv. ski, hotel, bakker)...'
                              : 'Unternehmen, Branche oder Begriff suchen (z. B. Ski, Hotel, Bäcker)...'
                          }
                          className="w-full bg-transparent border-none outline-none text-[14.5px] text-[#1B211D] placeholder:text-[#707A73]"
                        />
                        {searchInput && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchInput('');
                              setShowSuggestions(false);
                            }}
                            className="text-[#707A73] hover:text-[#1B211D] p-0.5 cursor-pointer"
                            title={lang === 'nl' ? 'Wissen' : 'Löschen'}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#C9C2B6] overflow-hidden z-[10000] text-left divide-y divide-[#F3F0EA]">
                          {suggestions.map((s) => {
                            const lowerInput = searchInput.toLowerCase().trim();
                            const matchingServices = (s.services || []).filter(srv =>
                              srv.toLowerCase().includes(lowerInput)
                            );
                            const matchingProducts = (s.products || []).filter(prd =>
                              prd.toLowerCase().includes(lowerInput)
                            );
                            return (
                              <a
                                key={s.id}
                                href={getPath(getBusinessPath(s, lang))}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => {
                                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                                    e.preventDefault();
                                    if (onSelectBusiness) {
                                      onSelectBusiness(s);
                                    } else {
                                      window.history.pushState(null, '', getPath(getBusinessPath(s, lang)));
                                      window.dispatchEvent(new PopStateEvent('popstate'));
                                    }
                                    onClose();
                                  }
                                }}
                                className="px-4 py-2.5 hover:bg-[#FAF8F5] cursor-pointer flex items-center justify-between transition-colors no-underline text-inherit group"
                              >
                                <div className="flex flex-col overflow-hidden min-w-0">
                                  <div className="flex items-baseline gap-2">
                                    <span className="text-[14px] font-bold text-[#1B211D] group-hover:text-[#0F4C2E] truncate">
                                      {s.name}
                                    </span>
                                    {s.district && (
                                      <span className="text-[14px] text-[#707A73] shrink-0">
                                        {s.district}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 flex-wrap text-xs text-[#525C55] mt-0.5">
                                    <span className="truncate">
                                      {t(s.category)}{s.subcategory ? ` · ${t(s.subcategory)}` : ''}
                                    </span>
                                    {matchingServices.length > 0 && (
                                      <span className="text-[#0F4C2E] font-semibold truncate">
                                        {matchingServices.join(', ')}
                                      </span>
                                    )}
                                    {matchingProducts.length > 0 && (
                                      <span className="text-[#D65F0C] font-semibold truncate">
                                        {matchingProducts.join(', ')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-[#707A73] group-hover:text-[#0F4C2E] shrink-0 ml-3" />
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full sm:w-[180px] shrink-0 border border-[#C9C2B6] px-3 py-2 text-[14px] font-medium text-[#1B211D] bg-white focus:outline-none focus:border-[#0F4C2E] cursor-pointer"
                    >
                      <option value="Alle">{t("allTowns")}</option>
                      {ALL_DISTRICTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleExecuteSearch}
                      className="w-full sm:w-auto shrink-0 bg-[#F2761B] hover:bg-[#D65F0C] text-white px-5 py-2 font-bold text-[14px] transition-colors cursor-pointer"
                    >
                      {lang === 'nl' ? 'Zoeken' : 'Suchen'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 3-Spalten-Inhalt */}
              <div className="overflow-y-auto flex-1 overscroll-contain">
                <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_280px]">
                  {/* Spalte 1: Hauptkategorien */}
                  <ul className="border-b lg:border-b-0 lg:border-r border-[#E2DDD3] py-3 m-0 list-none bg-white">
                    {categories.map((group) => {
                      const count = businesses.filter(b => b.category === group.name).length;
                      const isActive = activeCategory?.name === group.name;
                      return (
                        <li key={group.name}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveCatName(group.name)}
                            onClick={() => {
                              onSelectCategory(group.name);
                              onClose();
                            }}
                            className={`w-full bg-transparent border-0 border-l-[3px] px-5 py-2.5 flex items-baseline justify-between gap-2 text-left text-[14.5px] cursor-pointer transition-colors ${
                              isActive
                                ? 'bg-[#FAF8F5] border-l-[#F2761B] text-[#0F4C2E] font-bold'
                                : 'border-l-transparent text-[#1B211D] font-medium hover:bg-[#FAF8F5] hover:text-[#0F4C2E]'
                            }`}
                          >
                            <span className="truncate">{t(group.name)}</span>
                            <span className="text-[14px] text-[#707A73] tabular-nums font-normal shrink-0">{count}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Spalte 2: Unterbranchen der aktiven Kategorie + Ortsteile */}
                  <div className="p-6 sm:px-8 flex flex-col bg-white border-b lg:border-b-0 lg:border-r border-[#E2DDD3]">
                    {activeCategory && (
                      <>
                        <div className="flex items-baseline justify-between gap-4 pb-3.5 mb-4 border-b border-[#E2DDD3]">
                          <h2 className="font-display text-[22px] font-bold text-[#1B211D] m-0">
                            {t(activeCategory.name)}
                          </h2>
                          <a
                            href={getPath(`/${encodeURIComponent(activeCategory.name)}`)}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectCategory(activeCategory.name);
                              onClose();
                            }}
                            className="text-[14.5px] font-bold text-[#0F4C2E] underline decoration-[#F2761B] underline-offset-4 hover:text-[#D65F0C] whitespace-nowrap"
                          >
                            {lang === 'nl' ? `Alle ${activeCategoryCount} bedrijven →` : `Alle ${activeCategoryCount} Betriebe →`}
                          </a>
                        </div>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 m-0 p-0 list-none">
                          {activeCategory.subcategories.map((sub) => {
                            const subCount = businesses.filter(
                              b => b.category === activeCategory.name && b.subcategory === sub
                            ).length;
                            return (
                              <li key={sub}>
                                <a
                                  href={getPath(`/${encodeURIComponent(activeCategory.name)}/${encodeURIComponent(sub)}`)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    onSelectCategory(activeCategory.name, sub);
                                    onClose();
                                  }}
                                  className="flex items-baseline justify-between gap-2 py-2 border-b border-[#F3F0EA] text-[14px] text-[#1B211D] hover:text-[#0F4C2E] hover:border-b-[#F2761B] no-underline transition-colors"
                                >
                                  <span className="truncate">{t(sub)}</span>
                                  {subCount > 0 && (
                                    <span className="text-[14px] text-[#707A73] tabular-nums shrink-0">{subCount}</span>
                                  )}
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    )}

                    {/* Ortsteile schlicht als unterstrichene Textlinks */}
                    <div className="mt-auto pt-5 border-t border-[#E2DDD3] text-[14.5px] text-[#525C55] flex flex-wrap gap-x-3.5 gap-y-1.5 items-baseline">
                      <strong className="text-[#1B211D] font-bold">
                        {lang === 'nl' ? 'Dorpen:' : 'Ortsteile:'}
                      </strong>
                      {ALL_DISTRICTS.map((district) => (
                        <button
                          key={district}
                          type="button"
                          onClick={() => {
                            onSelectLocation(district);
                            onClose();
                          }}
                          className="bg-transparent border-0 p-0 text-[14.5px] text-[#1B211D] underline decoration-[#C9C2B6] underline-offset-[3px] hover:text-[#0F4C2E] hover:decoration-[#F2761B] cursor-pointer transition-colors"
                        >
                          {district}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Spalte 3: Schnellzugriff & Services (ruhige Liste statt bunter Mini-Kacheln) */}
                  <aside className="p-6 bg-[#FAF8F5] flex flex-col justify-between gap-6">
                    <div>
                      <div className="font-display text-[14px] font-bold uppercase tracking-[0.08em] text-[#707A73] mb-3">
                        {lang === 'nl' ? 'Direct naar' : 'Schnellzugriff'}
                      </div>
                      <ul className="list-none m-0 p-0 flex flex-col text-[14.5px]">
                        <li>
                          <a
                            href={getPath('/alle-unternehmen')}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectAll();
                              onClose();
                            }}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-bold text-[#0F4C2E] hover:text-[#D65F0C] no-underline"
                          >
                            <span>{lang === 'nl' ? `Alle ${businesses.length} bedrijven` : `Alle ${businesses.length} Unternehmen`}</span>
                            <span>→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath('/die-besten')}
                            onClick={navigateFallback('/die-besten', onSelectBestOf)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-semibold text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Bestenlijsten (Top 10)' : 'Bestenlisten (Top 10)'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath(lang === 'nl' ? '/themas/nieuwe-openingen-in-winterberg' : '/themen/neueroeffnungen-in-winterberg')}
                            onClick={navigateFallback(lang === 'nl' ? '/themas/nieuwe-openingen-in-winterberg' : '/themen/neueroeffnungen-in-winterberg', onSelectOpenings)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-semibold text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Nieuwe openingen' : 'Neueröffnungen'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath(lang === 'nl' ? '/zondag-geopend' : '/sonntags-geoeffnet')}
                            onClick={navigateFallback(lang === 'nl' ? '/zondag-geopend' : '/sonntags-geoeffnet', onSelectSundayOpen)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-medium text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Zondag geopend' : 'Sonntags geöffnet'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath(lang === 'nl' ? '/skigebied-piste' : '/pistenbericht')}
                            onClick={navigateFallback(lang === 'nl' ? '/skigebied-piste' : '/pistenbericht', onSelectSkiReport)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-medium text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Pistebericht & Webcams' : 'Pistenbericht & Webcams'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise')}
                            onClick={navigateFallback(lang === 'nl' ? '/actuele-brandstofprijzen' : '/aktuelle-spritpreise', onSelectFuelPrices)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-medium text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Brandstofprijzen' : 'Aktuelle Spritpreise'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath(lang === 'nl' ? '/nooddiensten' : '/notdienste')}
                            onClick={navigateFallback(lang === 'nl' ? '/nooddiensten' : '/notdienste', onSelectEmergency)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-medium text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Nooddiensten' : 'Notdienste'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath(lang === 'nl' ? '/laadpalen' : '/e-ladestationen')}
                            onClick={navigateFallback(lang === 'nl' ? '/laadpalen' : '/e-ladestationen', onSelectChargingStations)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-medium text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Laadpalen' : 'E-Ladestationen'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href={getPath(lang === 'nl' ? '/afvalkalender' : '/abfallkalender')}
                            onClick={navigateFallback(lang === 'nl' ? '/afvalkalender' : '/abfallkalender', onSelectWasteCalendar)}
                            className="flex items-baseline justify-between py-2 border-b border-[#E2DDD3] font-medium text-[#1B211D] hover:text-[#0F4C2E] no-underline"
                          >
                            <span>{lang === 'nl' ? 'Afvalkalender' : 'Abfallkalender'}</span>
                            <span className="text-[#707A73]">→</span>
                          </a>
                        </li>
                      </ul>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenMap();
                          onClose();
                        }}
                        className="w-full flex items-center justify-center gap-1.5 bg-white border border-[#C9C2B6] hover:border-[#0F4C2E] hover:text-[#0F4C2E] text-[#1B211D] py-2 px-3 text-[14.5px] font-semibold transition-colors cursor-pointer"
                      >
                        <MapIcon className="w-3.5 h-3.5 text-[#0F4C2E]" />
                        <span>{t("viewMap")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSubmit();
                          onClose();
                        }}
                        className="w-full flex items-center justify-center gap-1.5 bg-[#F2761B] hover:bg-[#D65F0C] text-white py-2 px-3 text-[14.5px] font-bold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t("createEntry")}</span>
                      </button>
                    </div>
                  </aside>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
