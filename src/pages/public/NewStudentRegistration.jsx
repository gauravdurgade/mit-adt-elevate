import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, SkipForward, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLockup from '../../components/common/BrandLockup';
import FreshersProfileForm from '../../components/registration/FreshersProfileForm';
import { ROLE_IDS } from '../../config/navigationConfig';
import { useEcosystem } from '../../context/EcosystemContext';
import { useRoleAuth } from '../../context/RoleAuthContext';

function NewStudentRegistration() {
  const navigate = useNavigate();
  const { selectRole } = useRoleAuth();
  const { registerNewStudent } = useEcosystem();

  const [step, setStep] = useState(1); // 1 = Basic Registration, 2 = Freshers Profile (Optional)
  const [basicInfo, setBasicInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
  });
  const [nameError, setNameError] = useState('');

  const [freshersProfile, setFreshersProfile] = useState({
    schoolId: '',
    department: '',
    course: '',
    documents: [],
  });

  // Holds { [docId]: { file, previewUrl } } locally during registration
  const [pendingFilesMap, setPendingFilesMap] = useState({});
  const pendingUrlsRef = useRef({});

  useEffect(() => {
    pendingUrlsRef.current = pendingFilesMap;
  }, [pendingFilesMap]);

  useEffect(() => {
    return () => {
      if (typeof URL !== 'undefined') {
        Object.values(pendingUrlsRef.current).forEach((entry) => {
          if (entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl);
        });
      }
    };
  }, []);

  const handleStep1Continue = (e) => {
    e.preventDefault();
    if (!basicInfo.fullName.trim()) {
      setNameError('Please enter your full name to register.');
      return;
    }
    setNameError('');
    setStep(2);
  };

  const handleAttachFile = (docMeta, file) => {
    const previewUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(file)
        : null;

    setPendingFilesMap((prev) => ({
      ...prev,
      [docMeta.id]: { file, previewUrl },
    }));

    setFreshersProfile((prev) => ({
      ...prev,
      documents: [...(prev.documents || []), docMeta],
    }));
  };

  const handleRemoveDocument = (docId) => {
    setPendingFilesMap((prev) => {
      const next = { ...prev };
      if (next[docId]?.previewUrl && typeof URL !== 'undefined') {
        URL.revokeObjectURL(next[docId].previewUrl);
      }
      delete next[docId];
      return next;
    });

    setFreshersProfile((prev) => ({
      ...prev,
      documents: (prev.documents || []).filter((d) => d.id !== docId),
    }));
  };

  const finalizeRegistration = (skipOptionalProfile = false) => {
    if (!basicInfo.fullName.trim()) {
      setStep(1);
      setNameError('Please enter your full name to register.');
      return;
    }

    const rawFileMap = {};
    if (!skipOptionalProfile) {
      for (const [docId, entry] of Object.entries(pendingFilesMap)) {
        if (entry?.file) rawFileMap[docId] = entry.file;
      }
    }

    registerNewStudent({
      basicInfo,
      freshersProfile: skipOptionalProfile
        ? { schoolId: '', department: '', course: '', documents: [] }
        : freshersProfile,
      pendingFiles: rawFileMap,
    });

    selectRole(ROLE_IDS.STUDENT);
    navigate('/student/dashboard');
  };

  const sessionUrlsForForm = Object.fromEntries(
    Object.entries(pendingFilesMap).map(([id, entry]) => [id, entry.previewUrl])
  );

  return (
    <div className="min-h-screen bg-mit-canvas flex flex-col">
      <header className="bg-white border-b border-mit-border sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-16 py-2.5 flex items-center justify-between gap-3">
          <BrandLockup variant="light" showSubtitle to="/" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-mit-purple-800 hover:text-mit-violet-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Portal Home
          </Link>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-7 flex-1 space-y-6">
        {/* Progress Header */}
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                <UserPlus className="w-3.5 h-3.5" />
                New Student Registration
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-mit-ink mt-1.5">
                {step === 1 ? 'Step 1: Basic Registration' : 'Step 2: Freshers Profile (Optional)'}
              </h1>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold">
              <span
                className={`rounded-full px-3 py-1 border ${
                  step === 1
                    ? 'bg-mit-violet-600 text-white border-mit-violet-600'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {step > 1 ? '✓ 1. Basic Info' : '1. Basic Info'}
              </span>
              <span className="text-mit-muted">→</span>
              <span
                className={`rounded-full px-3 py-1 border ${
                  step === 2
                    ? 'bg-mit-violet-600 text-white border-mit-violet-600'
                    : 'bg-white text-mit-muted border-mit-border'
                }`}
              >
                2. Freshers Profile
              </span>
            </div>
          </div>
        </section>

        {step === 1 ? (
          <form onSubmit={handleStep1Continue} className="mit-card p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-mit-ink">Student Name &amp; Contact Details</h2>
              <p className="text-xs text-mit-muted">
                Only your full name is required. No password, login system, or administrator approval is required to open your Student Dashboard.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <label className="block font-semibold text-mit-slate">
                Full Name <span className="text-rose-600">*</span>
                <input
                  type="text"
                  required
                  placeholder="Enter student full name"
                  value={basicInfo.fullName}
                  onChange={(e) => {
                    setBasicInfo((prev) => ({ ...prev, fullName: e.target.value }));
                    if (nameError) setNameError('');
                  }}
                  className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3.5 py-2.5 text-sm font-normal text-mit-ink focus:outline-none focus:ring-2 focus:ring-mit-violet-500/30 focus:border-mit-violet-600"
                />
                {nameError && <span className="block mt-1 text-rose-600">{nameError}</span>}
              </label>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block font-semibold text-mit-slate">
                  Email Address (Optional)
                  <input
                    type="email"
                    placeholder="student@example.edu"
                    value={basicInfo.email}
                    onChange={(e) =>
                      setBasicInfo((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3.5 py-2.5 text-sm font-normal text-mit-ink"
                  />
                </label>

                <label className="block font-semibold text-mit-slate">
                  Mobile Number (Optional)
                  <input
                    type="tel"
                    placeholder="+91 98XXXXXXXX"
                    value={basicInfo.phone}
                    onChange={(e) =>
                      setBasicInfo((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3.5 py-2.5 text-sm font-normal text-mit-ink"
                  />
                </label>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-mit-border">
              <Link
                to="/"
                className="text-xs font-semibold text-mit-slate hover:text-mit-ink"
              >
                ← Back to Homepage
              </Link>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
              >
                Continue to Freshers Profile
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            {/* Step 2 Quick Skip Bar */}
            <div className="mit-card p-4 flex flex-wrap items-center justify-between gap-3 bg-mit-violet-50/40 border-mit-violet-100">
              <div className="text-xs sm:text-sm text-mit-slate">
                Registering <strong className="text-mit-ink">{basicInfo.fullName}</strong>. Every Freshers Profile field and document upload below is optional.
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-mit-border bg-white hover:bg-slate-50 text-xs font-semibold text-mit-ink px-3 py-2 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Edit Basic Info
                </button>
                <button
                  type="button"
                  onClick={() => finalizeRegistration(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-mit-violet-600 bg-white hover:bg-mit-violet-50 text-mit-purple-800 text-xs font-semibold px-3.5 py-2 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Skip Optional Profile &amp; Open Dashboard
                </button>
              </div>
            </div>

            <FreshersProfileForm
              profile={freshersProfile}
              onChange={setFreshersProfile}
              pendingFiles={pendingFilesMap}
              sessionUrls={sessionUrlsForForm}
              onAttachFile={handleAttachFile}
              onRemoveDocument={handleRemoveDocument}
            />

            <div className="mit-card p-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-mit-border bg-white hover:bg-slate-50 text-mit-ink text-xs sm:text-sm font-semibold px-4 py-2.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <button
                type="button"
                onClick={() => finalizeRegistration(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Submit Profile &amp; Open Student Dashboard
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default NewStudentRegistration;
