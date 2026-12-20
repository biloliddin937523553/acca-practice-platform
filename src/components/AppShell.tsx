'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  RotateCcw,
  Settings,
  ShieldCheck,
  Timer,
  Users,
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

const NAV_ITEMS: NavItem[] = [
  {
    href: '/',
    label: 'Dashboard',
    shortLabel: 'Home',
    icon: Home,
    matches: (pathname) => pathname === '/',
  },
  {
    href: '/study',
    label: 'Study',
    shortLabel: 'Study',
    icon: BookOpen,
    matches: (pathname) => pathname === '/study' || pathname.startsWith('/study/'),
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
    label: 'Mock exam',
    shortLabel: 'Mock',
    icon: Timer,
    matches: (pathname) => pathname === '/mock' || pathname.startsWith('/mock/'),
  },
  {
    href: '/review',
    label: 'Review list',
    shortLabel: 'Review',
    icon: RotateCcw,
    matches: (pathname) => pathname === '/review' || pathname.startsWith('/review/'),
  },
  {
    href: '/history',
    label: 'Score history',
    shortLabel: 'History',
    icon: BarChart3,
    matches: (pathname) => pathname === '/history' || pathname.startsWith('/attempts/'),
  },
  {
    href: '/class',
    label: 'Class group',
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

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { user, email, displayName, avatarUrl, dataSource, isAdmin, signOut } = useProgress();

  if (pathname === '/login' || pathname === '/reset-password') {
    return <>{children}</>;
  }

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Brand light />
        </div>

        <p className="nav-section-label">Study</p>
        <nav className="side-nav" aria-label="Main navigation">
          {(isAdmin ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS).map((item) => {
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
              {avatarUrl ? <img src={avatarUrl} alt="" /> : initials(displayName)}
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
                <span className="mobile-signin">
                  <LogIn size={16} aria-hidden="true" /> Sign in
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="page-container">{children}</main>

        <nav className="bottom-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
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
        </nav>
      </div>
    </div>
  );
}
