import { useEffect, useState } from 'react';
import { useAuth } from '../hooks';
import { authService } from '../services';

const quickActions = [
  {
    key: 'users',
    title: 'Invite Users',
    description: 'Add admins, project managers, and team members inside your organization.',
    nextStep: 'Build the user management module to enable invitations and role assignment.',
  },
  {
    key: 'teams',
    title: 'Create Team',
    description: 'Group people into delivery teams and assign team leads.',
    nextStep: 'Build the team management module to create teams and memberships.',
  },
  {
    key: 'projects',
    title: 'Start Project',
    description: 'Create projects inside teams and assign members from team rosters.',
    nextStep: 'Build the project management module to open project workflows.',
  },
  {
    key: 'tasks',
    title: 'Plan Tasks',
    description: 'Create task work items, assign owners, and track delivery status.',
    nextStep: 'Build the task management module to enable execution tracking.',
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [selectedAction, setSelectedAction] = useState(quickActions[0]);
  const [statusData, setStatusData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState('');

  const displayName = user?.name || user?.email?.split('@')[0] || 'User';
  const roleName = user?.role?.display_name || 'User';
  const organizationName = user?.organization?.name || 'your organization';

  useEffect(() => {
    let active = true;

    async function loadStatus() {
      setStatusLoading(true);
      setStatusError('');

      try {
        const data = await authService.getStatus();
        if (active) {
          setStatusData(data);
        }
      } catch (error) {
        if (active) {
          setStatusError(error.response?.data?.detail || 'Unable to reach backend status endpoint.');
        }
      } finally {
        if (active) {
          setStatusLoading(false);
        }
      }
    }

    loadStatus();

    return () => {
      active = false;
    };
  }, []);

  const statusCards = [
    {
      label: 'API Status',
      value: statusLoading ? 'Checking...' : statusData?.status || 'Unavailable',
      hint: statusError || 'Live response from Django backend',
    },
    {
      label: 'Organization Users',
      value: statusData?.session?.organization_user_count ?? '--',
      hint: 'Count returned by backend for your current organization',
    },
    {
      label: 'Role Definitions',
      value: statusData?.session?.role_count ?? '--',
      hint: 'Seeded role records reported by backend',
    },
    {
      label: 'Server Time',
      value: statusData?.server_time ? new Date(statusData.server_time).toLocaleTimeString() : '--',
      hint: 'Timestamp returned directly by the API',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <section className="rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 px-8 py-10 text-white shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-100">Workspace Ready</p>
        <h1 className="mt-4 text-3xl font-bold">Welcome back, {displayName}</h1>
        <p className="mt-4 max-w-2xl text-base text-primary-50">
          {roleName} workspace for {organizationName}. The status cards below are fetched from the Django API,
          so this screen now shows a real frontend-to-backend connection instead of static placeholder text only.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {quickActions.map((action) => (
            <button
              key={action.key}
              type="button"
              onClick={() => setSelectedAction(action)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                selectedAction.key === action.key
                  ? 'bg-white text-primary-700'
                  : 'bg-primary-800/30 text-white hover:bg-primary-800/45'
              }`}
            >
              {action.title}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statusCards.map((card) => (
          <article key={card.label} className="rounded-2xl border border-secondary-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-secondary-500">{card.label}</p>
            <p className="mt-3 text-2xl font-bold text-secondary-900">{card.value}</p>
            <p className="mt-2 text-sm text-secondary-600">{card.hint}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-2xl border border-secondary-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-secondary-400">Live Session</p>
              <h2 className="mt-2 text-2xl font-bold text-secondary-900">Backend-backed account data</h2>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full border border-secondary-300 px-4 py-2 text-sm font-semibold text-secondary-700 hover:bg-secondary-50"
            >
              Refresh
            </button>
          </div>

          {statusError ? (
            <div className="mt-6 rounded-2xl border border-error-200 bg-error-50 p-5 text-sm text-error-700">
              {statusError}
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-secondary-50 p-5">
                <p className="text-sm font-semibold text-secondary-500">User</p>
                <p className="mt-2 text-lg font-bold text-secondary-900">{statusData?.session?.user?.name || displayName}</p>
                <p className="mt-1 text-sm text-secondary-600">{statusData?.session?.user?.email || user?.email}</p>
              </div>
              <div className="rounded-2xl bg-secondary-50 p-5">
                <p className="text-sm font-semibold text-secondary-500">Organization</p>
                <p className="mt-2 text-lg font-bold text-secondary-900">
                  {statusData?.session?.user?.organization?.name || organizationName}
                </p>
                <p className="mt-1 text-sm text-secondary-600">
                  {statusData?.session?.user?.role?.display_name || roleName}
                </p>
              </div>
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-secondary-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-secondary-400">Next Build Step</p>
          <h2 className="mt-2 text-2xl font-bold text-secondary-900">{selectedAction.title}</h2>
          <p className="mt-4 text-secondary-600">{selectedAction.description}</p>

          <div className="mt-6 rounded-2xl border border-primary-100 bg-primary-50 p-5">
            <p className="text-sm font-semibold text-primary-700">Implementation note</p>
            <p className="mt-2 text-sm leading-6 text-primary-900">{selectedAction.nextStep}</p>
          </div>
        </article>
      </section>
    </div>
  );
}
