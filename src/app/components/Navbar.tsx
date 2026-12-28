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
import { Globe, Mail, Moon, Sun } from 'lucide-react';

import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassLayer } from '@/components/liquid-glass/glass-layer';
import {
    GlassMenu,
    GlassMenuContent,
    GlassMenuRadioGroup,
    GlassMenuRadioItem,
    GlassMenuTrigger,
} from '@/components/liquid-glass/glass-menu';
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

/** Whether a section that is black in both themes lies behind the controls. */
function useOverBlack(pathname: string) {
    const [over, setOver] = useState(false);

    useEffect(() => {
        const section = document.querySelector('main section.dark');
        if (!section) return;
        const observer = new IntersectionObserver(
            ([entry]) => setOver(entry.isIntersecting),
            { rootMargin: '0px 0px -95% 0px' }
        );
        observer.observe(section);
        return () => {
            observer.disconnect();
            setOver(false);
        };
    }, [pathname]);

    return over;
}

interface NavbarProps {
    initialLocale?: Locale;
}

export default function Navbar({ initialLocale }: NavbarProps) {
    const t = useTranslations('Navbar');
    const pathname = usePathname();
    const onHome = pathname === '/';
    const overBlack = useOverBlack(pathname);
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

            {/* The glass takes its tone from the nearest painted ground, so over the
                black section it gets one that is too faint to see. A changed
                data-theme makes it read its colours again. */}
            <div
                data-theme={overBlack ? 'dark' : undefined}
                className={`pointer-events-none fixed inset-x-0 top-0 z-40 ${overBlack ? 'dark bg-black/1 text-ink' : ''}`}
            >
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

                    <GlassMenu>
                        <GlassMenuTrigger
                            aria-label={`${t('language')}: ${locale.toUpperCase()}`}
                            className="px-4 font-semibold!"
                        >
                            <Globe aria-hidden />
                            {locale.toUpperCase()}
                        </GlassMenuTrigger>
                        <GlassMenuContent align="end">
                            <GlassMenuRadioGroup
                                value={locale}
                                onValueChange={(next) =>
                                    selectLocale(next as Locale)
                                }
                            >
                                {languages.map(({ code, label }) => (
                                    <GlassMenuRadioItem
                                        key={code}
                                        value={code}
                                        lang={code}
                                        closeOnSelect
                                    >
                                        {label}
                                    </GlassMenuRadioItem>
                                ))}
                            </GlassMenuRadioGroup>
                        </GlassMenuContent>
                    </GlassMenu>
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
