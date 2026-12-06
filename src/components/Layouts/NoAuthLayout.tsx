import React, { useCallback, useEffect } from 'react';
import { Link, Navigate, Outlet, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useTokens } from '../../hooks/useTokens.ts';
import { authGoogle } from '../../api/auth.ts';
import { brand } from '../../brand';

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=whimo.camertrace.cm';

const heroGradient = 'linear-gradient(to bottom, var(--color-hero-start), var(--color-hero-end))';
const heroBackground = brand.heroWatermark ? `url("${brand.heroWatermark}"), ${heroGradient}` : heroGradient;

const NoAuthLayout: React.FC = () => {
  const { t, i18n } = useTranslation('common');

  const { isAuthenticated, setTokens } = useTokens();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const googleAuth = useCallback(
    async (code: string) => {
      const { data } = await authGoogle({
        code,
        redirect_uri: `${import.meta.env.VITE_BASE_URL}/oauth/callback`,
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      });

      if (data && data.access && data.refresh) {
        setTokens(data.access, data.refresh);
        navigate('/transactions');
      }
    },
    [navigate, setTokens],
  );

  useEffect(() => {
    const code = searchParams.get('code');

    if (code) {
      searchParams.delete('code');
      void googleAuth(code);
    }
  }, [googleAuth, searchParams]);

  const heroNote = brand.heroNoteFor(i18n.language);

  if (isAuthenticated) {
    return <Navigate to="/transactions" replace />;
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[500px_1fr] xl:grid-cols-[708px_1fr]">
      <div
        className="px-6 py-12 lg:px-10 lg:py-16 flex flex-col justify-between items-center gap-8 text-white text-center relative bg-center bg-cover bg-no-repeat min-h-[450px] lg:min-h-screen"
        style={{ backgroundImage: heroBackground }}
      >
        <div className="flex-1 flex flex-col justify-center items-center gap-6 lg:gap-8">
          {brand.heroLogo && (
            <img
              src={brand.heroLogo}
              alt={brand.name}
              className="w-44 lg:w-64 max-w-full h-auto animate-fade-up"
            />
          )}
          <div className="flex flex-col items-center gap-3">
            <p className="text-[48px] lg:text-[70px] leading-tight lg:leading-13.5 font-heading font-semibold">{brand.name}</p>
            <h1 className="max-w-117 text-[20px] lg:text-[24px] leading-snug font-heading font-semibold">{brand.taglineFor(i18n.language)}</h1>
            <p className="max-w-117 opacity-80 text-sm lg:text-base">{brand.heroDescriptionFor(i18n.language) ?? t('splash_description')}</p>
          </div>
          {heroNote && <p className="max-w-117 opacity-70 text-sm">{heroNote}</p>}
        </div>

        <div className="w-full mt-auto pt-6 border-t border-white/15">
          <div className="flex flex-col items-center gap-2.5">
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-gray-100 hover:bg-gray-90 border border-white/25 text-white font-medium text-sm transition-all shadow-md hover:scale-105"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#00D7FE" d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.7-.6-1.2V3c0-.5.2-1 .6-1.2z" />
                <path fill="#00F076" d="m16.8 8.6-3.4 3.4-9.8-10.2c.3-.2.8-.2 1.2 0l12 6.8z" />
                <path fill="#FF3A44" d="m16.8 15.4-12 6.8c-.4.2-.9.2-1.2 0l9.8-10.2 3.4 3.4z" />
                <path fill="#FFD500" d="M21 12c0 .5-.3.9-.7 1.1l-3.5 2.3-3.4-3.4 3.4-3.4 3.5 2.3c.4.2.7.6.7 1.1z" />
              </svg>
              {t('play_store_btn')}
            </a>
            <Link to="/download" className="text-xs text-white opacity-80 hover:opacity-100 underline underline-offset-2">
              {t('download_apk_alternative')}
            </Link>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-center items-center w-full px-4 py-12 lg:py-16 lg:px-10 min-h-[60vh] lg:min-h-screen">
        <Outlet />
      </div>
    </div>
  );
};

export default NoAuthLayout;
