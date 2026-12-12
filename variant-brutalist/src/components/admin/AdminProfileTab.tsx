import React, { useState } from 'react';
import { AlertCircle, Check, Lock, ShieldCheck, User } from 'lucide-react';
import type { AdminLang } from '../../types/admin';
import { ADMIN_PROFILE } from '../../data/adminData';

interface AdminProfileTabProps {
  lang: AdminLang;
}

export const AdminProfileTab: React.FC<AdminProfileTabProps> = ({ lang }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordNotice, setPasswordNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword.trim()) {
      setPasswordNotice({
        type: 'err',
        text: lang === 'ru' ? 'Введите текущий пароль.' : 'Enter your current password.',
      });
      return;
    }
    if (nextPassword.length < 6) {
      setPasswordNotice({
        type: 'err',
        text:
          lang === 'ru'
            ? 'Новый пароль должен содержать минимум 6 символов.'
            : 'New password must be at least 6 characters.',
      });
      return;
    }
    if (nextPassword !== confirmPassword) {
      setPasswordNotice({
        type: 'err',
        text: lang === 'ru' ? 'Пароли не совпадают.' : 'Passwords do not match.',
      });
      return;
    }

    setCurrentPassword('');
    setNextPassword('');
    setConfirmPassword('');
    setPasswordNotice({
      type: 'ok',
      text:
        lang === 'ru'
          ? 'Пароль учётной записи администратора успешно обновлён.'
          : 'Administrator password updated successfully.',
    });
  };

  return (
    <div className="w-full divide-y divide-line border-b border-line bg-surface-void">
      {/* Header */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 bg-surface-cell space-y-1">
        <h1 className="heading-page font-extrabold uppercase text-white">
          {lang === 'ru' ? 'Мой профиль и безопасность' : 'My profile & security'}
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
          {lang === 'ru'
            ? 'Управление собственными учетными данными и просмотр прав доступа в системе Fayzer CRM'
            : 'Manage your credentials and review access permissions in Fayzer CRM'}
        </p>
      </section>

      {/* =====================================================================
          1. ДАННЫЕ АККАУНТА
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <User className="h-4 w-4 text-accent-text shrink-0" />
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Данные аккаунта' : 'Account details'}
          </h2>
        </div>

        <div className="max-w-4xl space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="border border-line bg-surface-inset p-3.5 space-y-1">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 block">
                {lang === 'ru' ? 'Логин' : 'Login'}
              </span>
              <span className="font-tech-mono text-sm font-bold text-white block truncate">
                {ADMIN_PROFILE.login}
              </span>
            </div>

            <div className="border border-line bg-surface-inset p-3.5 space-y-1">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 block">
                Email
              </span>
              <span className="font-tech-mono text-sm font-bold text-white block break-all">
                {ADMIN_PROFILE.email}
              </span>
            </div>

            <div className="border border-line bg-surface-inset p-3.5 space-y-1.5">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 block">
                {lang === 'ru' ? 'Роль в системе' : 'System role'}
              </span>
              <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-2.5 py-0.5 font-tech-mono text-[10px] font-bold uppercase text-[#38B87C]">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span>{lang === 'ru' ? ADMIN_PROFILE.roleRu : ADMIN_PROFILE.roleEn}</span>
              </span>
            </div>

            <div className="border border-line bg-surface-inset p-3.5 space-y-1">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 block">
                {lang === 'ru' ? 'Баланс' : 'Balance'}
              </span>
              <span className="font-tech-mono text-sm font-bold text-[#38B87C] block">
                {ADMIN_PROFILE.balanceRub.toFixed(1)}{' '}
                <span className="text-xs font-normal text-gray-400">RUB</span>
              </span>
            </div>
          </div>

          <div className="border border-line bg-surface-cell divide-y divide-line">
            <div className="p-4 space-y-2.5">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Доступ к категориям' : 'Category access'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ADMIN_PROFILE.categories.map((cat) => (
                  <span
                    key={cat}
                    className="border border-accent/40 bg-accent/10 px-2.5 py-1 font-tech-mono text-[10px] uppercase tracking-wider text-accent-text"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 space-y-2.5">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Доступ к проектам' : 'Project access'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ADMIN_PROFILE.projects.map((project) => (
                  <span
                    key={project}
                    className="border border-[#4E95B8]/40 bg-[#4E95B8]/10 px-2.5 py-1 font-tech-mono text-[10px] uppercase tracking-wider text-[#6CB2D4]"
                  >
                    {project}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. СМЕНА СОБСТВЕННОГО ПАРОЛЯ (MATCHING ACCOUNT SECURITY BLOCK)
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-accent-text shrink-0" />
            <h2 className="heading-section font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Смена собственного пароля' : 'Change your password'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            {lang === 'ru'
              ? 'Регулярно обновляйте пароль для защиты учетной записи администратора'
              : 'Regularly update your password to protect your administrator account'}
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="max-w-xl space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-current-pass"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Текущий пароль *' : 'Current password *'}
            </label>
            <input
              id="admin-current-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setPasswordNotice(null);
              }}
              placeholder={lang === 'ru' ? 'Введите текущий пароль' : 'Enter current password'}
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-next-pass"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Новый пароль *' : 'New password *'}
            </label>
            <input
              id="admin-next-pass"
              type="password"
              value={nextPassword}
              onChange={(e) => {
                setNextPassword(e.target.value);
                setPasswordNotice(null);
              }}
              placeholder={lang === 'ru' ? 'Минимум 6 символов' : 'Minimum 6 characters'}
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-confirm-pass"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Повторите новый пароль *' : 'Confirm new password *'}
            </label>
            <input
              id="admin-confirm-pass"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordNotice(null);
              }}
              placeholder={lang === 'ru' ? 'Повторите новый пароль' : 'Repeat new password'}
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          {passwordNotice && (
            <div
              className={`border p-3 font-tech-mono text-xs flex items-center gap-2 ${
                passwordNotice.type === 'ok'
                  ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                  : 'border-[#5E2530] bg-[#1A0D10] text-[#D96B78]'
              }`}
            >
              {passwordNotice.type === 'ok' ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{passwordNotice.text}</span>
            </div>
          )}

          <button
            type="submit"
            className="chamfer-orange px-6 py-3 font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap"
          >
            {lang === 'ru' ? 'Обновить пароль' : 'Update password'}
          </button>
        </form>
      </section>
    </div>
  );
};
