import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../hooks';
import { cn } from '../../utils/cn';
import {
  ChevronDownIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

export default function Header() {
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  const displayName = user?.name || user?.email?.split('@')[0] || 'User';
  const roleName = user?.role?.display_name || 'Workspace Member';

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-white border-b border-secondary-200 px-6 py-4 flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary-400">ProManage</p>
        <h2 className="text-lg font-semibold text-secondary-900">{roleName}</h2>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className="flex items-center space-x-3 p-2 text-secondary-600 hover:text-secondary-900 rounded-lg hover:bg-secondary-100 transition-colors"
        >
          <div className="w-10 h-10 bg-gradient-to-r from-primary-600 to-primary-700 rounded-full flex items-center justify-center text-white font-medium text-sm shadow-lg">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <span className="hidden sm:block text-sm font-medium">{displayName}</span>
          <ChevronDownIcon
            className={cn(
              'w-4 h-4 transition-transform',
              isProfileOpen ? 'rotate-180' : ''
            )}
          />
        </button>

        {isProfileOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-secondary-200 py-2 z-50">
            <div className="px-4 py-3 border-b border-secondary-100">
              <p className="text-sm font-semibold text-secondary-900">{displayName}</p>
              <p className="text-sm text-secondary-500">{user?.email}</p>
              <p className="text-xs text-secondary-400 mt-1">{user?.organization?.name}</p>
            </div>

            <div className="border-t border-secondary-100 py-2">
              <button
                onClick={() => {
                  void logout();
                  setIsProfileOpen(false);
                }}
                className="w-full flex items-center px-4 py-2 text-sm text-error-600 hover:bg-error-50 transition-colors"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4 mr-3" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
