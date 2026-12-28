'use client';

import Link from 'next/link';
import {
    type MouseEvent,
    useEffect,
    useState,
    useSyncExternalStore,
    useTransition,
} from 'react';
import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Mail, Moon, Sun } from 'lucide-react';

import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassLayer } from '@/components/liquid-glass/glass-layer';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { refuseSoftwareWebgl } from '@/lib/softwareWebgl';
import { setUserLocale } from '@/services/locale';
import { Locale, defaultLocale, languages } from '@/i18n/config';
import ContactDialog from './ContactDialog';

// Runs once in the browser, before any glass mounts.
refuseSoftwareWebgl();

const noopSubscribe = () => () => {};

const SECTIONS = ['work', 'services', 'background'] as const;
type Section = (typeof SECTIONS)[number];

/** The section that crosses the middle of the screen, or null between them. */
function useCurrentSection(enabled: boolean) {
    const [current, setCurrent] = useState<Section | null>(null);

    useEffect(() => {
        if (!enabled) return;
        const observer = new IntersectionObserver(
            (entries) => {
                for (const { target, isIntersecting } of entries) {
                    const id = target.id as Section;
                    setCurrent((now) =>
                        isIntersecting ? id : now === id ? null : now
                    );
                }
            },
            { rootMargin: '-50% 0px -50% 0px' }
        );
        for (const id of SECTIONS) {
            const section = document.getElementById(id);
            if (section) observer.observe(section);
        }
        return () => observer.disconnect();
    }, [enabled]);

    return enabled ? current : null;
}

interface NavbarProps {
    initialLocale?: Locale;
}

export default function Navbar({ initialLocale }: NavbarProps) {
    const t = useTranslations('Navbar');
    const onHome = usePathname() === '/';
    const current = useCurrentSection(onHome);
    const { resolvedTheme, setTheme } = useTheme();
    // The server can't know the theme: render as light until hydrated so the
    // first client render matches the server HTML.
    const hydrated = useSyncExternalStore(
        noopSubscribe,
        () => true,
        () => false
    );
    const isDark = hydrated && resolvedTheme === 'dark';
    const [locale, setLocale] = useState<Locale>(
        initialLocale ?? defaultLocale
    );
    const [, startTransition] = useTransition();

    const selectLocale = (next: Locale) => {
        if (next === locale) return;
        setLocale(next);
        startTransition(() => setUserLocale(next));
    };

    // On the home page the name scrolls back to the top. A plain link to "/"
    // would be a same-page navigation that keeps the scroll position.
    const toTop = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!onHome) return;
        event.preventDefault();
        if (window.location.hash) {
            history.replaceState(null, '', window.location.pathname);
        }
        window.scrollTo({ top: 0 });
        document.getElementById('main')?.focus({ preventScroll: true });
    };

    return (
        <header>
            {/* The name belongs to the page and scrolls away; the controls float. */}
            <div className="absolute inset-x-0 top-0 z-30">
                <div className="wrap flex h-20 items-center">
                    <Link
                        href="/"
                        onClick={toTop}
                        className="flex min-h-11 items-center text-[1.0625rem] leading-tight font-semibold tracking-[-0.01em] max-xs:w-min"
                    >
                        Marlon Werth
                    </Link>
                </div>
            </div>

            <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
                <div className="wrap relative flex h-20 items-center justify-end gap-2 *:pointer-events-auto">
                    <nav
                        aria-label="Main"
                        data-glass-host=""
                        className="relative isolate hidden h-12 items-center gap-1 rounded-full bg-white/70 p-1 text-[0.9375rem] font-semibold text-neutral-900 backdrop-blur-md lg:flex xl:absolute xl:left-1/2 xl:-translate-x-1/2 dark:bg-neutral-800/70 dark:text-white"
                    >
                        <GlassLayer surface="hybrid" swell={false} />
                        {SECTIONS.map((id) => (
                            <a
                                key={id}
                                href={onHome ? `#${id}` : `/#${id}`}
                                aria-current={
                                    current === id ? 'location' : undefined
                                }
                                className="flex h-10 items-center rounded-full px-4 transition-colors duration-200 hover:bg-black/[0.075] aria-[current]:bg-ink aria-[current]:text-bg dark:hover:bg-white/10 dark:aria-[current]:bg-ink"
                            >
                                {t(id)}
                            </a>
                        ))}
                    </nav>

                    <GlassTabs
                        aria-label={t('language')}
                        size="lg"
                        className="max-sm:[&>[role=radio]]:px-2.5! max-xs:[&>[role=radio]]:px-1.5!"
                        value={locale}
                        onValueChange={selectLocale}
                        options={languages.map(({ code, label }) => ({
                            value: code,
                            label: code.toUpperCase(),
                            'aria-label': label,
                        }))}
                    />
                    <GlassButton
                        size="lg"
                        className="w-12 px-0!"
                        aria-label={
                            isDark ? t('themeToLight') : t('themeToDark')
                        }
                        onClick={() => setTheme(isDark ? 'light' : 'dark')}
                    >
                        {isDark ? <Sun /> : <Moon />}
                    </GlassButton>
                    <ContactDialog
                        className="max-sm:w-12 max-sm:px-0!"
                        icon={<Mail className="sm:hidden" />}
                    >
                        <span className="max-sm:sr-only">{t('contact')}</span>
                    </ContactDialog>
                </div>
            </div>
        </header>
    );
}
