import React, { useEffect } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { LEGAL_PAGES } from '../data/storeData';
import type { LegalPageData } from '../types/catalog';

const DOC_TABS: Array<{ index: string; slug: LegalPageData['slug']; label: string }> = [
  { index: '01', slug: 'faq', label: 'FAQ / База знаний' },
  { index: '02', slug: 'delivery', label: 'Оплата и выдача' },
  { index: '03', slug: 'tos', label: 'Пользовательское соглашение' },
  { index: '04', slug: 'privacy', label: 'Конфиденциальность' },
  { index: '05', slug: 'returns', label: 'Политика возвратов' },
];

export const LegalDocPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { hash } = useLocation();

  const pageKey = (slug && slug in LEGAL_PAGES ? slug : 'faq') as LegalPageData['slug'];
  const doc = LEGAL_PAGES[pageKey];

  useEffect(() => {
    if (!hash) return;
    const targetId = hash.replace('#', '');
    const el = document.getElementById(targetId);
    if (el) {
      window.requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }, [pageKey, hash]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#222733] min-h-[75vh]">
      {/* Left Unified Documentation Index Rail */}
      <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#202530] bg-[#0B0D12] flex flex-col justify-between">
        <div>
          <div className="px-4 sm:px-6 py-3.5 border-b border-[#202530] font-tech-mono text-[11px] uppercase text-gray-400">
            Разделы документации
          </div>

          <nav className="divide-y divide-[#202530] border-b border-[#202530]">
            {DOC_TABS.map((item) => (
              <NavLink
                key={item.slug}
                to={`/page/${item.slug}`}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-[#D44B1E] text-black font-bold'
                      : 'text-gray-300 hover:bg-[#141822] hover:text-white'
                  }`
                }
              >
                <span className="min-w-0 truncate">{item.label}</span>
                <span className="shrink-0">→</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 sm:p-6 space-y-2.5 text-xs text-gray-400">
          <div className="font-tech-mono text-white font-bold uppercase">Поддержка 24/7</div>
          <p className="leading-relaxed">
            По вопросам заказов, замены ключей и сброса HWID создайте тикет или напишите оператору.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 font-tech-mono">
            <Link to="/tickets" className="chamfer-dark px-3.5 py-2 text-[11px] uppercase">
              Тикеты
            </Link>
            <a
              href="https://t.me/resethwid"
              target="_blank"
              rel="noreferrer"
              className="chamfer-orange px-3.5 py-2 text-[11px] uppercase"
            >
              @resethwid <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </aside>

      {/* Right Document Reader */}
      <article className="lg:col-span-8 bg-[#090A0D] min-w-0">
        <header className="p-4 sm:p-8 lg:p-10 border-b border-[#202530] bg-[#0D0F14] space-y-2">
          <span className="font-tech-mono text-[11px] uppercase text-gray-400">
            Обновлено: {doc.updatedAt}
          </span>
          <h1 className="heading-page font-extrabold uppercase text-white">{doc.title}</h1>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{doc.subtitle}</p>
        </header>

        <div className="divide-y divide-[#202530]">
          {doc.sections.map((sec, idx) => {
            const sectionId =
              pageKey === 'faq' && idx === 0 ? 'api-keypool' : `section-${idx + 1}`;
            const isHighlighted = hash === `#${sectionId}`;

            return (
              <section
                key={sec.heading}
                id={sectionId}
                className={`scroll-mt-20 p-4 sm:p-8 lg:px-10 space-y-2 transition-colors ${
                  isHighlighted ? 'border-l-2 border-l-[#D44B1E] bg-[#121620]/70' : ''
                }`}
              >
                <h2 className="heading-card font-bold uppercase text-white">{sec.heading}</h2>
                {sec.paragraphs.map((p) => (
                  <p key={p} className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    {p}
                  </p>
                ))}
              </section>
            );
          })}
        </div>
      </article>
    </div>
  );
};
