import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Download,
  FilePlus2,
  KeyRound,
  Layers,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type {
  AdminKeyLicenseRow,
  AdminKeyPoolTariff,
  AdminLang,
  LowStockItem,
} from '../../types/admin';
import {
  ADMIN_INITIAL_KEY_LICENSES,
  ADMIN_INITIAL_KEY_POOLS,
} from '../../data/adminData';
import { BrutalistSelect, type BrutalistSelectOption } from '../ui/BrutalistSelect';

interface AdminKeysTabProps {
  lang: AdminLang;
  preselectedItem?: LowStockItem | null;
}

type PoolFilter = 'all' | 'in_stock' | 'empty';

function maskLicenseKey(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 8) return `${clean.slice(0, 4)}-****`;
  return `${clean.slice(0, Math.min(11, clean.length - 4))}-****`;
}

export const AdminKeysTab: React.FC<AdminKeysTabProps> = ({
  lang,
  preselectedItem,
}) => {
  const [pools, setPools] = useState<AdminKeyPoolTariff[]>(ADMIN_INITIAL_KEY_POOLS);
  const [licenses, setLicenses] = useState<AdminKeyLicenseRow[]>(ADMIN_INITIAL_KEY_LICENSES);
  const [poolsOpen, setPoolsOpen] = useState<boolean>(false);
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('all');

  const [selectedPoolId, setSelectedPoolId] = useState<string>(ADMIN_INITIAL_KEY_POOLS[0].id);
  const [keysTextarea, setKeysTextarea] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync if jumped from Overview "Пополнить ->"
  useEffect(() => {
    if (!preselectedItem) return;
    const matched = pools.find(
      (p) =>
        p.productName.toLowerCase() === preselectedItem.productName.toLowerCase() &&
        p.tariffLabel.toLowerCase() === preselectedItem.tariffLabel.toLowerCase()
    );
    if (matched) {
      setSelectedPoolId(matched.id);
    }
  }, [preselectedItem, pools]);

  const poolSummary = useMemo(() => {
    let totalAvail = 0;
    let totalReserved = 0;
    let totalIssued = 0;
    let emptyCount = 0;
    for (const p of pools) {
      totalAvail += p.available;
      totalReserved += p.reserved;
      totalIssued += p.issued;
      if (p.available === 0) emptyCount += 1;
    }
    return { totalAvail, totalReserved, totalIssued, emptyCount };
  }, [pools]);

  const filteredPools = useMemo(() => {
    if (poolFilter === 'in_stock') return pools.filter((p) => p.available > 0);
    if (poolFilter === 'empty') return pools.filter((p) => p.available === 0);
    return pools;
  }, [pools, poolFilter]);

  const poolSelectOptions: Array<BrutalistSelectOption<string>> = useMemo(
    () =>
      pools.map((p) => ({
        value: p.id,
        label: `${p.productName} — ${p.tariffLabel} (${p.priceRub.toFixed(2)} RUB)`,
        meta: `${p.available} ${lang === 'ru' ? 'шт.' : 'pcs'}`,
      })),
    [pools, lang]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content.trim()) {
        setKeysTextarea((prev) => (prev.trim() ? `${prev.trim()}\n${content.trim()}` : content.trim()));
        setImportNotice(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPool = pools.find((p) => p.id === selectedPoolId);
    if (!targetPool) return;

    const rawLines = keysTextarea
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (rawLines.length === 0) {
      setImportNotice({
        type: 'err',
        text:
          lang === 'ru'
            ? 'Добавьте хотя бы один ключ вручную или загрузите .txt / .csv файл.'
            : 'Paste at least one key or upload a .txt / .csv file.',
      });
      return;
    }

    const uniqueLines = Array.from(new Set(rawLines));
    const skippedDuplicates = rawLines.length - uniqueLines.length;

    const newRows: AdminKeyLicenseRow[] = uniqueLines.map((key, idx) => ({
      id: `kl-imp-${Date.now()}-${idx}`,
      productName: targetPool.productName,
      tariffLabel: targetPool.tariffLabel,
      status: 'in_stock',
      keyMasked: maskLicenseKey(key),
      issuedAt: null,
    }));

    setPools((prev) =>
      prev.map((p) =>
        p.id === targetPool.id ? { ...p, available: p.available + uniqueLines.length } : p
      )
    );
    setLicenses((prev) => [...newRows, ...prev]);
    setKeysTextarea('');
    setUploadedFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    setImportNotice({
      type: 'ok',
      text:
        lang === 'ru'
          ? `Загружено ${uniqueLines.length} шт. в «${targetPool.productName} (${targetPool.tariffLabel})»${
              skippedDuplicates > 0 ? ` · отфильтровано дубликатов: ${skippedDuplicates}` : ''
            }.`
          : `Imported ${uniqueLines.length} keys into "${targetPool.productName} (${targetPool.tariffLabel})"${
              skippedDuplicates > 0 ? ` · duplicates filtered: ${skippedDuplicates}` : ''
            }.`,
    });
  };

  const handleExportCsv = () => {
    const header = 'Product,Tariff,Status,Key,IssuedAt\n';
    const body = licenses
      .map(
        (l) =>
          `"${l.productName}","${l.tariffLabel}","${l.status}","${l.keyMasked}","${l.issuedAt ?? ''}"`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fayzer-keys-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER WITH CSV EXPORT
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <KeyRound className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Управление ключами' : 'Key vault'}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="chamfer-dark px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-accent-text shrink-0" />
          <span>{lang === 'ru' ? 'Экспорт в CSV' : 'Export CSV'}</span>
        </button>
      </section>

      {/* =====================================================================
          2. COLLAPSIBLE KEY POOLS SUMMARY (LIKE OVERVIEW DROPDOWN) + MASS IMPORT
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void space-y-6">
        {/* Collapsible Key Pools Stock Dropdown */}
        <div className="border border-line-strong bg-surface-cell border-l-[3px] border-l-accent">
          <button
            type="button"
            onClick={() => setPoolsOpen((prev) => !prev)}
            aria-expanded={poolsOpen}
            className="w-full px-4 py-3 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-surface-hover/50 transition-colors cursor-pointer"
          >
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <span className="h-7 w-7 border border-accent/40 bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
                <Layers className="h-4 w-4" />
              </span>

              <span className="font-brutal text-xs sm:text-sm font-bold uppercase tracking-wide text-white">
                {lang === 'ru' ? 'Остатки по пулам ключей' : 'Key pool balances'}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="border border-line-strong bg-surface-void px-2 py-0.5 font-tech-mono text-[10px] uppercase text-gray-300 whitespace-nowrap">
                  {pools.length} {lang === 'ru' ? 'тарифов' : 'tariffs'}
                </span>
                <span className="border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 font-tech-mono text-[10px] uppercase text-[#38B87C] whitespace-nowrap">
                  {lang === 'ru' ? 'Доступно' : 'Avail'}: {poolSummary.totalAvail}
                </span>
                <span className="hidden sm:inline-flex border border-[#735619] bg-[#1C160A] px-2 py-0.5 font-tech-mono text-[10px] uppercase text-[#D8A848] whitespace-nowrap">
                  {lang === 'ru' ? 'Бронь' : 'Res'}: {poolSummary.totalReserved}
                </span>
                <span className="hidden sm:inline-flex border border-accent/40 bg-accent/10 px-2 py-0.5 font-tech-mono text-[10px] uppercase text-accent-text whitespace-nowrap">
                  {lang === 'ru' ? 'Выдано' : 'Issued'}: {poolSummary.totalIssued}
                </span>
                {poolSummary.emptyCount > 0 && (
                  <span className="border border-[#5E2530] bg-[#1A0D10] px-2 py-0.5 font-tech-mono text-[10px] uppercase text-[#E56B7A] whitespace-nowrap">
                    {lang === 'ru' ? 'Пустых' : 'Empty'}: {poolSummary.emptyCount}
                  </span>
                )}
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-accent-text ml-auto shrink-0">
              <span className="hidden sm:inline">
                {poolsOpen
                  ? lang === 'ru'
                    ? 'Свернуть'
                    : 'Collapse'
                  : lang === 'ru'
                    ? 'Показать пулы'
                    : 'Show pools'}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  poolsOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {poolsOpen && (
            <div className="border-t border-line bg-surface-void">
              <div className="px-4 sm:px-5 py-2.5 border-b border-line bg-surface-subtle flex flex-wrap items-center gap-1.5">
                {(
                  [
                    {
                      id: 'all' as const,
                      label: `${lang === 'ru' ? 'Все' : 'All'} (${pools.length})`,
                    },
                    {
                      id: 'in_stock' as const,
                      label: `${lang === 'ru' ? 'В наличии' : 'In stock'} (${
                        pools.length - poolSummary.emptyCount
                      })`,
                    },
                    {
                      id: 'empty' as const,
                      label: `${lang === 'ru' ? 'Пустые · 0 шт.' : 'Empty · 0'} (${
                        poolSummary.emptyCount
                      })`,
                    },
                  ]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPoolFilter(tab.id)}
                    className={`px-2.5 py-1 border font-tech-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                      poolFilter === tab.id
                        ? 'border-accent bg-accent/15 text-white font-bold'
                        : 'border-line bg-surface-cell text-gray-400 hover:border-line-strong hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-line max-h-[340px] overflow-y-auto">
                {filteredPools.map((pool) => {
                  const isSelected = pool.id === selectedPoolId;
                  return (
                    <div
                      key={pool.id}
                      className={`px-4 sm:px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                        isSelected ? 'bg-accent/10' : 'hover:bg-surface-hover/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 ${
                            pool.available > 0 ? 'bg-[#26A669]' : 'bg-[#C44555]'
                          }`}
                        />
                        <span className="font-brutal text-xs sm:text-[13px] font-bold uppercase text-white">
                          {pool.productName}
                        </span>
                        <span className="border border-line-strong bg-surface-cell px-2 py-0.5 font-tech-mono text-[10px] text-gray-300">
                          {pool.tariffLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 font-tech-mono text-[11px] shrink-0">
                        <span className="text-gray-400">
                          {lang === 'ru' ? 'Доступно' : 'Avail'}:{' '}
                          <strong
                            className={
                              pool.available > 0 ? 'text-[#38B87C]' : 'text-[#E56B7A]'
                            }
                          >
                            {pool.available}
                          </strong>
                        </span>
                        <span className="text-gray-400">
                          {lang === 'ru' ? 'Бронь' : 'Res'}:{' '}
                          <strong className="text-[#D8A848]">{pool.reserved}</strong>
                        </span>
                        <span className="text-gray-400">
                          {lang === 'ru' ? 'Выдано' : 'Issued'}:{' '}
                          <strong className="text-accent-text">{pool.issued}</strong>
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPoolId(pool.id);
                            setPoolsOpen(false);
                          }}
                          className="border border-line-strong bg-surface-cell hover:border-accent px-2 py-0.5 text-[10px] uppercase text-accent-text hover:text-white transition-colors cursor-pointer"
                        >
                          {lang === 'ru' ? 'Пополнить' : 'Select'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* =====================================================================
            3. MASS KEY IMPORT FORM
            ===================================================================== */}
        <form
          onSubmit={handleImportSubmit}
          className="border border-line bg-surface-cell p-4 sm:p-6 space-y-5"
        >
          <div className="space-y-1">
            <h2 className="heading-section font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Массовый импорт ключей в пул' : 'Bulk import keys to pool'}
            </h2>
            <p className="text-xs text-gray-400">
              {lang === 'ru'
                ? 'Выберите товар и тариф, вставьте ключи построчно или загрузите текстовый файл (.txt / .csv)'
                : 'Select product & tariff, paste keys one per line or upload a (.txt / .csv) file'}
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Товар и тариф назначения:' : 'Target product & tariff:'}
            </span>
            <div className="border border-line">
              <BrutalistSelect
                ariaLabel={lang === 'ru' ? 'Товар и тариф' : 'Product and tariff'}
                value={selectedPoolId}
                options={poolSelectOptions}
                onChange={setSelectedPoolId}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="bulk-keys-textarea"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru'
                  ? 'Способ 1: Вставить списком (по одному на строку)'
                  : 'Method 1: Paste list (one key per line)'}
              </label>
              <textarea
                id="bulk-keys-textarea"
                rows={6}
                value={keysTextarea}
                onChange={(e) => {
                  setKeysTextarea(e.target.value);
                  setImportNotice(null);
                }}
                placeholder={'KEY-XXXX-1111-2222\nKEY-YYYY-3333-4444'}
                className="w-full border border-line bg-surface-inset px-3.5 py-3 font-tech-mono text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-accent leading-relaxed resize-y"
              />
            </div>

            <div className="space-y-1.5 flex flex-col">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru'
                  ? 'Способ 2: Загрузить файлом (.txt или .csv)'
                  : 'Method 2: Upload file (.txt or .csv)'}
              </span>
              <div className="flex-1 min-h-[150px] border border-dashed border-line-strong bg-surface-inset p-5 flex flex-col items-center justify-center text-center gap-3">
                <FilePlus2 className="h-7 w-7 text-gray-500" />
                <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                  {lang === 'ru'
                    ? 'Каждый ключ должен быть на новой строке. Дубликаты будут автоматически отсеяны.'
                    : 'Each key must be on a new line. Duplicates are automatically filtered out.'}
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.csv,text/plain"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="chamfer-dark px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider"
                  >
                    <Upload className="h-3.5 w-3.5 text-accent-text" />
                    <span>{lang === 'ru' ? 'Выберите файл' : 'Choose file'}</span>
                  </button>
                  <span className="font-tech-mono text-[11px] text-gray-500">
                    {uploadedFileName ?? (lang === 'ru' ? 'Файл не выбран' : 'No file selected')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {importNotice && (
            <div
              className={`border p-3 font-tech-mono text-xs flex items-center gap-2 ${
                importNotice.type === 'ok'
                  ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                  : 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
              }`}
            >
              {importNotice.type === 'ok' ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{importNotice.text}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-line">
            <span className="inline-flex items-center gap-2 font-tech-mono text-[11px] text-gray-500">
              <ShieldCheck className="h-4 w-4 text-gray-400 shrink-0" />
              <span>
                {lang === 'ru'
                  ? 'Дубликаты будут автоматически отфильтрованы и не попадут в базу дважды.'
                  : 'Duplicates are automatically filtered out and never stored twice.'}
              </span>
            </span>

            <button
              type="submit"
              className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
            >
              {lang === 'ru' ? 'Загрузить ключи в пул' : 'Import keys to pool'}
            </button>
          </div>
        </form>
      </section>

      {/* =====================================================================
          4. RECENT LOADED & ISSUED LICENSES TABLE
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru'
              ? 'Последние загруженные и выданные лицензии'
              : 'Recent loaded & issued licenses'}
          </h2>
          <span className="border border-line-strong bg-surface-void px-2.5 py-0.5 font-tech-mono text-[10px] sm:text-[11px] text-gray-300 whitespace-nowrap">
            {licenses.length} {lang === 'ru' ? 'шт.' : 'items'}
          </span>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Товары' : 'Product'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Тариф' : 'Tariff'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Ключ / Данные' : 'Key / Data'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Дата' : 'Date'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {licenses.map((lic) => {
                const inStock = lic.status === 'in_stock';
                return (
                  <tr
                    key={lic.id}
                    className="hover:bg-surface-hover/50 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-6 lg:px-8 py-3.5 font-brutal text-xs font-bold uppercase text-white whitespace-nowrap">
                      {lic.productName}
                    </td>
                    <td className="px-4 py-3.5 text-gray-400 whitespace-nowrap">
                      {lic.tariffLabel}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                          inStock
                            ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                            : 'border-accent/40 bg-accent/10 text-accent-text'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${
                            inStock ? 'bg-[#26A669]' : 'bg-accent'
                          }`}
                        />
                        {inStock
                          ? lang === 'ru'
                            ? 'В наличии'
                            : 'In stock'
                          : lang === 'ru'
                            ? 'Выдан клиенту'
                            : 'Issued'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#6CB2D4] whitespace-nowrap">
                      {lic.keyMasked}
                    </td>
                    <td className="px-6 lg:px-8 py-3.5 text-right text-gray-400 whitespace-nowrap">
                      {lic.issuedAt ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-line">
          {licenses.map((lic) => {
            const inStock = lic.status === 'in_stock';
            return (
              <div key={lic.id} className="p-4 space-y-2 font-tech-mono text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-brutal text-xs font-bold uppercase text-white">
                    {lic.productName} ({lic.tariffLabel})
                  </span>
                  <span
                    className={`border px-2 py-0.5 text-[10px] uppercase shrink-0 ${
                      inStock
                        ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                        : 'border-accent/40 bg-accent/10 text-accent-text'
                    }`}
                  >
                    {inStock
                      ? lang === 'ru'
                        ? 'В наличии'
                        : 'In stock'
                      : lang === 'ru'
                        ? 'Выдан'
                        : 'Issued'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <code className="text-[#6CB2D4]">{lic.keyMasked}</code>
                  <span className="text-gray-500">{lic.issuedAt ?? '—'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
