const navItems = [
  { label: 'Dashboard', hint: 'Workspace overview' },
  { label: 'Users', hint: 'Invite and manage people' },
  { label: 'Teams', hint: 'Organize delivery groups' },
  { label: 'Projects', hint: 'Track initiatives' },
  { label: 'Tasks', hint: 'Manage execution' },
  { label: 'Reports', hint: 'Review performance' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-secondary-200 flex flex-col">
      <div className="px-6 py-5 border-b border-secondary-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <h1 className="text-xl font-bold text-secondary-900">ProManage</h1>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6">
        <div className="space-y-2">
          {navItems.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                index === 0
                  ? 'border-primary-200 bg-primary-50 text-primary-900'
                  : 'border-secondary-200 bg-white text-secondary-700 hover:bg-secondary-50'
              }`}
            >
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="mt-1 text-xs text-secondary-500">{item.hint}</p>
            </button>
          ))}
        </div>
      </nav>
    </aside>
  );
}
