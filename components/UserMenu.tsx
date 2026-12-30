import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Download,
  LogIn,
  LogOut,
  MessageSquare,
  Newspaper,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isAdminIdentity } from '../utils/adminAuth';
import FeedbackModal from './FeedbackModal';
import { runGuardedNavigation, useDirtyNavigation } from '../contexts/DirtyNavigationContext';

const UserMenu: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { isAuthenticated, user, logout } = useAuth();
  const { t } = useLanguage();
  const { confirmNavigation } = useDirtyNavigation();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMenuOpen]);

  const menuItemClassName =
    'group mx-1.5 flex min-h-12 w-[calc(100%-0.75rem)] items-center rounded-[16px] px-3 py-2 text-left outline-none transition-[background-color,color,transform] duration-150 hover:bg-[#F3EFE4] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#C49552]';
  const menuIconClassName =
    'mr-3 flex h-9 w-9 items-center justify-center rounded-[12px] bg-forest-50 text-forest-800 shadow-[inset_0_0_0_1px_rgba(18,61,47,0.08)] transition-[background-color,color,transform] duration-150 group-hover:-rotate-2 group-hover:bg-[#123D2F] group-hover:text-[#FAF8F3]';
  const menuIconSvgClassName = 'h-[18px] w-[18px] text-current';
  const menuTextClassName =
    'text-[13px] font-semibold text-[#334B40] transition-colors duration-150 group-hover:text-[#09251C]';

  return (
    <div className="relative" ref={menuRef}>
      {/* Menu Toggle Button */}
      <button
        ref={menuButtonRef}
        type="button"
        id="user-menu-button"
        onClick={() => setIsMenuOpen((current) => !current)}
        className="relative flex h-11 w-11 items-center justify-center rounded-[16px] bg-[#F3EFE4] text-[#123D2F] shadow-[0_0_0_1px_rgba(18,61,47,0.08)] outline-none transition-[background-color,box-shadow,transform] duration-150 hover:bg-[#EAE3D2] hover:shadow-[0_0_0_1px_rgba(18,61,47,0.12),0_5px_12px_rgba(9,37,28,0.07)] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#C49552]"
        aria-label="User menu"
        aria-haspopup="true"
        aria-expanded={isMenuOpen}
        aria-controls="user-account-menu"
      >
        <span className="font-display text-xs font-extrabold uppercase tracking-[-0.02em]">
          {user?.name?.charAt(0) || user?.email?.charAt(0) || 'T'}
        </span>
        <span className="absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C49552] shadow-[0_0_0_2px_#F3EFE4]" aria-hidden="true" />
      </button>

      {/* Dropdown Menu */}
      {isMenuOpen && (
        <div
          id="user-account-menu"
          className="absolute right-0 z-[96] mt-2 w-72 overflow-hidden rounded-[24px] bg-[#FAF8F3]/95 p-1.5 shadow-[0_0_0_1px_rgba(18,61,47,0.10),0_3px_8px_rgba(9,37,28,0.06),0_22px_52px_rgba(9,37,28,0.16)] backdrop-blur-2xl animate-fadeIn"
        >
          {/* User Info Header */}
          {isAuthenticated && user && (
            <div className="mb-1 rounded-[17px] bg-[#F3EFE4] px-4 py-3">
              <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#715B38]">Signed in</div>
              <div className="mt-1 truncate text-[13px] font-semibold text-[#09251C]">{user.email}</div>
            </div>
          )}

          {/* Menu Items */}
          <div className="py-2">
            {isAdminIdentity(user) && (
              <NavLink
                to="/admin/news"
                onClick={() => setIsMenuOpen(false)}
                className={menuItemClassName}
              >
                <div className={menuIconClassName}>
                  <Newspaper className={menuIconSvgClassName} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className={menuTextClassName}>News publishing</span>
              </NavLink>
            )}

            {/* Your Library */}
            {isAuthenticated && (
              <NavLink
                to="/dashboard/library"
                onClick={() => setIsMenuOpen(false)}
                className={menuItemClassName}
              >
                <div className={menuIconClassName}>
                  <Bookmark className={menuIconSvgClassName} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className={menuTextClassName}>{t('profile')}</span>
              </NavLink>
            )}

            {/* Reading Challenge */}
            {isAuthenticated && (
              <NavLink
                to="/dashboard/challenge"
                onClick={() => setIsMenuOpen(false)}
                className={menuItemClassName}
              >
                <div className={menuIconClassName}>
                  <BookOpen className={menuIconSvgClassName} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className={menuTextClassName}>Reading Challenge</span>
              </NavLink>
            )}

            {/* Downloads */}
            {isAuthenticated && (
              <NavLink
                to="/dashboard/downloads"
                onClick={() => setIsMenuOpen(false)}
                className={menuItemClassName}
              >
                <div className={menuIconClassName}>
                  <Download className={menuIconSvgClassName} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className={menuTextClassName}>Downloads</span>
              </NavLink>
            )}

            {/* Feedback */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setIsFeedbackModalOpen(true);
                  setIsMenuOpen(false);
                }}
                className={menuItemClassName}
              >
                <div className={menuIconClassName}>
                  <MessageSquare className={menuIconSvgClassName} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className={menuTextClassName}>Send Feedback</span>
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className={menuItemClassName}
              >
                <div className={menuIconClassName}>
                  <MessageSquare className={menuIconSvgClassName} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className={menuTextClassName}>Sign in to send feedback</span>
              </NavLink>
            )}

            {/* Divider */}
            <div className="mx-3 my-2 border-t border-[#123D2F]/10" />

            {/* Sign Out / Auth */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  runGuardedNavigation(confirmNavigation, () => {
                    logout();
                    setIsMenuOpen(false);
                  });
                }}
                className="group mx-1.5 flex min-h-12 w-[calc(100%-0.75rem)] items-center rounded-[16px] px-3 py-2 text-left outline-none transition-[background-color,transform] duration-150 hover:bg-[#FBEDEA] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#C95F4E]"
              >
                <div className="mr-3 flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#FBEDEA] transition-colors duration-150 group-hover:bg-[#F6DCD6]">
                  <LogOut className="h-[18px] w-[18px] text-[#B44D3E]" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className="text-[13px] font-semibold text-[#A94336]">{t('logout')}</span>
              </button>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className={menuItemClassName}
                >
                  <div className={menuIconClassName}>
                    <LogIn className={menuIconSvgClassName} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <span className={menuTextClassName}>{t('login')}</span>
                </NavLink>
                <NavLink
                  to="/signup"
                  onClick={() => setIsMenuOpen(false)}
                  className={menuItemClassName}
                >
                  <div className="mr-3 flex h-9 w-9 items-center justify-center rounded-[12px] bg-forest-50 text-forest-800 shadow-[inset_0_0_0_1px_rgba(196,149,82,0.35)] transition-[background-color,color,transform] duration-150 group-hover:-rotate-2 group-hover:bg-[#123D2F] group-hover:text-[#FAF8F3]">
                    <UserPlus className="h-[18px] w-[18px] text-[#C49552] transition-colors duration-150 group-hover:text-[#E3BE7D]" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <span className={menuTextClassName}>{t('signup')}</span>
                </NavLink>
              </>
            )}
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
      />
    </div>
  );
};

export default UserMenu;
