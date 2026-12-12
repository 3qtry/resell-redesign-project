import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Unlink,
} from 'lucide-react';
import { useDeck } from '../../context/DeckContext';

export const SecurityAccountTab: React.FC = () => {
  const { user, updateUserEmail, toggleTelegramLink } = useDeck();

  const [newEmail, setNewEmail] = useState<string>(user?.email ?? '');
  const [emailStep, setEmailStep] = useState<'idle' | 'code'>('idle');
  const [verifyCode, setVerifyCode] = useState<string>('');
  const [emailNotice, setEmailNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [nextPassword, setNextPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [passwordNotice, setPasswordNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [tgNotice, setTgNotice] = useState<string | null>(null);

  if (!user) return null;

  const handleRequestEmailCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmail.trim();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setEmailNotice({ type: 'err', text: 'Укажите корректный адрес электронной почты.' });
      return;
    }
    if (cleaned.toLowerCase() === user.email.toLowerCase()) {
      setEmailNotice({ type: 'err', text: 'Этот адрес уже привязан к вашей учётной записи.' });
      return;
    }
    setEmailStep('code');
    setVerifyCode('');
    setEmailNotice({
      type: 'ok',
      text: `Код подтверждения отправлен на ${cleaned}. Введите любой 6-значный код для демо-подтверждения.`,
    });
  };

  const handleConfirmEmailCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyCode.trim().length < 4) {
      setEmailNotice({ type: 'err', text: 'Введите код подтверждения из письма.' });
      return;
    }
    updateUserEmail(newEmail.trim());
    setEmailStep('idle');
    setVerifyCode('');
    setEmailNotice({
      type: 'ok',
      text: `Почта успешно обновлена и подтверждена: ${newEmail.trim()}`,
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword.trim()) {
      setPasswordNotice({ type: 'err', text: 'Введите текущий пароль.' });
      return;
    }
    if (nextPassword.length < 6) {
      setPasswordNotice({ type: 'err', text: 'Новый пароль должен содержать минимум 6 символов.' });
      return;
    }
    if (nextPassword !== confirmPassword) {
      setPasswordNotice({ type: 'err', text: 'Пароли не совпадают.' });
      return;
    }

    setCurrentPassword('');
    setNextPassword('');
    setConfirmPassword('');
    setPasswordNotice({ type: 'ok', text: 'Пароль учётной записи успешно обновлён.' });
  };

  const handleToggleTelegram = () => {
    const wasLinked = Boolean(user.telegramHandle);
    toggleTelegramLink('@cyber_buyer');
    setTgNotice(
      wasLinked
        ? 'Telegram аккаунт отвязан от профиля.'
        : 'Telegram @cyber_buyer привязан. Вход в Mini App @resellltdbot синхронизирован.'
    );
  };

  return (
    <div className="w-full divide-y divide-line border-b border-line bg-surface-void">
      {/* =====================================================================
          1. ЭЛЕКТРОННАЯ ПОЧТА
          ===================================================================== */}
      <section className="p-4 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-accent-text shrink-0" />
              <h2 className="heading-section font-extrabold uppercase text-white">
                Электронная почта
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Используется для восстановления доступа, получения чеков и входа по паролю
            </p>
          </div>

          {user.emailVerified && (
            <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-3 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase text-[#38B87C] shrink-0 self-start whitespace-nowrap">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>Email подтвержден</span>
            </span>
          )}
        </div>

        <div className="max-w-3xl space-y-4">
          <div className="border border-line bg-surface-inset px-4 py-3 space-y-0.5">
            <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 block">
              Текущий адрес почты:
            </span>
            <span className="font-tech-mono text-sm font-bold text-white break-all">
              {user.email}
            </span>
          </div>

          <form onSubmit={handleRequestEmailCode} className="space-y-2">
            <label
              htmlFor="security-new-email"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              Привязать другой email
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="security-new-email"
                type="email"
                value={newEmail}
                onChange={(e) => {
                  setNewEmail(e.target.value);
                  setEmailNotice(null);
                }}
                placeholder="name@example.com"
                className="flex-1 border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
              <button
                type="submit"
                className="chamfer-dark px-5 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap shrink-0"
              >
                <span>Получить код на почту</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          </form>

          {emailStep === 'code' && (
            <form
              onSubmit={handleConfirmEmailCode}
              className="border border-accent/50 bg-surface-cell p-4 flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                placeholder="Код из письма (например 123456)"
                className="flex-1 border border-line bg-surface-void px-3.5 py-2 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
              <button
                type="submit"
                className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase whitespace-nowrap shrink-0"
              >
                Подтвердить
              </button>
            </form>
          )}

          {emailNotice && (
            <div
              className={`border p-3 font-tech-mono text-xs flex items-center gap-2 ${
                emailNotice.type === 'ok'
                  ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                  : 'border-[#5E2530] bg-[#1A0D10] text-[#D96B78]'
              }`}
            >
              {emailNotice.type === 'ok' ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{emailNotice.text}</span>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          2. СМЕНА ПАРОЛЯ
          ===================================================================== */}
      <section className="p-4 sm:p-8 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-accent-text shrink-0" />
            <h2 className="heading-section font-extrabold uppercase text-white">Смена пароля</h2>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Смените пароль для входа по логину или email
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="max-w-xl space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="security-current-pass"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              Текущий пароль:
            </label>
            <input
              id="security-current-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setPasswordNotice(null);
              }}
              placeholder="Введите текущий пароль"
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="security-next-pass"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              Новый пароль:
            </label>
            <input
              id="security-next-pass"
              type="password"
              value={nextPassword}
              onChange={(e) => {
                setNextPassword(e.target.value);
                setPasswordNotice(null);
              }}
              placeholder="Минимум 6 символов"
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="security-confirm-pass"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              Повторите новый пароль:
            </label>
            <input
              id="security-confirm-pass"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordNotice(null);
              }}
              placeholder="Повторите новый пароль"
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
            Обновить пароль
          </button>
        </form>
      </section>

      {/* =====================================================================
          3. ПРИВЯЗАННЫЙ TELEGRAM АККАУНТ
          ===================================================================== */}
      <section className="p-4 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2.5">
              <Send className="h-4 w-4 text-[#6CB2D4] shrink-0" />
              <h2 className="heading-section font-extrabold uppercase text-white">
                Привязанный Telegram аккаунт
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Служит для авторизации в 1 клик и доставки уведомлений о статусе заказов
            </p>
          </div>

          {user.telegramHandle && (
            <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-3 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase text-[#38B87C] shrink-0 self-start whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Привязан · {user.telegramHandle}</span>
            </span>
          )}
        </div>

        <div className="max-w-3xl space-y-3">
          <div className="border border-line bg-surface-inset p-4 sm:p-5 space-y-4">
            {user.telegramHandle ? (
              <>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  К профилю привязан аккаунт{' '}
                  <span className="font-tech-mono text-[#6CB2D4] font-bold">
                    {user.telegramHandle}
                  </span>
                  . Вход в Mini App{' '}
                  <a
                    href="https://t.me/resellltdbot"
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent-text hover:underline font-tech-mono"
                  >
                    @resellltdbot
                  </a>{' '}
                  и уведомления о выдаче ключей активны.
                </p>

                <button
                  type="button"
                  onClick={handleToggleTelegram}
                  className="chamfer-dark px-4 py-2.5 font-tech-mono text-xs uppercase text-[#D96B78] hover:border-[#C44555] whitespace-nowrap"
                >
                  <Unlink className="h-3.5 w-3.5 shrink-0" />
                  <span>Отвязать Telegram</span>
                </button>
              </>
            ) : (
              <>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                  Telegram пока не привязан к этому профилю. После привязки вход в Mini App будет
                  выполняться в этот аккаунт автоматически.
                </p>

                <button
                  type="button"
                  onClick={handleToggleTelegram}
                  className="chamfer-dark px-4 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap"
                >
                  <span>Привязать Telegram</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </>
            )}
          </div>

          {tgNotice && (
            <div className="border border-[#1F573C] bg-[#0B1711] p-3 font-tech-mono text-xs text-[#38B87C] flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>{tgNotice}</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
