import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Home() {
  const [settings, setSettings] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [settingsRes, pagesRes] = await Promise.all([
          api.get('/settings'),
          api.get('/pages'),
        ]);

        setSettings(settingsRes.data?.data || settingsRes.data || null);
        const pageList = pagesRes.data?.data || pagesRes.data || [];
        setPages(Array.isArray(pageList) ? pageList : []);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Could not load company information.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-center text-slate-500">
        Loading portal...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      {/* Hero Section */}
      <section className="rounded-2xl bg-slate-900 px-8 py-14 text-white shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wider text-blue-400">
          Welcome
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">
          {settings?.companyName || 'Company Portal'}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-300">
          {settings?.tagline ||
            settings?.description ||
            'Explore our company updates, open career opportunities, and get in touch with our team.'}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/careers"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            View Open Positions
          </Link>
          <Link
            to="/contact"
            className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
          >
            Contact Us
          </Link>
        </div>
      </section>

      {error && (
        <div className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* CMS Pages / Company Sections */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900">About & Updates</h2>

        {pages.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No published pages yet. Sign in to the dashboard to add CMS content.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pages.map((page) => (
              <article
                key={page._id || page.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {page.title}
                  </h3>
                  <p className="mt-2 line-clamp-4 text-sm text-slate-600">
                    {page.content || page.body || 'No content available.'}
                  </p>
                </div>

                {page.slug && (
                  <span className="mt-4 inline-block text-xs font-medium text-slate-400">
                    /{page.slug}
                  </span>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Contact Strip from Settings */}
      {(settings?.email || settings?.phone || settings?.address) && (
        <section className="mt-12 grid gap-4 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 sm:grid-cols-3">
          {settings?.email && (
            <div>
              <p className="font-semibold text-slate-900">Email</p>
              <p className="mt-1">{settings.email}</p>
            </div>
          )}
          {settings?.phone && (
            <div>
              <p className="font-semibold text-slate-900">Phone</p>
              <p className="mt-1">{settings.phone}</p>
            </div>
          )}
          {settings?.address && (
            <div>
              <p className="font-semibold text-slate-900">Address</p>
              <p className="mt-1">{settings.address}</p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}