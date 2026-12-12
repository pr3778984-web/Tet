import type { AppTab } from '../types/tet';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onQuickStartTest: () => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'syllabus', label: 'અભ્યાસક્રમ' },
  { id: 'bank', label: 'MCQ બેંક' },
  { id: 'weekly', label: 'અઠવાડિક ટેસ્ટ' },
  { id: 'pdf', label: 'PDF ડાઉનલોડ' },
];

export function TopNav({ activeTab, onSelectTab, onQuickStartTest }: TopNavProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 md:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('syllabus')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-left text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          TET-1 ગુજરાત
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="મુખ્ય નેવિગેશન"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'border-blue-700 text-blue-800 font-semibold'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onQuickStartTest}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            ટેસ્ટ શરૂ કરો
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation (kept minimal within 15% mobile viewport cap) */}
      <nav
        aria-label="મોબાઇલ નેવિગેશન"
        className="flex md:hidden items-center justify-around border-t border-slate-100 bg-white px-2 py-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 px-2 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-blue-700 text-blue-800 font-semibold'
                  : 'border-transparent text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
