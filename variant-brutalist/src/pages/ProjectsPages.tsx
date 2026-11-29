import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PARTNER_PROJECTS, PRODUCTS } from '../data/storeData';
import { BrutalistPartnerWeb } from '../components/ui/BrutalistPartnerWeb';
import { BrutalistProductCell } from '../components/ui/BrutalistProductCell';
import { CrtMascot } from '../components/mascot/CrtMascot';

export const ProjectsListPage: React.FC = () => {
  return (
    <div className="w-full">
      <BrutalistPartnerWeb mode="page" />

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 border-b border-[#202530]">
        {PARTNER_PROJECTS.map((project) => {
          const count = PRODUCTS.filter((p) => p.projectSlug === project.slug).length;
          return (
            <Link
              key={project.slug}
              to={`/project/${project.slug}`}
              className="group border-b border-r border-[#202530] bg-[#0D0F14] hover:bg-[#131824] p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 transition-colors"
            >
              <div className="space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center font-brutal text-base sm:text-lg font-black text-black"
                    style={{ backgroundColor: project.accentHex }}
                  >
                    {project.code}
                  </span>
                  <span className="border border-[#282F3E] bg-[#090A0D] px-2.5 py-0.5 font-tech-mono text-[11px] text-gray-300">
                    {count} тов.
                  </span>
                </div>

                <h2 className="heading-section font-extrabold uppercase text-white group-hover:text-[#D44B1E] transition-colors">
                  {project.name}
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {project.features.map((feat) => (
                    <span
                      key={feat}
                      className="border border-[#202530] bg-[#090A0D] px-2 py-0.5 font-tech-mono text-[10px] text-gray-300"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#1A1F2B] flex items-center justify-between font-tech-mono text-[11px] uppercase">
                <span className="text-gray-500 truncate mr-2">{project.deliverySummary}</span>
                <span className="text-[#D44B1E] font-bold inline-flex items-center gap-1 shrink-0">
                  Товары <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
};

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const project = PARTNER_PROJECTS.find((p) => p.slug === slug);
  const projectProducts = PRODUCTS.filter((p) => p.projectSlug === slug);

  if (!project) {
    return (
      <div className="py-16 px-4 text-center space-y-4">
        <CrtMascot size="compact" moodOverride="sleep" />
        <h1 className="heading-page font-extrabold uppercase text-white">Проект не найден</h1>
        <Link to="/projects" className="chamfer-orange px-5 py-3 font-tech-mono text-xs uppercase">
          Все проекты
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <section className="p-4 sm:p-8 lg:p-10 border-b border-[#202530] bg-[#0D0F14] flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-start gap-3.5 sm:gap-5 min-w-0">
          <div
            className="h-11 w-11 sm:h-14 sm:w-14 flex items-center justify-center font-brutal text-lg sm:text-2xl font-black text-black shrink-0"
            style={{ backgroundColor: project.accentHex }}
          >
            {project.code}
          </div>
          <div className="space-y-1.5 min-w-0">
            <span className="font-tech-mono text-[11px] uppercase text-[#38B87C] block">
              {project.deliverySummary}
            </span>
            <h1 className="heading-page font-extrabold uppercase text-white">{project.name}</h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              {project.description}
            </p>
          </div>
        </div>

        <Link
          to="/catalog"
          className="chamfer-dark px-4 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <span>КАТАЛОГ</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {projectProducts.length === 0 ? (
        <div className="py-16 px-6 text-center space-y-4 border-b border-[#222733]">
          <CrtMascot size="compact" moodOverride="sleep" statusLine="NODE_EMPTY" />
          <p className="font-brutal text-xl uppercase text-white">
            В ЭТОМ ПРОЕКТЕ ПОКА НЕТ АКТИВНЫХ МОДУЛЕЙ
          </p>
          <Link to="/catalog" className="chamfer-orange px-6 py-3 font-tech-mono text-xs uppercase">
            ОТКРЫТЬ ОБЩИЙ КАТАЛОГ
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {projectProducts.map((product, idx) => (
            <BrutalistProductCell key={product.id} product={product} slotIndex={idx} />
          ))}
        </section>
      )}
    </div>
  );
};
