import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROLE_TABS = {
  admin: ['settings', 'pages', 'jobs', 'applications', 'inquiries'],
  editor: ['pages'],
  hr: ['jobs', 'applications'],
};

const TAB_LABELS = {
  settings: 'Company Settings',
  pages: 'CMS Pages',
  jobs: 'Jobs',
  applications: 'Applications',
  inquiries: 'Inquiries',
};

const SETTING_LABELS = {
  companyName: 'Company Name',
  tagline: 'Tagline',
  email: 'Email',
  phone: 'Phone',
  address: 'Address',
};

const STATUS_BADGES = {
  pending: 'bg-slate-100 text-slate-700',
  reviewing: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  hired: 'bg-purple-100 text-purple-700',
};

const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

export default function Dashboard() {
  const { user } = useAuth();
  const allowedTabs = ROLE_TABS[user?.role] || ['pages'];
  const [activeTab, setActiveTab] = useState(allowedTabs[0]);

  const apiBase =
    api.defaults.baseURL || import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  // Shared state
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Data state
  const [settings, setSettings] = useState({
    companyName: '',
    tagline: '',
    email: '',
    phone: '',
    address: '',
  });
  const [pages, setPages] = useState([]);
  const [pageFilter, setPageFilter] = useState('all'); // 'all' | 'published' | 'drafts'
  const [editingPageId, setEditingPageId] = useState(null);
  const [newPage, setNewPage] = useState({ title: '', slug: '', content: '', isPublished: true });
  const [jobs, setJobs] = useState([]);
  const [newJob, setNewJob] = useState({
    title: '',
    department: '',
    location: '',
    type: 'Full-time',
    description: '',
    isOpen: true,
  });
  const [applications, setApplications] = useState([]);
  const [notifyEmailById, setNotifyEmailById] = useState({});
  const [inquiries, setInquiries] = useState([]);
  const [inquirySearch, setInquirySearch] = useState('');

  const notify = (msg) => {
    setError('');
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const notifyError = (err) => {
    setMessage('');
    setError(err.response?.data?.message || 'Action failed. Please try again.');
  };

  const loadTabData = async (tab) => {
    setError('');
    try {
      if (tab === 'settings') {
        const { data } = await api.get('/settings');
        const s = data?.data || data || {};
        setSettings({
          companyName: s.companyName || '',
          tagline: s.tagline || '',
          email: s.email || '',
          phone: s.phone || '',
          address: s.address || '',
        });
      } else if (tab === 'pages') {
        const { data } = await api.get('/pages?all=true');
        setPages(data?.data || data || []);
      } else if (tab === 'jobs') {
        const { data } = await api.get('/jobs?all=true');
        setJobs(data?.data || data || []);
      } else if (tab === 'applications') {
        const { data } = await api.get('/applications');
        setApplications(data?.data || data || []);
      } else if (tab === 'inquiries') {
        const { data } = await api.get('/inquiries');
        setInquiries(data?.data || data || []);
      }
    } catch (err) {
      notifyError(err);
    }
  };

  useEffect(() => {
    if (!allowedTabs.includes(activeTab)) {
      setActiveTab(allowedTabs[0]);
      return;
    }
    loadTabData(activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Handlers
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/settings', settings);
      notify('Company settings updated.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSavePage = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: newPage.title,
        slug: newPage.slug,
        body: newPage.content,
        isPublished: newPage.isPublished,
      };

      if (editingPageId) {
        await api.put(`/pages/${editingPageId}`, payload);
        notify('CMS page updated.');
      } else {
        await api.post('/pages', payload);
        notify(newPage.isPublished ? 'CMS page published.' : 'CMS page saved as draft.');
      }

      setEditingPageId(null);
      setNewPage({ title: '', slug: '', content: '', isPublished: true });
      await loadTabData('pages');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleEditPage = (page) => {
    setEditingPageId(page._id);
    setNewPage({
      title: page.title || '',
      slug: page.slug || '',
      content: page.body || page.content || '',
      isPublished: Boolean(page.isPublished),
    });
  };

  const handleCancelEditPage = () => {
    setEditingPageId(null);
    setNewPage({ title: '', slug: '', content: '', isPublished: true });
  };

  const handleTogglePublish = async (page) => {
    const nextPublished = !page.isPublished;
    try {
      await api.put(`/pages/${page._id}`, { isPublished: nextPublished });
      notify(nextPublished ? 'Page published.' : 'Page moved to draft.');
      await loadTabData('pages');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeletePage = async (id) => {
    if (!window.confirm('Delete this page?')) return;
    try {
      await api.delete(`/pages/${id}`);
      if (editingPageId === id) {
        handleCancelEditPage();
      }
      notify('Page deleted.');
      await loadTabData('pages');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', newJob);
      setNewJob({
        title: '',
        department: '',
        location: '',
        type: 'Full-time',
        description: '',
        isOpen: true,
      });
      notify('Job posting created.');
      await loadTabData('jobs');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      notify('Job deleted.');
      await loadTabData('jobs');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleApplicationStatusChange = async (id, nextStatus) => {
    const shouldNotify = notifyEmailById[id] ?? true;

    if (
      (nextStatus === 'hired' || nextStatus === 'rejected') &&
      !window.confirm(
        shouldNotify
          ? `Mark this application as "${nextStatus}" and send an email to the applicant?`
          : `Mark this application as "${nextStatus}" without sending an email?`
      )
    ) {
      return;
    }

    try {
      const { data } = await api.patch(`/applications/${id}`, {
        status: nextStatus,
        notifyApplicant: shouldNotify,
      });
      const updated = data?.data || data;

      setApplications((prev) =>
        prev.map((app) => (app._id === id ? { ...app, ...updated } : app))
      );

      if (updated.emailSent) {
        notify('Application status updated and email sent.');
      } else if (updated.emailError) {
        notify(`Status updated, but email failed: ${updated.emailError}`);
      } else {
        notify('Application status updated.');
      }
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteApplication = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      setApplications((prev) => prev.filter((app) => app._id !== id));
      notify('Application deleted.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteInquiry = async (id) => {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await api.delete(`/inquiries/${id}`);
      setInquiries((prev) => prev.filter((inq) => inq._id !== id));
      notify('Inquiry deleted.');
    } catch (err) {
      notifyError(err);
    }
  };

  const visiblePages = pages.filter((page) => {
    if (pageFilter === 'published') return Boolean(page.isPublished);
    if (pageFilter === 'drafts') return !page.isPublished;
    return true;
  });

  const visibleInquiries = inquiries.filter((inq) => {
    const q = inquirySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      inq.name?.toLowerCase().includes(q) ||
      inq.email?.toLowerCase().includes(q) ||
      inq.subject?.toLowerCase().includes(q)
    );
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      {/* Header */}
      <header className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Signed in as <span className="font-medium text-slate-900">{user?.name || user?.email}</span>{' '}
          <span className="ml-2 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-blue-700">
            {user?.role}
          </span>
        </p>
      </header>

      {/* Tabs */}
      <nav className="mb-6 flex flex-wrap gap-2">
        {allowedTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === tab
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {TAB_LABELS[tab]}
          </button>
        ))}
      </nav>

      {/* Alerts */}
      {message && (
        <p className="mb-4 rounded-lg bg-green-50 px-4 py-2.5 text-sm text-green-700">{message}</p>
      )}
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>
      )}

      {/* TAB: SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-slate-900">Company Settings</h2>
          {['companyName', 'tagline', 'email', 'phone', 'address'].map((field) => (
            <div key={field}>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {SETTING_LABELS[field]}
              </label>
              <input
                type="text"
                value={settings[field]}
                onChange={(e) => setSettings((prev) => ({ ...prev, [field]: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          ))}
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Save Settings
          </button>
        </form>
      )}

      {/* TAB: CMS PAGES */}
      {activeTab === 'pages' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={handleSavePage}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingPageId ? 'Edit CMS Page' : 'Create CMS Page'}
              </h2>
              {editingPageId && (
                <button
                  type="button"
                  onClick={handleCancelEditPage}
                  className="cursor-pointer text-xs font-medium text-slate-600 hover:underline"
                >
                  Cancel
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="Title"
              required
              value={newPage.title}
              onChange={(e) => {
                const title = e.target.value;
                setNewPage((p) => ({
                  ...p,
                  title,
                  slug: editingPageId ? p.slug : slugify(title),
                }));
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Slug (e.g. about-us)"
              required
              value={newPage.slug}
              onChange={(e) => setNewPage((p) => ({ ...p, slug: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={4}
              placeholder="Page content"
              required
              value={newPage.content}
              onChange={(e) => setNewPage((p) => ({ ...p, content: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={newPage.isPublished}
                onChange={(e) => setNewPage((p) => ({ ...p, isPublished: e.target.checked }))}
              />
              Published
            </label>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
              >
                {editingPageId ? 'Save Changes' : 'Add Page'}
              </button>
              {editingPageId && (
                <button
                  type="button"
                  onClick={handleCancelEditPage}
                  className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Existing Pages</h2>
              <div className="flex gap-1.5 text-xs">
                {[
                  { key: 'all', label: `All (${pages.length})` },
                  {
                    key: 'published',
                    label: `Published (${pages.filter((p) => p.isPublished).length})`,
                  },
                  {
                    key: 'drafts',
                    label: `Drafts (${pages.filter((p) => !p.isPublished).length})`,
                  },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPageFilter(opt.key)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition ${
                      pageFilter === opt.key
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {visiblePages.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
                No pages match this filter.
              </p>
            ) : (
              visiblePages.map((page) => (
                <div
                  key={page._id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{page.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          page.isPublished
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {page.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">/{page.slug}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                      {page.body || page.content}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      onClick={() => handleEditPage(page)}
                      className="cursor-pointer text-xs font-medium text-slate-700 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleTogglePublish(page)}
                      className="cursor-pointer text-xs font-medium text-blue-600 hover:underline"
                    >
                      {page.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      onClick={() => handleDeletePage(page._id)}
                      className="cursor-pointer text-xs font-medium text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: JOBS */}
      {activeTab === 'jobs' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={handleCreateJob}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">Post a Job</h2>
            <input
              type="text"
              placeholder="Job Title"
              required
              value={newJob.title}
              onChange={(e) => setNewJob((j) => ({ ...j, title: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Department"
                value={newJob.department}
                onChange={(e) => setNewJob((j) => ({ ...j, department: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Location"
                value={newJob.location}
                onChange={(e) => setNewJob((j) => ({ ...j, location: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={4}
              placeholder="Job description"
              required
              value={newJob.description}
              onChange={(e) => setNewJob((j) => ({ ...j, description: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Create Job
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">Open Positions</h2>
            {jobs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
                No jobs posted yet.
              </p>
            ) : (
              jobs.map((job) => (
                <div
                  key={job._id}
                  className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">{job.title}</h3>
                    <p className="text-xs text-slate-500">
                      {job.department || 'General'} · {job.location || 'Remote'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteJob(job._id)}
                    className="cursor-pointer text-xs font-medium text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Job Applications</h2>
          {applications.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
              No applications received yet.
            </p>
          ) : (
            applications.map((app) => {
              const status = app.status || 'pending';
              const shouldNotify = notifyEmailById[app._id] ?? true;

              return (
                <div
                  key={app._id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-slate-900">
                          {app.fullName || app.name || app.applicantName || 'Unnamed Applicant'}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                            STATUS_BADGES[status] || STATUS_BADGES.pending
                          }`}
                        >
                          {status}
                        </span>
                        {app.emailSent && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                            Email sent
                          </span>
                        )}
                        {app.emailError && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                            Email failed
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {app.email}
                        {app.phone ? ` · ${app.phone}` : ''}
                      </p>
                      {app.job?.title && (
                        <p className="mt-1 text-xs font-medium text-blue-600">
                          Role: {app.job.title}
                        </p>
                      )}
                      {app.emailError && (
                        <p className="mt-1 text-xs text-amber-700">{app.emailError}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600">
                        <input
                          type="checkbox"
                          checked={shouldNotify}
                          onChange={(e) =>
                            setNotifyEmailById((prev) => ({
                              ...prev,
                              [app._id]: e.target.checked,
                            }))
                          }
                          className="rounded border-slate-300"
                        />
                        Notify email
                      </label>

                      <select
                        value={status}
                        onChange={(e) => handleApplicationStatusChange(app._id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="rejected">Rejected</option>
                        <option value="hired">Hired</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeleteApplication(app._id)}
                        className="cursor-pointer rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {app.coverLetter && (
                    <p className="mt-3 text-sm text-slate-700">{app.coverLetter}</p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    {app.resumeFile?.originalName && (
                      <a
                        href={`${apiBase}/applications/${app._id}/resume`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 font-medium text-blue-700 hover:bg-blue-100"
                      >
                        Download Resume: {app.resumeFile.originalName}
                      </a>
                    )}
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200"
                      >
                        Open Resume Link
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Contact Inquiries ({visibleInquiries.length})
            </h2>
            <input
              type="text"
              placeholder="Search name, email, or subject..."
              value={inquirySearch}
              onChange={(e) => setInquirySearch(e.target.value)}
              className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-600"
            />
          </div>

          {visibleInquiries.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
              {inquiries.length === 0
                ? 'No inquiries received yet.'
                : 'No inquiries match your search.'}
            </p>
          ) : (
            visibleInquiries.map((inq) => (
              <div
                key={inq._id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{inq.subject}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{inq.name}</span> · {inq.email}
                      {inq.createdAt ? ` · ${new Date(inq.createdAt).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${inq.email}?subject=${encodeURIComponent(
                        `Re: ${inq.subject || 'Your Inquiry'}`
                      )}`}
                      className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    >
                      Reply
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteInquiry(inq._id)}
                      className="cursor-pointer rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  );
}