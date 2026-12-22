import React, { useState, useEffect } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { AdBanner, NewsArticle, ThemeConfig } from '../types';
import { ArrowLeft, ExternalLink, Store, ShoppingBag, ArrowUpRight, Lightbulb, X, Maximize2 } from 'lucide-react';
import { useTranslation } from '../i18n';
import { getLocalizedNewsArticle } from '../utils/translator';
import { getBusinessPath, slugify, getBusinessSlug } from '../utils/routes';
import { initialNews } from '../dataNews';
import { businesses } from '../data';
import { getCachedItem, CACHE_KEYS, CACHE_TTLS } from '../utils/dbCache';
import ShareButton from './ShareButton';
import NewsReviewPrompt from './NewsReviewPrompt';
import { NewsPushPrompt } from './NewsPushPrompt';
import SkyscraperBanner from './SkyscraperBanner';
import { normalizeNewsCategory, getNewsCategoryLabel, getNewsCategoryBadgeClass, sanitizeNewsArticle } from '../utils/newsFilters';

interface NewsDetailProps {
  newsId: string;
  theme: ThemeConfig;
  activeThemeKey: string;
  onBack: () => void;
  ads?: AdBanner[];
  onAdInquire?: (category?: string) => void;
}

// Logo-Style Wavy Underline Component
export function UnderlinedHeading({ 
  text, 
  as = 'h2', 
  className = '' 
}: { 
  text: string; 
  as?: 'h1' | 'h2' | 'h3'; 
  className?: string 
}) {
  const Tag = as;
  const textSize = as === 'h1' 
    ? 'text-[28px] sm:text-[36px] md:text-[44px]' 
    : as === 'h2' 
    ? 'text-[22px] sm:text-[26px] md:text-[30px]' 
    : 'text-[19px] sm:text-[21px] md:text-[23px]';

  return (
    <div className={`relative inline-block ${className}`}>
      <Tag className={`font-display ${textSize} font-bold leading-[1.25] text-[#1B211D] relative z-10 inline-block pb-2`}>
        {text}
      </Tag>
      <svg 
        className="absolute -bottom-1 left-0 w-full h-3 md:h-4 overflow-visible pointer-events-none z-0" 
        viewBox="0 0 300 20" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <path 
          d="M 5 15 Q 100 0 200 12 T 295 8" 
          stroke="#ffc084" 
          strokeWidth={as === 'h1' ? "7" : "5"} 
          strokeLinecap="round" 
        />
      </svg>
    </div>
  );
}

// Inline Formatter for **bold**, *italic*, links [text](url) and URLs
function renderInlineFormatted(text: string): React.ReactNode[] {
  const combinedRegex = /(\[([^\]]+)\]\(([^)]+)\))|(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(https?:\/\/[^\s]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  
  const tokens = [];
  let cursor = 0;
  let matchCombined;

  while ((matchCombined = combinedRegex.exec(text)) !== null) {
    if (matchCombined.index > cursor) {
      tokens.push({ type: 'text', content: text.substring(cursor, matchCombined.index) });
    }

    if (matchCombined[1]) {
      // Markdown link: [text](url)
      tokens.push({ type: 'link', text: matchCombined[2], url: matchCombined[3] });
    } else if (matchCombined[4]) {
      // Bold: **text**
      tokens.push({ type: 'bold', content: matchCombined[5] });
    } else if (matchCombined[6]) {
      // Italic: *text*
      tokens.push({ type: 'italic', content: matchCombined[7] });
    } else if (matchCombined[8]) {
      // Raw URL
      tokens.push({ type: 'link', text: matchCombined[8], url: matchCombined[8] });
    } else if (matchCombined[9]) {
      // Email
      tokens.push({ type: 'email', email: matchCombined[9] });
    }

    cursor = matchCombined.index + matchCombined[0].length;
  }

  if (cursor < text.length) {
    tokens.push({ type: 'text', content: text.substring(cursor) });
  }

  return tokens.map((token, idx) => {
    if (token.type === 'bold') {
      return <strong key={idx} className="font-bold text-[#1B211D]">{token.content}</strong>;
    }
    if (token.type === 'italic') {
      return <em key={idx} className="italic text-[#5F6B63]">{token.content}</em>;
    }
    if (token.type === 'link') {
      const isInternalStatic = /^\/(news|nl\/nieuws|impressum|datenschutz|agb|faq|kontakt)(\/|$)/i.test(token.url);
      const isProfile = !isInternalStatic && (
        /unternehmensprofil|bedrijfsprofiel|profilseite|profil/i.test(token.text) ||
        (token.url.startsWith('/') && !isInternalStatic) ||
        (token.url.includes('winterberg-verzeichnis.de') && !isInternalStatic)
      );
      const isShop = !isProfile && (
        /onlineshop|webshop|shop|store|online bestellen|webwinkel/i.test(token.text) ||
        /onlineshop|webshop|ideeundspiel|preciouswinterberg|liftstation|mein-heimwerkermarkt/i.test(token.url)
      );

      if (isProfile) {
        return (
          <a 
            key={idx} 
            href={token.url} 
            target={token.url.startsWith('/') ? '_self' : '_blank'} 
            rel={token.url.startsWith('/') ? undefined : 'noopener noreferrer'} 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 my-1 mr-2 rounded-lg font-semibold text-[13.5px] sm:text-[14px] bg-[#EAF2EC] text-[#0F4C2E] border border-[#0F4C2E]/25 hover:bg-[#0F4C2E] hover:text-white transition-all duration-150 shadow-sm hover:shadow active:scale-[0.98] group no-underline"
          >
            <Store size={15} className="shrink-0 text-[#0F4C2E] group-hover:text-white transition-colors" />
            <span>{token.text}</span>
            <ArrowUpRight size={14} className="shrink-0 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        );
      }

      if (isShop) {
        return (
          <a 
            key={idx} 
            href={token.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 my-1 mr-2 rounded-lg font-semibold text-[13.5px] sm:text-[14px] bg-[#FFF5EB] text-[#C2410C] border border-[#EA580C]/35 hover:bg-[#EA580C] hover:text-white transition-all duration-150 shadow-sm hover:shadow active:scale-[0.98] group no-underline"
          >
            <ShoppingBag size={15} className="shrink-0 text-[#EA580C] group-hover:text-white transition-colors" />
            <span>{token.text}</span>
            <ExternalLink size={13} className="shrink-0 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        );
      }

      const isWebsite = !isProfile && !isShop && (
        /website|webseite|offizielle seite|offizielle website|officiële website/i.test(token.text)
      );

      if (isWebsite) {
        return (
          <a 
            key={idx} 
            href={token.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 my-1 mr-2 rounded-lg font-medium text-[13.5px] sm:text-[14px] bg-[#F5F2EC] text-[#4A453E] border border-[#DDD6CA] hover:bg-[#EAE5DC] hover:text-[#1B211D] transition-all duration-150 shadow-xs hover:shadow active:scale-[0.98] group no-underline"
          >
            <span>{token.text}</span>
            <ExternalLink size={13} className="shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
          </a>
        );
      }

      return (
        <a 
          key={idx} 
          href={token.url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-[#0F4C2E] font-semibold underline underline-offset-4 decoration-[#0F4C2E]/40 hover:decoration-[#0F4C2E] hover:text-[#186841] transition-all"
        >
          {token.text}
        </a>
      );
    }
    if (token.type === 'email') {
      return (
        <a 
          key={idx} 
          href={`mailto:${token.email}`} 
          className="text-[#0F4C2E] font-semibold underline underline-offset-4 decoration-[#0F4C2E]/40 hover:decoration-[#0F4C2E] transition-all"
        >
          {token.email}
        </a>
      );
    }
    return <React.Fragment key={idx}>{token.content}</React.Fragment>;
  });
}

// Callout Box Component for :::tip, :::info, etc.
export function CalloutTipBox({ type = 'tip', content, onImageClick }: { key?: React.Key; type?: string; content: string; onImageClick?: (src: string, alt: string) => void }) {
  // Strip opening/closing ::: and extract optional title
  let cleanContent = content.replace(/^:::[a-zA-Z0-9_-]*\s*/, '').replace(/:::\s*$/, '').trim();
  let title = '';
  
  // Extract heading if first line is e.g. "### Heading" or "## Heading" or "**Heading**"
  const titleMatch = cleanContent.match(/^(?:###|##|\*\*)\s*([^\n*#]+)(?:\*\*|\n|$)/);
  if (titleMatch) {
    title = titleMatch[1].trim();
    cleanContent = cleanContent.substring(titleMatch[0].length).trim();
  }

  const isTip = type === 'tip';

  return (
    <div className={`my-8 p-5 sm:p-7 rounded-2xl border ${isTip ? 'bg-[#FFF8F2] border-[#FBD9BC]' : 'bg-[#F2F7F4] border-[#C5DFCE]'} shadow-[0_4px_20px_rgba(27,33,29,0.04)] relative overflow-hidden`}>
      <div className="flex items-center gap-2.5 mb-3 text-[#D65F0C]">
        <div className={`w-8 h-8 rounded-lg ${isTip ? 'bg-[#F2761B]/15 text-[#F2761B]' : 'bg-[#0F4C2E]/15 text-[#0F4C2E]'} flex items-center justify-center shrink-0`}>
          <Lightbulb className="w-4 h-4" />
        </div>
        <h3 className="font-display font-bold text-[18px] sm:text-[20px] text-[#1B211D]">
          {title || (isTip ? 'Tipp & Hinweis' : 'Information')}
        </h3>
      </div>
      <div className="text-[15.5px] sm:text-[17px] text-[#3F4B42] leading-relaxed">
        <NewsContentRenderer content={cleanContent} onImageClick={onImageClick} />
      </div>
    </div>
  );
}

// Markdown and News Rich Text Renderer
export function NewsContentRenderer({ content, onImageClick }: { key?: React.Key; content: string; onImageClick?: (src: string, alt: string) => void }) {
  if (!content) return null;

  // 1. Extract callout containers (:::tip ... ::: or :::info ... :::) so they don't get broken apart by \n\n
  const calloutRegex = /:::(tip|info|note|warning)([\s\S]*?)(?::::|$)/gi;
  if (calloutRegex.test(content)) {
    calloutRegex.lastIndex = 0;
    const parts: React.ReactNode[] = [];
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    while ((match = calloutRegex.exec(content)) !== null) {
      const textBefore = content.substring(lastIdx, match.index).trim();
      if (textBefore) {
        parts.push(<NewsContentRenderer key={`before-${match.index}`} content={textBefore} onImageClick={onImageClick} />);
      }
      parts.push(
        <CalloutTipBox 
          key={`callout-${match.index}`} 
          type={match[1].toLowerCase()} 
          content={match[2]} 
          onImageClick={onImageClick}
        />
      );
      lastIdx = match.index + match[0].length;
    }

    const textAfter = content.substring(lastIdx).trim();
    if (textAfter) {
      parts.push(<NewsContentRenderer key={`after-${lastIdx}`} content={textAfter} onImageClick={onImageClick} />);
    }

    return <div className="space-y-6">{parts}</div>;
  }

  // Pre-process content: clean any stray container tags, and ensure headings/lists have clean block breaks
  const normalizedContent = content
    .replace(/^:::[a-zA-Z0-9_-]*/gm, '')
    .replace(/:::/g, '')
    .replace(/^([#-]{1,6}\s+[^\n]+)\n([^\n#-])/gm, '$1\n\n$2')
    .replace(/([^\n])\n(\s*[-*•]\s+)/g, '$1\n\n$2');

  // Split content by paragraphs/blocks
  const blocks = normalizedContent.split(/\n{2,}/);

  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed || /^[\-_*]{3,}$/.test(trimmed)) return null;

        // 0. Markdown Images (![alt](src))
        const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imgMatch) {
          const altText = imgMatch[1];
          const src = imgMatch[2];
          return (
            <div
              key={index}
              role={onImageClick ? 'button' : undefined}
              tabIndex={onImageClick ? 0 : undefined}
              onClick={onImageClick ? () => onImageClick(src, altText) : undefined}
              onKeyDown={onImageClick ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onImageClick(src, altText);
                }
              } : undefined}
              aria-label={onImageClick ? `${altText || 'Bild'} im Vollbild öffnen` : undefined}
              className={`my-8 rounded-2xl overflow-hidden border border-[#EDE8E0] shadow-md bg-[#FAF8F5] max-w-[680px] mx-auto text-center relative ${onImageClick ? 'cursor-zoom-in group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C2E]' : ''}`}
            >
              <div className="relative">
                <img src={src} alt={altText} className={`w-full h-auto object-contain mx-auto ${onImageClick ? 'transition-transform duration-300 group-hover:scale-[1.015]' : ''}`} />
                {onImageClick && (
                  <div className="absolute top-3 right-3 bg-black/55 backdrop-blur-md text-white/95 p-2 rounded-full opacity-80 group-hover:opacity-100 transition-opacity shadow-sm pointer-events-none">
                    <Maximize2 size={14} />
                  </div>
                )}
              </div>
              {altText && (
                <div className="text-center text-xs text-[#5F6B63] py-2 px-3 bg-[#F4F1EA] border-t border-[#EDE8E0]">
                  {altText}
                </div>
              )}
            </div>
          );
        }

        // 1. Heading 2 (## Title)
        if (trimmed.startsWith('## ')) {
          const firstLineBreak = trimmed.indexOf('\n');
          const headingText = (firstLineBreak > 0 ? trimmed.substring(0, firstLineBreak) : trimmed).replace(/^##\s+/, '').trim();
          const remainder = firstLineBreak > 0 ? trimmed.substring(firstLineBreak).trim() : null;
          return (
            <React.Fragment key={index}>
              <div className="pt-6 pb-2">
                <UnderlinedHeading text={headingText} as="h2" />
              </div>
              {remainder && <NewsContentRenderer content={remainder} onImageClick={onImageClick} />}
            </React.Fragment>
          );
        }

        // 2. Heading 3 (### Title)
        if (trimmed.startsWith('### ')) {
          const firstLineBreak = trimmed.indexOf('\n');
          const headingText = (firstLineBreak > 0 ? trimmed.substring(0, firstLineBreak) : trimmed).replace(/^###\s+/, '').trim();
          const remainder = firstLineBreak > 0 ? trimmed.substring(firstLineBreak).trim() : null;
          return (
            <React.Fragment key={index}>
              <div className="pt-4 pb-1">
                <UnderlinedHeading text={headingText} as="h3" />
              </div>
              {remainder && <NewsContentRenderer content={remainder} onImageClick={onImageClick} />}
            </React.Fragment>
          );
        }

        // 3. Blockquotes (> Quote)
        if (trimmed.startsWith('>')) {
          const quoteLines = trimmed
            .split('\n')
            .map(l => l.replace(/^>\s?/, ''))
            .filter(Boolean);
          
          return (
            <blockquote 
              key={index} 
              className="my-6 border-l-4 border-[#0F4C2E] bg-[#F4F8F5] pl-6 pr-5 py-4 rounded-r-lg italic text-[#2D3A31] text-[16px] md:text-[17.5px] leading-relaxed shadow-sm font-serif"
            >
              <div className="space-y-2">
                {quoteLines.map((line, qIdx) => (
                  <p key={qIdx}>{renderInlineFormatted(line)}</p>
                ))}
              </div>
            </blockquote>
          );
        }

        // 4. Feature Entry / Shop Card (e.g. * **Store Name** followed by description and action links)
        const lines = trimmed.split('\n');
        const firstLineMatch = lines[0].match(/^(\s*[-*•]\s*\*\*([^*:]+)\*\*)/);
        if (firstLineMatch && lines.length > 1) {
          const title = firstLineMatch[2].trim();
          const restLines = lines.slice(1);
          
          const descLines: string[] = [];
          const linkLines: string[] = [];
          
          restLines.forEach(l => {
            const clean = l.replace(/^\s*[-*•]\s*/, '').trim();
            if (!clean) return;
            if (/\[([^\]]+)\]\(([^)]+)\)/.test(clean)) {
              linkLines.push(clean);
            } else {
              descLines.push(clean);
            }
          });

          if (linkLines.length > 0) {
            return (
              <div 
                key={index} 
                className="my-6 bg-[#FAF8F5] border border-[#EDE8E0] rounded-2xl p-5 sm:p-7 shadow-[0_4px_25px_rgba(27,33,29,0.03)] hover:border-[#D8CFBF] transition-all"
              >
                <h3 className="text-[20px] sm:text-[22px] font-bold text-[#1B211D] font-display mb-2.5">
                  {title}
                </h3>
                {descLines.length > 0 && (
                  <p className="text-[16px] sm:text-[17.5px] text-[#3F4B42] leading-relaxed mb-4">
                    {renderInlineFormatted(descLines.join(' '))}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {linkLines.map((ll, lIdx) => (
                    <React.Fragment key={lIdx}>
                      {renderInlineFormatted(ll)}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            );
          } else {
            return (
              <div key={index} className="flex items-start gap-3.5 my-4 pl-1 text-[16px] md:text-[17px] text-[#3F4B42] leading-relaxed">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0F4C2E] mt-2 shrink-0" />
                <div className="flex-1 space-y-1">
                  <strong className="block text-[#1B211D] font-bold text-[17px] md:text-[18px]">{title}</strong>
                  {descLines.length > 0 && <p className="text-[#3F4B42]">{renderInlineFormatted(descLines.join(' '))}</p>}
                </div>
              </div>
            );
          }
        }

        // 5. Bullet lists (- Item or * Item or 1. Item)
        const rawLines = trimmed.split('\n');
        const startsWithList = /^(\s*[-*•]|\s*\d+\.)\s+/.test(rawLines[0]);
        if (startsWithList) {
          const items: string[] = [];
          rawLines.forEach(line => {
            const isNewItem = /^(\s*[-*•]|\s*\d+\.)\s+/.test(line);
            if (isNewItem) {
              items.push(line.replace(/^(\s*[-*•]|\s*\d+\.)\s+/, '').trim());
            } else if (items.length > 0) {
              items[items.length - 1] += ' ' + line.trim();
            }
          });

          if (items.length > 0) {
            return (
              <ul key={index} className="my-5 space-y-3 pl-2">
                {items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-3 text-[16px] md:text-[17px] text-[#3F4B42] leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[#0F4C2E] mt-2.5 shrink-0" />
                    <span className="flex-1">{renderInlineFormatted(item)}</span>
                  </li>
                ))}
              </ul>
            );
          }
        }

        // 6. Standard Paragraphs
        return (
          <p key={index} className="text-[16.5px] md:text-[18px] text-[#2F3A33] leading-[1.8] font-normal">
            {renderInlineFormatted(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

// Standalone Contact Box
function StandaloneContactBox({ rawContact, heading }: { rawContact: string; heading?: string }) {
  if (!rawContact) return null;

  // Extract heading if inside markdown
  const headingMatch = rawContact.match(/^###\s+([^\n]+)/m);
  const effectiveHeading = heading || (headingMatch ? headingMatch[1].trim() : "Weitere Informationen");
  const contentWithoutHeading = rawContact.replace(/^###\s+[^\n]+\n?/m, '').trim();

  // Collect bottom action buttons across all blocks
  const bottomActions: string[] = [];

  const blocks = contentWithoutHeading.split(/\n{2,}/);

  return (
    <div className="mt-12 bg-white border border-[#EDE8E0] rounded-2xl p-6 sm:p-8 shadow-[0_10px_35px_rgba(27,33,29,0.04)]">
      <div className="mb-6">
        <UnderlinedHeading text={effectiveHeading} as="h3" />
      </div>
      <div className="space-y-4 text-[15.5px] md:text-[16.5px] text-[#3F4B42] leading-relaxed">
        {blocks.map((sec, cIdx) => {
          const secLines = sec.trim().split('\n');
          return (
            <div key={cIdx} className="space-y-2.5">
              {secLines.map((line, lIdx) => {
                const isBullet = /^(\s*[-*•]|\s*\d+\.)\s+/.test(line.trim());
                const cleaned = isBullet ? line.replace(/^(\s*[-*•]|\s*\d+\.)\s+/, '').trim() : line.trim();
                
                if (!cleaned) return null;

                // Check if this line is a profile link or bottom action button
                const linkMatch = cleaned.match(/\[([^\]]+)\]\(([^)]+)\)/);
                const isMailto = /mailto:/i.test(cleaned) || /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(cleaned);
                const isActionLink = linkMatch && !isMailto && (
                  /unternehmensprofil|bedrijfsprofiel|profilseite|location-profil|profil|ticket/i.test(cleaned) ||
                  /^\s*\[/.test(cleaned)
                );

                if (isActionLink) {
                  // Save for the bottom container and do NOT render inside the bullet list!
                  bottomActions.push(linkMatch[0]);
                  return null;
                }

                return (
                  <div key={lIdx} className={isBullet ? "flex items-start gap-3 pl-1" : ""}>
                    {isBullet && (
                      <span className="w-2 h-2 rounded-full bg-[#0F4C2E] mt-2 shrink-0" />
                    )}
                    <span className="flex-1">{renderInlineFormatted(cleaned)}</span>
                  </div>
                );
              })}
            </div>
          );
        })}

        {bottomActions.length > 0 && (
          <div className="pt-3 mt-4 border-t border-[#EDE8E0]/70 flex flex-wrap items-center gap-3">
            {bottomActions.map((action, aIdx) => (
              <React.Fragment key={aIdx}>
                {renderInlineFormatted(action)}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function stripMarkdownAndHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/:::[a-zA-Z0-9_-]+[\s\S]*?:::/gi, '')
    .replace(/:::[a-zA-Z0-9_-]+/gi, '')
    .replace(/:::/g, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/#{1,6}\s+/g, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/>\s+/g, '')
    .replace(/`{1,3}[^`]*`{1,3}/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatIsoDate(dateStr?: string): string {
  if (!dateStr) return new Date().toISOString();
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toISOString();
    }
  } catch (e) {}
  return new Date().toISOString();
}

export default function NewsDetail({ newsId, theme, activeThemeKey, onBack, ads = [], onAdInquire }: NewsDetailProps) {
  const { t, lang } = useTranslation();
  const [rawArticle, setRawArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullscreenImage, setFullscreenImage] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!fullscreenImage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenImage(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreenImage]);

  useEffect(() => {
    const fetchArticle = async () => {
      // 0. Instant Cache / Baseline lookup (avoids Firestore read completely!)
      const allBaselineNews: NewsArticle[] = [
        ...(getCachedItem<NewsArticle[]>(CACHE_KEYS.NEWS, CACHE_TTLS.NEWS, true) || []),
        ...initialNews
      ];

      const localMatch = allBaselineNews.find(item => {
        const itemSlug = item.slug || (item.title || '')
          .toLowerCase()
          .replace(/ä/g, 'ae')
          .replace(/ö/g, 'oe')
          .replace(/ü/g, 'ue')
          .replace(/ß/g, 'ss')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        const itemSlugNl = item.slug_nl || (item.title_nl || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        return item.id === newsId || item.slug === newsId || item.slug_nl === newsId || itemSlug === newsId || itemSlugNl === newsId;
      });

      if (localMatch) {
        setRawArticle(sanitizeNewsArticle(localMatch));
        setLoading(false);
        // Do not return here: continue to fetch latest live document from Firestore
      }

      try {
        // 1. First attempt: direct doc ID lookup
        const docRef = doc(db, 'news', newsId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as any;
          if (data.status === 'deleted' || data.isDeleted || data.status === 'deactivated') {
            setRawArticle(null);
            return;
          }
          setRawArticle(sanitizeNewsArticle({ id: docSnap.id, ...data } as NewsArticle));
          return;
        }

        // 2. Second attempt: search by slug field
        const slugQuery = query(collection(db, 'news'), where('slug', '==', newsId));
        const slugSnap = await getDocs(slugQuery);
        if (!slugSnap.empty) {
          const matchedDoc = slugSnap.docs[0];
          const data = matchedDoc.data() as any;
          if (data.status === 'deleted' || data.isDeleted || data.status === 'deactivated') {
            setRawArticle(null);
            return;
          }
          setRawArticle(sanitizeNewsArticle({ id: matchedDoc.id, ...data } as NewsArticle));
          return;
        }

        // 3. Third attempt: search by slug_nl field
        const slugNlQuery = query(collection(db, 'news'), where('slug_nl', '==', newsId));
        const slugNlSnap = await getDocs(slugNlQuery);
        if (!slugNlSnap.empty) {
          const matchedDoc = slugNlSnap.docs[0];
          const data = matchedDoc.data() as any;
          if (data.status === 'deleted' || data.isDeleted || data.status === 'deactivated') {
            setRawArticle(null);
            return;
          }
          setRawArticle(sanitizeNewsArticle({ id: matchedDoc.id, ...data } as NewsArticle));
          return;
        }

        // 4. Fallback: match by title-generated slug
        const allSnap = await getDocs(collection(db, 'news'));
        const found = allSnap.docs.find(d => {
          const data = d.data();
          const titleSlug = (data.title || '')
            .toLowerCase()
            .replace(/ä/g, 'ae')
            .replace(/ö/g, 'oe')
            .replace(/ü/g, 'ue')
            .replace(/ß/g, 'ss')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
          const titleNlSlug = (data.title_nl || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
          return titleSlug === newsId || titleNlSlug === newsId || data.slug === newsId || data.slug_nl === newsId || d.id === newsId;
        });

        if (found) {
          const data = found.data() as any;
          if (data.status === 'deleted' || data.isDeleted || data.status === 'deactivated') {
            setRawArticle(null);
            return;
          }
          setRawArticle(sanitizeNewsArticle({ id: found.id, ...data } as NewsArticle));
        }
      } catch (e) {
        console.warn("Could not fetch news article from Firestore (quota limit or offline):", e);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [newsId]);

  const article = rawArticle ? getLocalizedNewsArticle(rawArticle, lang) : null;
  const plainText = article ? stripMarkdownAndHtml(article.content || '') : '';
  const summary = plainText.length > 200 ? plainText.substring(0, 197).trim() + '...' : plainText;
  const newsUrl = article && rawArticle 
    ? `https://www.winterberg-verzeichnis.de${lang === 'nl' ? '/nl/nieuws' : '/news'}/${article.slug || rawArticle.id}` 
    : (lang === 'nl' ? 'https://www.winterberg-verzeichnis.de/nl/nieuws' : 'https://www.winterberg-verzeichnis.de/news');
  const isoDate = article ? formatIsoDate(article.date) : new Date().toISOString();

  const schemaOrg = article && rawArticle ? {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": newsUrl
    },
    "headline": article.title,
    "description": summary,
    "image": article.imageUrl ? [article.imageUrl] : ["https://www.winterberg-verzeichnis.de/winterberg-header.webp"],
    "datePublished": isoDate,
    "dateModified": isoDate,
    "author": [{
      "@type": article.businessName ? "Organization" : "Person",
      "name": article.businessName || article.author || "Redaktion Winterberg Verzeichnis",
      "url": article.businessSlug ? `https://www.winterberg-verzeichnis.de/${article.businessSlug}` : "https://www.winterberg-verzeichnis.de"
    }],
    "publisher": {
      "@type": "Organization",
      "name": "Das Winterberg Verzeichnis",
      "url": "https://www.winterberg-verzeichnis.de",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.winterberg-verzeichnis.de/favicon.svg"
      }
    },
    "articleBody": plainText,
    "inLanguage": lang === 'nl' ? 'nl-NL' : 'de-DE',
    "isAccessibleForFree": true
  } : null;

  // Sync schema and head metadata to document.head
  useEffect(() => {
    if (!article || !schemaOrg) return;

    const siteTitle = lang === 'nl' ? 'De Winterberg Bedrijvengids' : 'Das Winterberg Verzeichnis';
    document.title = `${article.title} | ${siteTitle}`;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    const previousDesc = metaDesc.getAttribute('content') || '';
    if (summary) {
      metaDesc.setAttribute('content', summary);
    }

    // Set self-referential canonical URL
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    const previousCanonical = canonicalLink?.getAttribute('href') || null;
    if (canonicalLink) {
      canonicalLink.setAttribute('href', newsUrl);
    } else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = newsUrl;
      document.head.appendChild(link);
    }

    // Set OpenGraph URL & Title
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', newsUrl);

    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', article.title);
    }

    // Set Hreflang alternates
    const deNewsUrl = `https://www.winterberg-verzeichnis.de/news/${article.slug || rawArticle?.id}`;
    const nlNewsUrl = `https://www.winterberg-verzeichnis.de/nl/nieuws/${article.slug || rawArticle?.id}`;

    const head = document.head;
    const existingHreflangs = head.querySelectorAll('link[rel="alternate"][hreflang]');
    existingHreflangs.forEach(el => el.remove());

    const addAlt = (hLang: string, href: string) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hLang;
      link.href = href;
      head.appendChild(link);
    };
    addAlt('de', deNewsUrl);
    addAlt('nl', nlNewsUrl);
    addAlt('x-default', deNewsUrl);

    const scriptId = 'schema-news-article-jsonld';
    let scriptTag = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = scriptId;
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(schemaOrg);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
      if (previousDesc) {
        metaDesc?.setAttribute('content', previousDesc);
      }
    };
  }, [article?.title, article?.date, article?.content, newsUrl, lang]);

  if (loading) {
    return (
      <div className="max-w-[850px] mx-auto py-[60px] px-[20px] text-center">
        <div className="inline-block w-8 h-8 border-4 border-[#0F4C2E] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-[#5F6B63]">{t('newsLoading')}</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-[850px] mx-auto py-[60px] px-[20px] text-center">
        <h2 className="text-[24px] font-bold text-[#1B211D] mb-4">{t('newsNotFound')}</h2>
        <button 
          onClick={onBack}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0F4C2E] text-white font-semibold hover:bg-[#186841] transition-colors"
        >
          <ArrowLeft size={16} />
          {t('newsBackToOverview') || t('newsBack') || (lang === 'nl' ? 'Terug naar het overzicht' : 'Zurück zur Übersicht')}
        </button>
      </div>
    );
  }

  // Extract contact box if present (:::contact ... :::)
  const contactMatch = article.content ? article.content.match(/:::contact([\s\S]*?):::/) : null;
  const contactContent = contactMatch ? contactMatch[1].trim() : null;
  const mainContent = article.content 
    ? article.content.replace(/:::contact[\s\S]*?:::/, '').trim().replace(/(?:^|\n)#{1,6}\s+[^\n]+\s*$/, '').trim() 
    : '';

  // Build business profile URL properly for DE and NL
  const matchedBusiness = (article.businessId && businesses.find(b => b.id === article.businessId))
    || (article.businessName && businesses.find(b => b.name.toLowerCase() === article.businessName?.toLowerCase()))
    || (article.businessSlug && businesses.find(b => b.id === article.businessSlug || getBusinessSlug(b.name) === article.businessSlug.split('/').pop()))
    || null;

  const businessProfileUrl = matchedBusiness
    ? getBusinessPath(matchedBusiness, lang)
    : (article.businessSlug
        ? (lang === 'nl'
            ? `/nl/${article.businessSlug.replace(/^gastronomie\//, 'horeca/').replace(/\/imbisse\//, '/snackbar-en-fastfood/')}`
            : `/${article.businessSlug}`)
        : null);

  const targetBusinessName = matchedBusiness?.name || article.businessName || '';
  const targetBusinessImage = matchedBusiness?.image || article.imageUrl || '';
  const targetBusinessId = matchedBusiness?.id || article.businessId || '';

  const isPressRelease = Boolean(
    article.isBusinessNews ||
    (article as any).isPressRelease ||
    targetBusinessId === 'content-agentur-textzeit' ||
    article.businessId === 'content-agentur-textzeit' ||
    targetBusinessName.toLowerCase().includes('textzeit') ||
    article.author?.toLowerCase().includes('textzeit')
  );

  return (
    <div className="max-w-[1180px] mx-auto py-[40px] px-[20px]">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <article className="flex-1 min-w-0 w-full max-w-[850px]">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }} />
      
      <button 
        onClick={onBack}
        className="flex items-center gap-[8px] text-[14px] font-semibold text-[#5F6B63] hover:text-[#1B211D] mb-[32px] transition-colors group"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
        {t('newsBackToOverview') || t('newsBack') || (lang === 'nl' ? 'Terug naar het overzicht' : 'Zurück zur Übersicht')}
      </button>

      {article.imageUrl && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFullscreenImage({ src: article.imageUrl!, alt: article.title })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFullscreenImage({ src: article.imageUrl!, alt: article.title });
            }
          }}
          aria-label={lang === 'nl' ? 'Afbeelding op volledig scherm openen' : 'Bild im Vollbild öffnen'}
          className="relative w-full h-[320px] sm:h-[400px] md:h-[460px] rounded-[24px] overflow-hidden mb-[36px] shadow-md border border-[#EAE5DC] bg-[#EAE5DC] cursor-zoom-in group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C2E]"
        >
          <img 
            src={article.imageUrl} 
            alt={article.title} 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.015]" 
            style={{ objectPosition: article.imagePosition || 'center' }}
          />
          <div className="absolute top-3 right-3 bg-black/55 backdrop-blur-md text-white/95 p-2 rounded-full opacity-80 group-hover:opacity-100 transition-opacity shadow-sm pointer-events-none">
            <Maximize2 size={15} />
          </div>
          
          {(() => {
            const hasAi = !!article.isAiGenerated;
            const rawCredit = (article.imageCredit || '').trim();
            const rawSource = (article.imageSource || '').trim();
            const isDuplicateCredit = hasAi && rawCredit.toLowerCase().includes('ki-generiert');
            const displayCredit = isDuplicateCredit ? '' : rawCredit;
            const displaySource = (hasAi && rawSource.toLowerCase().includes('ki-generiert')) ? '' : rawSource;
            const hasExtra = !!(displayCredit || displaySource);

            if (!hasAi && !hasExtra) return null;

            return (
              <div className="absolute bottom-3 right-3 bg-black/65 backdrop-blur-md text-white/95 text-[11.5px] font-medium px-2.5 py-1 rounded-md tracking-wide flex items-center gap-1.5 shadow-sm">
                {hasAi && <span>{t('newsAiGenerated')}</span>}
                {hasAi && hasExtra && <span className="opacity-60">|</span>}
                {displayCredit ? (
                  <span>
                    {displayCredit.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, idx) => {
                      const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
                      if (match) {
                        return (
                          <a
                            key={idx}
                            href={match[2]}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="underline hover:text-sky-200 transition-colors"
                          >
                            {match[1]}
                          </a>
                        );
                      }
                      return <React.Fragment key={idx}>{part}</React.Fragment>;
                    })}
                  </span>
                ) : displaySource ? (
                  <span>{t('newsSource')}: {displaySource}</span>
                ) : null}
              </div>
            );
          })()}
        </div>
      )}

      {/* Clean Meta Info */}
      <div className="flex items-center gap-[18px] text-[13.5px] font-medium text-[#7C8780] mb-[24px] flex-wrap pb-4 border-b border-[#EDE8E0] justify-between">
        <div className="flex items-center gap-[14px] sm:gap-[18px] flex-wrap">
          {(() => {
            const cat = normalizeNewsCategory(rawArticle?.category, rawArticle || undefined);
            const catLabel = getNewsCategoryLabel(cat, lang);
            const catBadgeClass = getNewsCategoryBadgeClass(cat);
            const newsBase = lang === 'nl' ? '/nl/nieuws' : '/news';
            return (
              <a
                href={`${newsBase}?category=${cat}`}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', `${newsBase}?category=${cat}`);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-all hover:scale-105 cursor-pointer ${catBadgeClass}`}
                title={lang === 'nl' ? `Alle berichten in ${catLabel}` : `Alle Beiträge in ${catLabel}`}
              >
                {catLabel}
              </a>
            );
          })()}
          {isPressRelease && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EAF2EC] text-[#0F4C2E] border border-[#0F4C2E]/20">
              {lang === 'nl' ? 'Persbericht' : 'Pressemitteilung'}
            </span>
          )}
          <div>
            {new Date(article.date).toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          <div className="w-1 h-1 rounded-full bg-[#C8C2B7]" />
          {isPressRelease ? (
            <div>
              {lang === 'nl' ? 'Persbericht van' : 'Pressemitteilung von'}{' '}
              <span className="text-[#1B211D] font-bold">{article.author}</span>
              {businessProfileUrl && targetBusinessName ? (
                <>
                  {' ('}
                  <a
                    href={businessProfileUrl}
                    className="text-[#0F4C2E] hover:text-[#186841] font-semibold underline underline-offset-2 decoration-[#0F4C2E]/40 hover:decoration-[#0F4C2E] transition-all cursor-pointer"
                  >
                    {targetBusinessName}
                  </a>
                  {')'}
                </>
              ) : targetBusinessName ? (
                ` (${targetBusinessName})`
              ) : null}
            </div>
          ) : (
            <>
              <div>
                {t('newsBy')} <span className="text-[#1B211D] font-bold">{article.author}</span>
              </div>
              {article.businessName && (
                <>
                  <div className="w-1 h-1 rounded-full bg-[#C8C2B7]" />
                  <div>
                    {businessProfileUrl ? (
                      <a
                        href={businessProfileUrl}
                        className="text-[#0F4C2E] hover:text-[#186841] font-semibold underline underline-offset-4 decoration-[#0F4C2E]/40 hover:decoration-[#0F4C2E] transition-all cursor-pointer"
                      >
                        {article.businessName}
                      </a>
                    ) : (
                      <span className="text-[#0F4C2E] font-semibold">{article.businessName}</span>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <div className="shrink-0">
          <ShareButton 
            title={article.title}
            text={article.title}
            lang={lang} 
            variant="badge-light" 
          />
        </div>
      </div>

      {/* Main Title with Winterberg-Logo underline styling */}
      <div className="mb-8">
        <UnderlinedHeading text={article.title} as="h1" />
      </div>

      {/* Main Article News Container */}
      <div className="bg-white border border-[#EDE8E0] rounded-lg p-6 sm:p-8 md:p-10 shadow-[0_10px_35px_rgba(27,33,29,0.04)]">
        {/* Prominent Press Release Notice Callout */}
        {isPressRelease && (
          <div className="mb-8 p-4 sm:p-5 rounded-xl bg-[#F6F8F6] border border-[#0F4C2E]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-start sm:items-center gap-3">
              <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-[#0F4C2E] text-white shrink-0">
                {lang === 'nl' ? 'Persbericht' : 'Pressemitteilung'}
              </span>
              <p className="text-sm text-[#2F3A33] font-medium leading-snug">
                {lang === 'nl' 
                  ? 'Dit artikel is een officiële persmededeling van ' 
                  : 'Dieser Beitrag ist eine offizielle Pressemitteilung von '}
                {businessProfileUrl ? (
                  <a 
                    href={businessProfileUrl} 
                    className="font-bold text-[#0F4C2E] hover:text-[#186841] underline underline-offset-2 decoration-[#0F4C2E]/40 hover:decoration-[#0F4C2E]"
                  >
                    {targetBusinessName || 'Content-Agentur Textzeit'}
                  </a>
                ) : (
                  <strong className="font-bold text-[#1B211D]">{targetBusinessName || 'Content-Agentur Textzeit'}</strong>
                )}
                {article.author && article.author !== targetBusinessName ? ` (${article.author})` : ''}
              </p>
            </div>
            {businessProfileUrl && (
              <a 
                href={businessProfileUrl}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F4C2E] bg-white border border-[#0F4C2E]/25 hover:bg-[#0F4C2E] hover:text-white transition-all shadow-xs shrink-0 self-start sm:self-auto group/pr"
              >
                <span>{lang === 'nl' ? 'Bedrijfsprofiel bekijken' : 'Zum Unternehmensprofil'}</span>
                <ArrowUpRight size={13} className="group-hover/pr:translate-x-0.5 group-hover/pr:-translate-y-0.5 transition-transform" />
              </a>
            )}
          </div>
        )}

        <NewsContentRenderer
          content={mainContent}
          onImageClick={(src, alt) => setFullscreenImage({ src, alt })}
        />

        <div className="mt-8 pt-6 border-t border-[#EDE8E0] flex items-center justify-between flex-wrap gap-3">
          <span className="text-xs text-[#7C8780] font-medium">
            {lang === 'nl' ? 'Deel dit artikel met anderen:' : 'Diesen Beitrag teilen:'}
          </span>
          <ShareButton 
            title={article.title}
            text={article.title}
            lang={lang} 
            variant="button-subtle" 
          />
        </div>

        {/* Push Notification Opt-in Prompt */}
        <NewsPushPrompt variant="card" className="mt-8" />
      </div>

      {/* Dedicated Standalone Contact Box OUTSIDE & BELOW the News Container */}
      {contactContent && (
        <StandaloneContactBox rawContact={contactContent} heading={t('newsContactHeading')} />
      )}

      {/* Mobile Sponsor Banner – below article */}
      <div className="block lg:hidden mt-6">
        <SkyscraperBanner
          banners={ads}
          activeCategory="News-Detail"
          placement="news_detail"
          onInquire={(cat) => onAdInquire?.(cat || 'News-Detail')}
          isMobile={true}
        />
      </div>

      {/* Interactive Review Prompt Popup for related Business */}
      {businessProfileUrl && targetBusinessName && (
        <NewsReviewPrompt
          businessName={targetBusinessName}
          businessProfileUrl={businessProfileUrl}
          businessId={targetBusinessId}
          newsId={rawArticle?.id || article.id || newsId}
          businessImage={targetBusinessImage}
          lang={lang}
        />
      )}
        </article>

        {/* Desktop Sticky Right Skyscraper Banner */}
        <div className="hidden lg:block shrink-0 sticky top-[100px] self-start z-20 lg:mt-[52px]">
          <SkyscraperBanner
            banners={ads}
            activeCategory="News-Detail"
            placement="news_detail"
            onInquire={(cat) => onAdInquire?.(cat || 'News-Detail')}
          />
        </div>
      </div>

      {fullscreenImage && (
        <div
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8 cursor-zoom-out gap-3"
          onClick={() => setFullscreenImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={fullscreenImage.alt || article.title}
        >
          <button
            type="button"
            onClick={() => setFullscreenImage(null)}
            aria-label={lang === 'nl' ? 'Sluiten' : 'Schließen'}
            className="fixed top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors backdrop-blur-md"
          >
            <X size={22} />
          </button>
          <img
            src={fullscreenImage.src}
            alt={fullscreenImage.alt || article.title}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] w-auto h-auto object-contain rounded-xl shadow-2xl cursor-default"
          />
          {fullscreenImage.alt && (
            <p
              onClick={(e) => e.stopPropagation()}
              className="text-white/90 text-xs sm:text-sm text-center max-w-2xl px-4 cursor-default"
            >
              {fullscreenImage.alt}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
