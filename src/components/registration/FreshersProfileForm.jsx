import { useState } from 'react';
import {
  Eye,
  FileText,
  Info,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ADMISSION_CATEGORIES,
  ADMISSION_MODES,
  DOCUMENT_CATEGORIES,
  REGISTRATION_SCHOOLS,
  SCHOOL_PROGRAMS_MAP,
} from '../../config/registrationConfig';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function FreshersProfileForm({
  profile,
  onChange,
  pendingFiles = {},
  sessionUrls = {},
  onAttachFile,
  onRemoveDocument,
}) {
  const [selectedDocType, setSelectedDocType] = useState(DOCUMENT_CATEGORIES[0].id);
  const [previewDoc, setPreviewDoc] = useState(null);

  const updateField = (field, value) => {
    onChange({
      ...profile,
      [field]: value,
    });
  };

  const handleSchoolChange = (nextSchoolId) => {
    onChange({
      ...profile,
      schoolId: nextSchoolId,
      department: '',
      course: '',
    });
  };

  const handleFilePick = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const categoryObj =
      DOCUMENT_CATEGORIES.find((c) => c.id === selectedDocType) || DOCUMENT_CATEGORIES[0];

    const docId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `doc-${crypto.randomUUID()}`
        : `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const docMeta = {
      id: docId,
      docType: categoryObj.label,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
    };

    onAttachFile(docMeta, file);
    event.target.value = '';
  };

  const getPreviewUrl = (doc) => {
    if (sessionUrls[doc.id]) return sessionUrls[doc.id];
    if (pendingFiles[doc.id] && pendingFiles[doc.id].previewUrl) {
      return pendingFiles[doc.id].previewUrl;
    }
    return null;
  };

  const schoolOptions = profile.schoolId ? SCHOOL_PROGRAMS_MAP[profile.schoolId] : null;
  const documents = profile.documents || [];

  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink">1. Personal Information (Optional)</h2>
          <p className="text-xs text-mit-muted">All fields in this section may be left blank.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <label className="block font-semibold text-mit-slate">
            Date of Birth
            <input
              type="date"
              value={profile.dob || ''}
              onChange={(e) => updateField('dob', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            Gender
            <select
              value={profile.gender || ''}
              onChange={(e) => updateField('gender', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            >
              <option value="">Select (Optional)</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-Binary / Other">Non-Binary / Other</option>
              <option value="Prefer Not to Say">Prefer Not to Say</option>
            </select>
          </label>

          <label className="block font-semibold text-mit-slate">
            City / State
            <input
              type="text"
              placeholder="e.g., Pune, Maharashtra"
              value={profile.cityState || ''}
              onChange={(e) => updateField('cityState', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            Parent / Guardian Name
            <input
              type="text"
              placeholder="Optional"
              value={profile.guardianName || ''}
              onChange={(e) => updateField('guardianName', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            Guardian Contact Number
            <input
              type="tel"
              placeholder="Optional"
              value={profile.guardianPhone || ''}
              onChange={(e) => updateField('guardianPhone', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            Career Interest / Goal
            <input
              type="text"
              placeholder="e.g., Software, Civil BIM, R&D, UX"
              value={profile.careerInterest || ''}
              onChange={(e) => updateField('careerInterest', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>
        </div>
      </section>

      {/* Academic Information (10th & 12th) */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink">2. 10th &amp; 12th Academic Details (Optional)</h2>
          <p className="text-xs text-mit-muted">Prior schooling and board scores.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <label className="block font-semibold text-mit-slate">
            10th Board Name
            <input
              type="text"
              placeholder="e.g., CBSE / SSC / ICSE"
              value={profile.tenthBoard || ''}
              onChange={(e) => updateField('tenthBoard', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            10th Marks (% or CGPA)
            <input
              type="text"
              placeholder="e.g., 89.4% or 9.2 CGPA"
              value={profile.tenthScore || ''}
              onChange={(e) => updateField('tenthScore', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            10th Passing Year
            <input
              type="text"
              placeholder="e.g., 2024"
              value={profile.tenthYear || ''}
              onChange={(e) => updateField('tenthYear', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            12th / Diploma Board &amp; Stream
            <input
              type="text"
              placeholder="e.g., HSC Science / Diploma"
              value={profile.twelfthBoard || ''}
              onChange={(e) => updateField('twelfthBoard', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            12th / Diploma Marks (%)
            <input
              type="text"
              placeholder="e.g., 84.2%"
              value={profile.twelfthScore || ''}
              onChange={(e) => updateField('twelfthScore', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            12th Passing Year
            <input
              type="text"
              placeholder="e.g., 2026"
              value={profile.twelfthYear || ''}
              onChange={(e) => updateField('twelfthYear', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>
        </div>
      </section>

      {/* Entrance Exams (JEE / CET) */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink">3. JEE / CET &amp; Entrance Details (Optional)</h2>
          <p className="text-xs text-mit-muted">Provide any applicable entrance test scores.</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <label className="block font-semibold text-mit-slate">
            JEE Main Percentile / Score
            <input
              type="text"
              placeholder="Optional (e.g., 88.5 percentile)"
              value={profile.jeeScore || ''}
              onChange={(e) => updateField('jeeScore', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            MHT-CET Percentile / Score
            <input
              type="text"
              placeholder="Optional (e.g., 91.2 percentile)"
              value={profile.cetScore || ''}
              onChange={(e) => updateField('cetScore', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>

          <label className="block font-semibold text-mit-slate">
            Other Entrance (NID / UCEED / PERA)
            <input
              type="text"
              placeholder="Optional"
              value={profile.otherEntrance || ''}
              onChange={(e) => updateField('otherEntrance', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>
        </div>
      </section>

      {/* School, Department, Course & Admission Info */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink">
            4. School, Department, Course &amp; Admission Info (Optional)
          </h2>
          <p className="text-xs text-mit-muted">
            Leave blank if you have not finalized a School or program yet.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <label className="block font-semibold text-mit-slate">
            MIT-ADT School
            <select
              value={profile.schoolId || ''}
              onChange={(e) => handleSchoolChange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            >
              <option value="">Not Selected (Optional)</option>
              {REGISTRATION_SCHOOLS.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name} ({school.code})
                </option>
              ))}
            </select>
          </label>

          <label className="block font-semibold text-mit-slate">
            Department
            {schoolOptions ? (
              <select
                value={profile.department || ''}
                onChange={(e) => updateField('department', e.target.value)}
                className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
              >
                <option value="">Select Department (Optional)</option>
                {schoolOptions.departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Optional (select a School or type)"
                value={profile.department || ''}
                onChange={(e) => updateField('department', e.target.value)}
                className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
              />
            )}
          </label>

          <label className="block font-semibold text-mit-slate">
            Course / Program
            {schoolOptions ? (
              <select
                value={profile.course || ''}
                onChange={(e) => updateField('course', e.target.value)}
                className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
              >
                <option value="">Select Course (Optional)</option>
                {schoolOptions.courses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Optional"
                value={profile.course || ''}
                onChange={(e) => updateField('course', e.target.value)}
                className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
              />
            )}
          </label>

          <label className="block font-semibold text-mit-slate">
            Admission Mode
            <select
              value={profile.admissionMode || ''}
              onChange={(e) => updateField('admissionMode', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            >
              <option value="">Select (Optional)</option>
              {ADMISSION_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </label>

          <label className="block font-semibold text-mit-slate">
            Admission Category
            <select
              value={profile.admissionCategory || ''}
              onChange={(e) => updateField('admissionCategory', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            >
              <option value="">Select (Optional)</option>
              {ADMISSION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="block font-semibold text-mit-slate">
            Admission Application / Reference No.
            <input
              type="text"
              placeholder="Optional"
              value={profile.admissionRefNo || ''}
              onChange={(e) => updateField('admissionRefNo', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-normal text-mit-ink"
            />
          </label>
        </div>
      </section>

      {/* Optional Document Uploads */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink">5. Document Uploads (Optional)</h2>
          <p className="text-xs text-mit-muted">
            Attach marksheets, entrance scorecards, caste/domicile/leaving certificates, or other supporting files.
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 flex items-start gap-2 text-xs text-blue-950">
          <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <span>
            <strong>Frontend Prototype Storage Notice:</strong> File metadata (name, type, size) is saved in browser <code className="bg-blue-100 px-1 rounded">localStorage</code>. File previews remain active during this browser session only and are not stored on a remote or secure document server.
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="sm:w-72 text-xs">
            <label htmlFor="doc-category-select" className="block font-semibold text-mit-slate mb-1">
              Document Type
            </label>
            <select
              id="doc-category-select"
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value)}
              className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-sm text-mit-ink"
            >
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              Select File to Attach
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={handleFilePick}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {documents.length > 0 ? (
          <div className="space-y-2">
            {documents.map((doc) => {
              const previewUrl = getPreviewUrl(doc);
              return (
                <div
                  key={doc.id}
                  className="rounded-xl border border-mit-border bg-mit-canvas/40 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-mit-violet-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-mit-ink truncate">{doc.fileName}</div>
                      <div className="text-mit-muted">
                        {doc.docType} · {formatBytes(doc.fileSize)}
                        {!previewUrl && ' · Preview expired after reload (metadata saved)'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {previewUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewDoc({ ...doc, previewUrl })}
                        className="inline-flex items-center gap-1 rounded-lg border border-mit-border bg-white hover:bg-mit-violet-50 text-mit-ink text-xs font-semibold px-2.5 py-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (previewDoc?.id === doc.id) setPreviewDoc(null);
                        onRemoveDocument(doc.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold px-2.5 py-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-mit-muted">No documents attached yet.</p>
        )}
      </section>

      {/* Session File Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-mit-purple-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-mit-border max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-4 py-3 border-b border-mit-border flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold text-mit-ink truncate">{previewDoc.fileName}</div>
                <div className="text-xs text-mit-muted">
                  {previewDoc.docType} · Session Preview
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Close document preview"
                className="p-1.5 rounded-lg text-mit-muted hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-auto flex-1 bg-slate-50 flex items-center justify-center">
              {previewDoc.mimeType?.startsWith('image/') ? (
                <img
                  src={previewDoc.previewUrl}
                  alt={previewDoc.fileName}
                  className="max-h-[65vh] w-auto object-contain rounded-lg border border-mit-border"
                />
              ) : previewDoc.mimeType === 'application/pdf' ? (
                <iframe
                  src={previewDoc.previewUrl}
                  title={previewDoc.fileName}
                  className="w-full h-[65vh] rounded-lg border border-mit-border bg-white"
                />
              ) : (
                <div className="text-center space-y-2 p-6 text-xs text-mit-slate">
                  <p>Inline preview is available for image and PDF files.</p>
                  <a
                    href={previewDoc.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block rounded-lg bg-mit-violet-600 text-white font-semibold px-3.5 py-2"
                  >
                    Open File in New Tab
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FreshersProfileForm;
