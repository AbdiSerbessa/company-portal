import { useEffect, useState } from 'react';
import api from '../api/axios';

const initialForm = {
  applicantName: '',
  applicantEmail: '',
  phone: '',
  resumeUrl: '',
  coverLetter: '',
};

const ALLOWED_RESUME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export default function Careers() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [resumeMode, setResumeMode] = useState('file'); // 'file' | 'link'
  const [resumeFile, setResumeFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data } = await api.get('/jobs');
        const list = data?.data || data || [];
        setJobs(Array.isArray(list) ? list : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load open jobs.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const resetResumeInputs = (mode = 'file') => {
    setResumeMode(mode);
    setResumeFile(null);
    setFileInputKey((k) => k + 1);
    setForm((prev) => ({ ...prev, resumeUrl: '' }));
  };

  const openApplication = (job) => {
    setSelectedJob(job);
    setForm(initialForm);
    resetResumeInputs('file');
    setSuccessMsg('');
    setSubmitError('');
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleModeSwitch = (mode) => {
    setSubmitError('');
    resetResumeInputs(mode);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setSubmitError('');

    if (!file) {
      setResumeFile(null);
      return;
    }

    if (!ALLOWED_RESUME_TYPES.includes(file.type)) {
      setResumeFile(null);
      setFileInputKey((k) => k + 1);
      setSubmitError('Only PDF, DOC, and DOCX files are allowed.');
      return;
    }

    if (file.size > MAX_RESUME_BYTES) {
      setResumeFile(null);
      setFileInputKey((k) => k + 1);
      setSubmitError('Resume file must be 5 MB or smaller.');
      return;
    }

    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;

    const trimmedUrl = form.resumeUrl.trim();
    if (resumeMode === 'file' && !resumeFile) {
      setSubmitError('Please upload a resume file or switch to Resume Link.');
      return;
    }
    if (resumeMode === 'link' && !trimmedUrl) {
      setSubmitError('Please enter a resume link or switch to Upload File.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setSuccessMsg('');

    try {
      if (resumeMode === 'file' && resumeFile) {
        const payload = new FormData();
        payload.append('jobId', selectedJob._id);
        payload.append('applicantName', form.applicantName.trim());
        payload.append('applicantEmail', form.applicantEmail.trim());
        if (form.phone.trim()) payload.append('phone', form.phone.trim());
        if (form.coverLetter.trim()) {
          payload.append('coverLetter', form.coverLetter.trim());
        }
        payload.append('resume', resumeFile);

        await api.post('/applications', payload, {
          headers: { 'Content-Type': undefined },
        });
      } else {
        await api.post('/applications', {
          jobId: selectedJob._id,
          applicantName: form.applicantName.trim(),
          applicantEmail: form.applicantEmail.trim(),
          phone: form.phone.trim(),
          resumeUrl: trimmedUrl,
          coverLetter: form.coverLetter.trim(),
        });
      }

      setSuccessMsg(`Application submitted for ${selectedJob.title}!`);
      setForm(initialForm);
      resetResumeInputs(resumeMode);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message || 'Could not submit application.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Careers</h1>
        <p className="mt-2 text-slate-600">
          Explore our open roles and apply directly to join our team.
        </p>
      </header>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading open positions...</p>
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No open positions right now. Please check back later.
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Job Listings */}
          <div className="space-y-4 lg:col-span-2">
            {jobs.map((job) => {
              const isSelected = selectedJob?._id === job._id;
              return (
                <article
                  key={job._id}
                  className={`rounded-xl border bg-white p-6 shadow-sm transition ${
                    isSelected
                      ? 'border-blue-600 ring-2 ring-blue-600/15'
                      : 'border-slate-200 hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900">
                        {job.title}
                      </h2>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                        {job.department && (
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                            {job.department}
                          </span>
                        )}
                        {job.location && (
                          <span className="rounded bg-slate-100 px-2 py-0.5">
                            {job.location}
                          </span>
                        )}
                        {job.type && (
                          <span className="rounded bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
                            {job.type}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => openApplication(job)}
                      className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
                    >
                      Apply Now
                    </button>
                  </div>

                  {job.description && (
                    <p className="mt-4 text-sm text-slate-600">
                      {job.description}
                    </p>
                  )}
                </article>
              );
            })}
          </div>

          {/* Application Form */}
          <aside className="lg:col-span-1">
            <div className="sticky top-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              {!selectedJob ? (
                <p className="text-sm text-slate-500">
                  Select a job from the list and click{' '}
                  <strong className="text-slate-800">Apply Now</strong> to open
                  the application form.
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                      Applying for
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">
                      {selectedJob.title}
                    </h3>
                  </div>

                  {successMsg && (
                    <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
                      {successMsg}
                    </p>
                  )}
                  {submitError && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                      {submitError}
                    </p>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="applicantName"
                      value={form.applicantName}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="applicantEmail"
                      value={form.applicantEmail}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Phone
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-700">
                        Resume / CV *
                      </span>
                      <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => handleModeSwitch('file')}
                          className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition ${
                            resumeMode === 'file'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Upload File
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModeSwitch('link')}
                          className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition ${
                            resumeMode === 'link'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Link
                        </button>
                      </div>
                    </div>

                    {resumeMode === 'file' ? (
                      <>
                        <input
                          key={fileInputKey}
                          type="file"
                          name="resume"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileChange}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                        />
                        <p className="mt-1 text-[11px] text-slate-500">
                          PDF, DOC, or DOCX up to 5 MB.
                        </p>
                      </>
                    ) : (
                      <input
                        type="url"
                        name="resumeUrl"
                        value={form.resumeUrl}
                        onChange={handleChange}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                      />
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Cover Letter
                    </label>
                    <textarea
                      name="coverLetter"
                      rows={4}
                      value={form.coverLetter}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full cursor-pointer rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}