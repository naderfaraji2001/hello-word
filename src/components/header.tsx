'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { usePathname } from 'next/navigation';
import { CaretDown } from '@phosphor-icons/react/dist/ssr/CaretDown';
import { List } from '@phosphor-icons/react/dist/ssr/List';
import { X } from '@phosphor-icons/react/dist/ssr/X';
import { mainNavigation } from '@/content/navigation';
import { Button } from './ui';
import { HeaderMenu } from './header-menu';

type OpenMenu = { href: string; mode: 'hover' | 'press' };

function isDesktopMouse(event: ReactPointerEvent<HTMLElement>) {
  return event.pointerType === 'mouse' &&
    window.matchMedia('(min-width: 1024px) and (any-hover: hover) and (any-pointer: fine)').matches;
}

export function Header() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const expanded = menu?.href;
  const header = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const disclosure = useRef<HTMLButtonElement>(null);

  const hoverTimer = useRef<number | undefined>(undefined);

  const cancelHover = useCallback(() => window.clearTimeout(hoverTimer.current), []);
  const close = useCallback(() => {
    cancelHover();
    setMenu(null);
    setMobile(false);
  }, [cancelHover]);

  function focusIsInPanel() {
    const panel = document.activeElement?.closest('.nav-panel');
    return Boolean(panel && header.current?.contains(panel));
  }

  function hoverMenu(event: ReactPointerEvent<HTMLButtonElement>, href: string) {
    if (!isDesktopMouse(event)) return;
    cancelHover();
    const button = event.currentTarget;
    hoverTimer.current = window.setTimeout(() => {
      if (focusIsInPanel()) return;
      disclosure.current = button;
      setMenu(current => current?.href === href ? current : { href, mode: 'hover' });
    }, 105);
  }

  function leaveHeader(event: ReactPointerEvent<HTMLElement>) {
    if (!isDesktopMouse(event)) return;
    cancelHover();
    hoverTimer.current = window.setTimeout(() => {
      if (!focusIsInPanel()) setMenu(current => current?.mode === 'hover' ? null : current);
    }, 175);
  }

  useEffect(() => {
    function scroll() {
      const hero = document.querySelector<HTMLElement>('main > .night-intro, main > .legal-hero');
      setScrolled(!hero || hero.getBoundingClientRect().bottom < 110);
    }
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    const desktop = window.matchMedia('(min-width: 1024px)');
    function changeLayout(event: MediaQueryListEvent) {
      if (nav.current?.contains(document.activeElement) || document.activeElement === toggle.current) {
        (event.matches ? logo : toggle).current?.focus();
      }
      close();
    }
    scroll();
    const frame = requestAnimationFrame(close);
    desktop.addEventListener('change', changeLayout);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    window.addEventListener('popstate', close);
    document.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('scroll', scroll);
      cancelAnimationFrame(frame);
      cancelHover();
      desktop.removeEventListener('change', changeLayout);
      window.removeEventListener('resize', scroll);
      window.removeEventListener('popstate', close);
      document.removeEventListener('pointerdown', outside);
    };
  }, [path, close, cancelHover]);

  useEffect(() => {
    if (mobile) nav.current?.querySelector('a')?.focus();
  }, [mobile]);

  useEffect(() => {
    if (!expanded && !mobile) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      cancelHover();
      if (expanded) {
        disclosure.current?.focus();
        setMenu(null);
      } else {
        setMobile(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [expanded, mobile, cancelHover]);

  return <>
    {expanded && !mobile && <div className="mega-backdrop" aria-hidden="true" />}
    <header ref={header} className={`site-header ${scrolled || mobile || expanded ? 'header-light' : ''} ${mobile || expanded ? 'header-open' : ''}`}
    onPointerEnter={event => { if (isDesktopMouse(event)) cancelHover(); }}
    onPointerLeave={leaveHeader}
    onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
        close();
      } else if (menu?.mode === 'hover' && !event.currentTarget.matches(':hover') &&
        event.target.closest('.nav-panel') && !event.relatedTarget?.closest('.nav-panel')) {
        setMenu(null);
      }
    }}>
    <div className="container header-inner">
      <Link ref={logo} className="wordmark" href="/" aria-label="Utopia Tech home" onClick={close}>
        <Image className="wordmark-on-dark" src="/media/utopia-header-dark.png" alt="" width={474} height={120} unoptimized priority />
        <Image className="wordmark-on-light" src="/media/utopia-header-color.png" alt="" width={474} height={120} unoptimized loading="eager" />
      </Link>
      <nav ref={nav} id="site-navigation" className={`site-nav ${mobile ? 'nav-open' : ''}`} aria-label={mobile ? 'Mobile navigation' : 'Main navigation'}>
        <ul>
          <li className="mobile-only"><Link href="/" aria-current={path === '/' ? 'page' : undefined} onClick={close}>Home</Link></li>
          {mainNavigation.map(item => {
            const active = path === item.href || path.startsWith(item.href + '/') ||
              ('entries' in item && item.entries.some(entry => entry.href === path));
            const open = expanded === item.href;
            const id = `menu-${item.href.slice(1)}`;
            return <li key={item.href} className={active ? 'nav-current' : undefined}>
              {'entries' in item ? <>
                <button type="button" aria-expanded={open} aria-controls={id}
                  onPointerEnter={event => hoverMenu(event, item.href)}
                  onPointerLeave={event => { if (isDesktopMouse(event)) cancelHover(); }}
                  onClick={event => {
                    cancelHover();
                    disclosure.current = event.currentTarget;
                    const mouseClick = event.detail > 0 && !mobile;
                    setMenu(current => {
                      if (current?.href === item.href && !(mouseClick && current.mode === 'hover')) return null;
                      return { href: item.href, mode: 'press' };
                    });
                  }}>
                  {item.label}<CaretDown size={13} aria-hidden="true" />
                </button>
                <HeaderMenu group={item} id={id} path={path} open={open} onFollow={close} />
              </> : <Link href={item.href} aria-current={path === item.href ? 'page' : undefined} onClick={close}>{item.label}</Link>}
            </li>;
          })}
          <li className="mobile-only mobile-assessment"><Button href="/assessment" onClick={close}>Request an assessment</Button></li>
        </ul>
      </nav>
      <div className="header-action"><Button href="/assessment" onClick={close}>Request an assessment</Button></div>
      <button className="menu-toggle" type="button" ref={toggle} aria-expanded={mobile} aria-controls="site-navigation"
        aria-label={mobile ? 'Close menu' : 'Open menu'} onClick={() => mobile ? close() : setMobile(true)}>
        {mobile ? <X size={23} aria-hidden="true" /> : <List size={23} aria-hidden="true" />}
      </button>
    </div>
  </header>
  </>;
}
