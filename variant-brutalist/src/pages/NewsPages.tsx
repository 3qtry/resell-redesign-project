import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { NEWS_POSTS } from '../data/storeData';

export const NewsListPage: React.FC = () => {
  return (
    <div className="w-full">
      <section className="p-4 sm:p-8 lg:p-10 border-b border-[#202530] bg-[#0D0F14] space-y-1.5">
        <span className="font-tech-mono text-[11px] uppercase text-gray-400 block">
          Журнал обновлений
        </span>
        <h1 className="heading-page font-extrabold uppercase text-white">Новости и обновления</h1>
        <p className="text-xs sm:text-sm text-gray-400">
          Релизы платформы, обновления способов выдачи и пополнения пула ключей.
        </p>
      </section>

      <div className="divide-y divide-[#202530] border-b border-[#202530]">
        {NEWS_POSTS.map((post) => (
          <Link
            key={post.slug}
            to={`/news/${post.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 items-center p-4 sm:p-6 lg:px-10 bg-[#090A0D] hover:bg-[#121620] transition-colors gap-3 sm:gap-4"
          >
            <div className="lg:col-span-2 font-tech-mono text-[11px] text-gray-500 flex lg:block items-center justify-between">
              <div className="text-[#38B87C] uppercase">{post.tag}</div>
              <div>{post.date}</div>
            </div>

            <div className="lg:col-span-8 space-y-1">
              <h2 className="heading-section font-extrabold uppercase text-white group-hover:text-[#D44B1E] transition-colors">
                {post.title}
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{post.excerpt}</p>
            </div>

            <div className="lg:col-span-2 flex lg:justify-end font-tech-mono text-xs text-[#D44B1E] font-bold uppercase">
              <span className="inline-flex items-center gap-1">
                Читать <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const NewsPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = NEWS_POSTS.find((n) => n.slug === slug) ?? NEWS_POSTS[0];

  return (
    <article className="max-w-4xl mx-auto border-x border-b border-[#202530] bg-[#0D0F14]">
      <div className="px-4 sm:px-6 py-3.5 border-b border-[#202530] bg-[#090A0D] flex items-center justify-between font-tech-mono text-xs">
        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-gray-300 hover:text-[#D44B1E] uppercase"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Все новости</span>
        </Link>
        <span className="text-gray-400">{post.date}</span>
      </div>

      <div className="p-4 sm:p-8 lg:p-10 space-y-5">
        <h1 className="heading-page font-extrabold uppercase text-white">{post.title}</h1>
        <div className="space-y-4 text-xs sm:text-base text-gray-300 leading-relaxed border-t border-[#202530] pt-5">
          {post.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
};
