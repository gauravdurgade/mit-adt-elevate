import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Save, SlidersHorizontal } from 'lucide-react';
import AdminContextBar from '../../components/admin/AdminContextBar';
import { DEFAULT_COMPETENCY_CONFIG } from '../../config/competencyConfig';
import { useEcosystem } from '../../context/EcosystemContext';
import { computeInstitutionalSummary } from '../../utils/competencyEngine';

function CompetencyFramework() {
  const {
    competencyConfig,
    updateCompetencyConfig,
    students,
    schools,
    adminSemesterNumber,
    pathwayCatalog,
  } = useEcosystem();

  const [draft, setDraft] = useState(() => structuredClone(competencyConfig));
  const [selectedYearTab, setSelectedYearTab] = useState(1);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    setDraft(structuredClone(competencyConfig));
  }, [competencyConfig]);

  const weightSum = useMemo(
    () =>
      Math.round(
        draft.dimensions.reduce((sum, d) => sum + Number(d.weight || 0), 0) * 1000
      ) / 1000,
    [draft.dimensions]
  );

  const validationError = useMemo(() => {
    if (Math.abs(weightSum - 1) > 0.005) {
      return `Dimension weights must sum to 1.00 (currently ${weightSum.toFixed(2)}).`;
    }
    for (const dim of draft.dimensions) {
      if (Number(dim.weight) <= 0 || Number(dim.weight) > 1) {
        return `Weight for "${dim.name}" must be between 0.01 and 1.00.`;
      }
    }
    for (let i = 0; i < draft.proficiencyLevels.length; i += 1) {
      const lvl = draft.proficiencyLevels[i];
      if (lvl.minScore < 0 || lvl.maxScore > 100 || lvl.minScore > lvl.maxScore) {
        return `Invalid score range for level "${lvl.shortLabel}".`;
      }
      if (i > 0 && lvl.minScore <= draft.proficiencyLevels[i - 1].maxScore) {
        return `Level "${lvl.shortLabel}" min score must exceed previous level max score.`;
      }
    }
    return '';
  }, [draft, weightSum]);

  // Live preview computed via shared competencyEngine.js using draft rules
  const livePreview = useMemo(() => {
    if (validationError) return null;
    return computeInstitutionalSummary(
      students,
      schools,
      adminSemesterNumber,
      draft,
      pathwayCatalog
    );
  }, [validationError, students, schools, adminSemesterNumber, draft, pathwayCatalog]);

  const handleWeightChange = (dimId, value) => {
    const num = Number(value);
    setSaveMessage('');
    setDraft((prev) => ({
      ...prev,
      dimensions: prev.dimensions.map((d) =>
        d.id === dimId ? { ...d, weight: Number.isNaN(num) ? 0 : num } : d
      ),
    }));
  };

  const handleLevelChange = (levelId, field, value) => {
    setSaveMessage('');
    setDraft((prev) => ({
      ...prev,
      proficiencyLevels: prev.proficiencyLevels.map((lvl) =>
        lvl.id === levelId
          ? {
              ...lvl,
              [field]:
                field === 'label' || field === 'shortLabel' ? value : Number(value || 0),
            }
          : lvl
      ),
    }));
  };

  const handleTargetChange = (year, dimId, value) => {
    const num = Math.max(0, Math.min(100, Number(value || 0)));
    setSaveMessage('');
    setDraft((prev) => ({
      ...prev,
      yearTargets: {
        ...prev.yearTargets,
        [year]: {
          ...prev.yearTargets[year],
          [dimId]: num,
        },
      },
    }));
  };

  const handleRuleChange = (field, value) => {
    const num = Math.max(1, Math.min(100, Number(value || 0)));
    setSaveMessage('');
    setDraft((prev) => ({
      ...prev,
      rules: {
        ...prev.rules,
        [field]: num,
      },
    }));
  };

  const handleSaveConfig = () => {
    if (validationError) return;
    updateCompetencyConfig(draft);
    setSaveMessage(
      'Updated configuration applied across Student, Case Study, and Admin dashboards (browser-local demo state).'
    );
  };

  const handleRestoreDefaults = () => {
    const fresh = structuredClone(DEFAULT_COMPETENCY_CONFIG);
    setDraft(fresh);
    updateCompetencyConfig(fresh);
    setSaveMessage('Restored default mentor-pending competency configuration.');
  };

  return (
    <div className="space-y-5">
      <AdminContextBar
        title="Competency Framework & Rule Configuration"
        subtitle="Inspect and edit proposed dimensions, weights, proficiency cutoffs, and year targets. Changes recalculate all dashboards via competencyEngine.js."
        showSemesterFilter={false}
      />

      {/* Mentor Confirmation Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/85 p-4 text-xs sm:text-sm text-amber-950">
        <strong>Configurable Proposal (Pending Mentor Confirmation):</strong> These parameters are illustrative defaults for prototype demonstration and are not official MIT-ADT University policy until confirmed by the project mentor.
      </div>

      {/* Dimensions & Weights */}
      <section className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-700" />
            Competency Dimensions &amp; Weights
          </h2>
          <span
            className={`text-xs font-bold mit-tabular rounded-full px-3 py-1 border ${
              Math.abs(weightSum - 1) <= 0.005
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            Total Weight: {weightSum.toFixed(2)} (Required: 1.00)
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {draft.dimensions.map((dim) => (
            <div key={dim.id} className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3.5 space-y-2">
              <div className="text-sm font-bold text-mit-ink">{dim.name}</div>
              <p className="text-[11px] text-mit-muted">{dim.description}</p>
              <label className="block text-xs font-semibold text-mit-slate">
                Weight (0.01 – 1.00)
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="1"
                  value={dim.weight}
                  onChange={(e) => handleWeightChange(dim.id, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-mit-border bg-white px-2.5 py-1.5 text-sm font-semibold text-mit-ink mit-tabular"
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      {/* Proficiency Levels & Threshold Rules */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink">Proficiency Levels &amp; Cutoffs</h2>
          <div className="space-y-2.5">
            {draft.proficiencyLevels.map((lvl) => (
              <div
                key={lvl.id}
                className="rounded-xl border border-mit-border bg-white p-3 grid grid-cols-12 gap-2.5 items-center text-xs"
              >
                <div className="col-span-12 sm:col-span-6">
                  <label className="block font-semibold text-mit-muted mb-1">
                    Level Label
                    <input
                      type="text"
                      value={lvl.label}
                      onChange={(e) => handleLevelChange(lvl.id, 'label', e.target.value)}
                      className="mt-0.5 w-full rounded-lg border border-mit-border px-2.5 py-1.5 text-xs font-semibold text-mit-ink"
                    />
                  </label>
                </div>
                <div className="col-span-6 sm:col-span-3">
                  <label className="block font-semibold text-mit-muted mb-1">
                    Min
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={lvl.minScore}
                      onChange={(e) => handleLevelChange(lvl.id, 'minScore', e.target.value)}
                      className="mt-0.5 w-full rounded-lg border border-mit-border px-2.5 py-1.5 text-xs font-semibold text-mit-ink mit-tabular"
                    />
                  </label>
                </div>
                <div className="col-span-6 sm:col-span-3">
                  <label className="block font-semibold text-mit-muted mb-1">
                    Max
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={lvl.maxScore}
                      onChange={(e) => handleLevelChange(lvl.id, 'maxScore', e.target.value)}
                      className="mt-0.5 w-full rounded-lg border border-mit-border px-2.5 py-1.5 text-xs font-semibold text-mit-ink mit-tabular"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 mit-card p-5 space-y-4">
          <h2 className="text-base font-bold text-mit-ink">Gap &amp; Readiness Rules</h2>

          <div className="space-y-3 text-xs">
            <label className="block font-semibold text-mit-slate">
              Priority Skill-Gap Alert Threshold (points below target)
              <input
                type="number"
                min="1"
                max="30"
                value={draft.rules.priorityGapThreshold}
                onChange={(e) => handleRuleChange('priorityGapThreshold', e.target.value)}
                className="mt-1 w-full rounded-lg border border-mit-border bg-white px-3 py-2 text-sm font-semibold text-mit-ink mit-tabular"
              />
            </label>

            <label className="block font-semibold text-mit-slate">
              Illustrative Placement-Ready Threshold (%)
              <input
                type="number"
                min="40"
                max="95"
                value={draft.rules.readinessReadyThreshold}
                onChange={(e) => handleRuleChange('readinessReadyThreshold', e.target.value)}
                className="mt-1 w-full rounded-lg border border-mit-border bg-white px-3 py-2 text-sm font-semibold text-mit-ink mit-tabular"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-mit-border space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-mit-ink">Academic Year Benchmarks</span>
              <div className="inline-flex gap-1">
                {[1, 2, 3, 4].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYearTab(yr)}
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold cursor-pointer ${
                      selectedYearTab === yr
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-mit-slate'
                    }`}
                  >
                    Y{yr}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {draft.dimensions.map((dim) => (
                <label key={dim.id} className="text-[11px] font-medium text-mit-slate">
                  {dim.shortName} Target
                  <input
                    type="number"
                    min="30"
                    max="100"
                    value={draft.yearTargets?.[selectedYearTab]?.[dim.id] ?? 70}
                    onChange={(e) =>
                      handleTargetChange(selectedYearTab, dim.id, e.target.value)
                    }
                    className="mt-0.5 w-full rounded-lg border border-mit-border bg-white px-2 py-1 text-xs font-semibold text-mit-ink mit-tabular"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Validation + Save Actions + Live Recalculation Preview */}
      <section className="mit-card p-5 space-y-4">
        {validationError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {validationError}
          </div>
        )}

        {saveMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {saveMessage}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={Boolean(validationError)}
              onClick={handleSaveConfig}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold px-4 py-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Apply Configuration Changes
            </button>

            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-mit-border bg-white hover:bg-slate-50 text-mit-ink text-xs sm:text-sm font-semibold px-4 py-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Restore Default Rules
            </button>
          </div>

          {livePreview && (
            <div className="text-xs text-mit-slate">
              Live Draft Preview (Sem {adminSemesterNumber} Cohort Mean):{' '}
              <strong className="text-mit-ink mit-tabular">
                {livePreview.avgOverallScore}/100
              </strong>{' '}
              · Avg Readiness:{' '}
              <strong className="text-emerald-800 mit-tabular">
                {livePreview.avgReadinessScore}%
              </strong>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default CompetencyFramework;
