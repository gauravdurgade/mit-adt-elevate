import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Save, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import FreshersProfileForm from '../../components/registration/FreshersProfileForm';
import StudentContextBar from '../../components/student/StudentContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

function EditFreshersProfile() {
  const {
    activeStudent,
    sessionDocumentUrls,
    updateRegisteredStudentProfile,
  } = useEcosystem();

  const [basicInfo, setBasicInfo] = useState({ fullName: '', email: '', phone: '' });
  const [freshersProfile, setFreshersProfile] = useState({ documents: [] });
  const [newFilesMap, setNewFilesMap] = useState({});
  const [removedDocIds, setRemovedDocIds] = useState([]);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!activeStudent) return;
    setBasicInfo({
      fullName: activeStudent.studentInfo?.name || '',
      email: activeStudent.registrationData?.email || '',
      phone: activeStudent.registrationData?.phone || '',
    });
    setFreshersProfile(
      activeStudent.freshersProfile || {
        schoolId: activeStudent.studentInfo?.schoolId || '',
        department: activeStudent.studentInfo?.department || '',
        course: '',
        documents: [],
      }
    );
    setNewFilesMap({});
    setRemovedDocIds([]);
    setSavedNotice(false);
  }, [activeStudent?.id]);

  if (!activeStudent) return null;

  if (!activeStudent.isNewRegistration) {
    return (
      <div className="space-y-5">
        <StudentContextBar
          title="Edit Freshers Profile"
          subtitle="Profile editing applies to newly registered students in this browser session."
        />
        <div className="mit-card p-6 space-y-3">
          <h2 className="text-base font-bold text-mit-ink">
            Longitudinal Case-Study Record Is Read-Only
          </h2>
          <p className="text-sm text-mit-slate">
            <strong>{activeStudent.studentInfo.name}</strong> is one of the pre-configured longitudinal case studies and cannot be overwritten. Select a newly registered student from the dropdown above, or register a new fresher profile.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs sm:text-sm font-semibold px-4 py-2"
            >
              <UserPlus className="w-4 h-4" />
              Register as New Student
            </Link>
            <Link
              to="/student/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-mit-border bg-white hover:bg-slate-50 text-mit-ink text-xs sm:text-sm font-semibold px-4 py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleAttachFile = (docMeta, file) => {
    const previewUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(file)
        : null;

    setNewFilesMap((prev) => ({
      ...prev,
      [docMeta.id]: { file, previewUrl },
    }));
    setFreshersProfile((prev) => ({
      ...prev,
      documents: [...(prev.documents || []), docMeta],
    }));
    setSavedNotice(false);
  };

  const handleRemoveDocument = (docId) => {
    setNewFilesMap((prev) => {
      const next = { ...prev };
      if (next[docId]?.previewUrl && typeof URL !== 'undefined') {
        URL.revokeObjectURL(next[docId].previewUrl);
      }
      delete next[docId];
      return next;
    });
    setRemovedDocIds((prev) => [...prev, docId]);
    setFreshersProfile((prev) => ({
      ...prev,
      documents: (prev.documents || []).filter((d) => d.id !== docId),
    }));
    setSavedNotice(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!basicInfo.fullName.trim()) return;

    const rawNewFiles = {};
    for (const [docId, entry] of Object.entries(newFilesMap)) {
      if (entry?.file) rawNewFiles[docId] = entry.file;
    }

    updateRegisteredStudentProfile(activeStudent.id, {
      basicInfo,
      freshersProfile,
      newFiles: rawNewFiles,
      removedDocIds,
    });
    setNewFilesMap({});
    setRemovedDocIds([]);
    setSavedNotice(true);
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <StudentContextBar
        title="Edit Freshers Profile"
        subtitle={`Updating registration profile for ${activeStudent.studentInfo.name} (${activeStudent.studentInfo.enrollmentNo}).`}
      />

      {/* Basic Contact Section */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink">Basic Registration Details</h2>
          <p className="text-xs text-mit-muted">
            Full name is required; contact fields remain optional.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <label className="block font-semibold text-mit-slate">
            Full Name <span className="text-rose-600">*</span>
            <input
              type="text"
              required
              value={basicInfo.fullName}
              onChange={(e) => {
                setBasicInfo((prev) => ({ ...prev, fullName: e.target.value }));
                setSavedNotice(false);
              }}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            Email Address (Optional)
            <input
              type="email"
              value={basicInfo.email}
              onChange={(e) => {
                setBasicInfo((prev) => ({ ...prev, email: e.target.value }));
                setSavedNotice(false);
              }}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            Mobile Number (Optional)
            <input
              type="tel"
              value={basicInfo.phone}
              onChange={(e) => {
                setBasicInfo((prev) => ({ ...prev, phone: e.target.value }));
                setSavedNotice(false);
              }}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>
        </div>
      </section>

      <FreshersProfileForm
        profile={freshersProfile}
        onChange={(next) => {
          setFreshersProfile(next);
          setSavedNotice(false);
        }}
        pendingFiles={newFilesMap}
        sessionUrls={sessionDocumentUrls}
        onAttachFile={handleAttachFile}
        onRemoveDocument={handleRemoveDocument}
      />

      {savedNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Freshers Profile updated and saved in browser storage.
        </div>
      )}

      <div className="mit-card p-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/student/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-mit-border bg-white hover:bg-slate-50 text-mit-ink text-xs sm:text-sm font-semibold px-4 py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Student Dashboard
        </Link>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Save Profile Changes
        </button>
      </div>
    </form>
  );
}

export default EditFreshersProfile;
