'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Cloud,
  HardDrive,
  Home,
  LogIn,
  LogOut,
  MessageCircle,
  MoreHorizontal,
  RotateCcw,
  Settings,
  ShieldCheck,
  Timer,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Brand } from '@/components/Brand';
import { useProgress } from '@/components/ProgressProvider';

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof Home;
  matches: (pathname: string) => boolean;
}

const MAIN_ITEMS: NavItem[] = [
  {
    href: '/',
    label: 'Home',
    shortLabel: 'Home',
    icon: Home,
    matches: (pathname) => pathname === '/',
  },
  {
    href: '/practice',
    label: 'Practice',
    shortLabel: 'Practice',
    icon: BookOpenCheck,
    matches: (pathname) => pathname === '/practice' || pathname.startsWith('/practice/'),
  },
  {
    href: '/mock',
    label: 'Mock',
    shortLabel: 'Mock',
    icon: Timer,
    matches: (pathname) => pathname === '/mock' || pathname.startsWith('/mock/'),
  },
  {
    href: '/history',
    label: 'Progress',
    shortLabel: 'Progress',
    icon: BarChart3,
    matches: (pathname) => pathname === '/history' || pathname.startsWith('/attempts/'),
  },
];

const MORE_ITEMS: NavItem[] = [
  {
    href: '/study',
    label: 'Study',
    shortLabel: 'Study',
    icon: BookOpen,
    matches: (pathname) => pathname === '/study' || pathname.startsWith('/study/'),
  },
  {
    href: '/review',
    label: 'Review',
    shortLabel: 'Review',
    icon: RotateCcw,
    matches: (pathname) => pathname === '/review' || pathname.startsWith('/review/'),
  },
  {
    href: '/class',
    label: 'Class',
    shortLabel: 'Class',
    icon: Users,
    matches: (pathname) => pathname === '/class',
  },
  {
    href: '/messages',
    label: 'Messages',
    shortLabel: 'Messages',
    icon: MessageCircle,
    matches: (pathname) => pathname === '/messages' || pathname.startsWith('/messages/'),
  },
];

const ADMIN_NAV_ITEM: NavItem = {
  href: '/admin',
  label: 'Admin area',
  shortLabel: 'Admin',
  icon: ShieldCheck,
  matches: (pathname) => pathname === '/admin',
};

/** Main menu: Home, Practice, Mock, Progress. Everything else lives under More. */
const BOTTOM_MAIN_ITEMS = MAIN_ITEMS;
const MORE_MENU_ITEMS = MORE_ITEMS;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { user, email, displayName, avatarUrl, dataSource, isAdmin, isBanned, banReason, signOut } =
    useProgress();
  const [moreOpen, setMoreOpen] = useState(false);

  // Hide the bottom bar in the question flow so it never covers "Check answer".
  const inQuestionFlow =
    /^\/practice\/[^/]+$/.test(pathname) || pathname.startsWith('/review/session');

  // Hide the bottom bar inside an open chat on mobile.
  const inOpenChat =
    pathname.startsWith('/messages/') && pathname.split('/').length >= 3;

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  if (pathname === '/login' || pathname === '/reset-password') {
    return <>{children}</>;
  }

  const handleSignOut = async () => {
    await signOut();
    setMoreOpen(false);
    router.push('/');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Brand light />
        </div>

        <p className="nav-section-label">Main</p>
        <nav className="side-nav" aria-label="Main navigation">
          {(isAdmin ? [...MAIN_ITEMS, ...MORE_ITEMS, ADMIN_NAV_ITEM] : [
            ...MAIN_ITEMS,
            ...MORE_ITEMS,
          ]).map((item) => {
            const Icon = item.icon;
            const active = item.matches(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={19} strokeWidth={2} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="user-card">
            <div className="avatar" aria-hidden="true">
              {avatarUrl ? <Image src={avatarUrl} alt="" width={32} height={32} unoptimized /> : initials(displayName)}
            </div>
            <div className="user-meta">
              <span className="user-name">{displayName}</span>
              <span className="user-email">{email ?? 'Saved in this browser'}</span>
            </div>
          </div>
          <div className={`data-pill ${dataSource === 'cloud' ? 'cloud' : 'local'}`}>
            {dataSource === 'cloud' ? (
              <Cloud size={14} aria-hidden="true" />
            ) : (
              <HardDrive size={14} aria-hidden="true" />
            )}
            <span>{dataSource === 'cloud' ? 'Synced to your account' : 'Local mode'}</span>
          </div>
          {user ? (
            <>
              <Link href="/settings" className="sidebar-action">
                <Settings size={15} aria-hidden="true" />
                <span>Settings</span>
              </Link>
              <button type="button" className="sidebar-action" onClick={() => void handleSignOut()}>
                <LogOut size={15} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <Link href="/login" className="sidebar-action">
              <LogIn size={15} aria-hidden="true" />
              <span>Sign in or create account</span>
            </Link>
          )}
        </div>
      </aside>

      <div className="main-column">
        <header className="mobile-topbar">
          <Brand />
          <div className="mobile-topbar-actions">
            {isAdmin ? (
              <Link href="/admin" className="mobile-admin-link" aria-label="Admin area">
                <ShieldCheck size={18} aria-hidden="true" />
              </Link>
            ) : null}
            <Link href="/login" className="mobile-account" aria-label="Account and sign in">
              {user ? (
                <span className="avatar avatar-sm">{initials(displayName)}</span>
              ) : (
                <span className="mobile-signin mobile-signin-icon" aria-hidden="true">
                  <LogIn size={17} />
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="page-container">
          {user && isBanned && !isAdmin ? (
            <div className="card empty-state">
              <span className="empty-icon empty-icon-warn">
                <XCircle size={30} aria-hidden="true" />
              </span>
              <h1>Your account is banned</h1>
              <p>
                You cannot practise questions, use messages or class chat, or join class groups
                while your account is banned.
                {banReason ? ` Reason: ${banReason}.` : ''}
              </p>
              <p>Ask a class admin to unban your account, then sign in again.</p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void handleSignOut()}
                >
                  <LogOut size={17} aria-hidden="true" /> Sign out
                </button>
              </div>
            </div>
          ) : (
            children
          )}
        </main>

        <nav
          className={`bottom-nav ${inQuestionFlow || inOpenChat ? 'bottom-nav-hidden' : ''}`}
          aria-label="Mobile navigation"
        >
          {BOTTOM_MAIN_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.matches(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`bottom-nav-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={20} strokeWidth={2} aria-hidden="true" />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
          <button
            type="button"
            className={`bottom-nav-link bottom-nav-more ${moreOpen ? 'active' : ''}`}
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
          >
            <MoreHorizontal size={20} strokeWidth={2} aria-hidden="true" />
            <span>More</span>
          </button>
        </nav>

        {moreOpen ? (
          <div
            className="more-sheet-backdrop"
            role="presentation"
            onClick={() => setMoreOpen(false)}
          >
            <div
              className="more-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="More navigation"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="more-sheet-head">
                <strong>More</strong>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>
              <div className="more-sheet-list">
                {(isAdmin ? [...MORE_MENU_ITEMS, ADMIN_NAV_ITEM] : MORE_MENU_ITEMS).map((item) => {
                  const Icon = item.icon;
                  const active = item.matches(pathname);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`more-sheet-link ${active ? 'active' : ''}`}
                      onClick={() => setMoreOpen(false)}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                {user ? (
                  <button
                    type="button"
                    className="more-sheet-link"
                    onClick={() => void handleSignOut()}
                  >
                    <LogOut size={18} aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="more-sheet-link"
                    onClick={() => setMoreOpen(false)}
                  >
                    <LogIn size={18} aria-hidden="true" />
                    <span>Sign in or create account</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
