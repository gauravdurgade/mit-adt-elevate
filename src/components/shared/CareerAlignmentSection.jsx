import { Award, Compass, Info, Lightbulb, Route, ShieldCheck } from 'lucide-react';

function CareerAlignmentSection({ snapshot }) {
  if (!snapshot) return null;

  const careerAlignment = snapshot.careerAlignment;
  const sportsEvidence = snapshot.sportsEvidence;

  return (
    <section className="mit-card p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <Compass className="w-4 h-4 text-mit-violet-600" />
            Explainable Competency-to-Career Alignment ({snapshot.semesterCode})
          </h2>
          <p className="text-xs text-mit-muted mt-0.5">
            Evidence-based exploratory career directions grounded in demonstrated scores, interests, and semester activities (non-deterministic).
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
          <ShieldCheck className="w-3 h-3" />
          Exploratory Advisory · Pending Mentor Confirmation
        </span>
      </div>

      {sportsEvidence && (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3 text-xs text-mit-slate flex items-start gap-2">
          <Award className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong className="text-mit-ink">Sports &amp; Co-Curricular Evidence ({snapshot.semesterCode}):</strong>{' '}
            {sportsEvidence}
          </div>
        </div>
      )}

      {!snapshot.isAssessed || !careerAlignment || careerAlignment.status !== 'ready' ? (
        <div className="rounded-xl border border-dashed border-mit-border bg-mit-canvas/50 p-4 text-xs text-mit-slate flex items-start gap-2">
          <Info className="w-4 h-4 text-mit-muted shrink-0 mt-0.5" />
          <div>
            <strong className="text-mit-ink">Pending Assessment:</strong>{' '}
            {careerAlignment?.advisoryNote ||
              'Complete an initial diagnostic or semester assessment to generate evidence-based career alignment recommendations.'}
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {careerAlignment.directions.map((dir) => (
            <article
              key={dir.id}
              className="rounded-xl border border-mit-border bg-mit-canvas/35 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded px-2 py-0.5">
                      {dir.stageContext}
                    </span>
                    <h3 className="text-sm font-bold text-mit-ink mt-1">{dir.title}</h3>
                  </div>
                  <span className="text-[11px] font-semibold text-mit-muted bg-white border border-mit-border rounded-full px-2.5 py-0.5 mit-tabular">
                    Fit Index: {dir.rankScore} (Demo)
                  </span>
                </div>

                <p className="text-xs text-mit-slate leading-relaxed">
                  <strong className="text-mit-ink">Why suggested:</strong> {dir.whySuggested}
                </p>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Supporting Competency Evidence
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dir.supportingStrengths.map((st) => (
                      <span
                        key={st.dimensionId}
                        className="text-[11px] font-medium bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-md px-2 py-0.5 mit-tabular"
                      >
                        {st.name}: {st.score}/100 ({st.level})
                      </span>
                    ))}
                  </div>
                </div>

                {dir.relevantGaps.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-rose-800">
                      Relevant Development Gaps ({snapshot.semesterCode})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {dir.relevantGaps.map((g) => (
                        <span
                          key={g.dimensionId}
                          className="text-[11px] font-medium bg-rose-50 text-rose-900 border border-rose-200 rounded-md px-2 py-0.5 mit-tabular"
                        >
                          {g.name}: {g.score} / target {g.target} (-{g.gap})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-mit-ink flex items-center gap-1">
                    <Route className="w-3.5 h-3.5 text-mit-violet-600" />
                    Suggested Next Steps
                  </div>
                  <ul className="space-y-0.5 text-xs text-mit-slate list-disc list-inside">
                    {dir.suggestedNextSteps.map((step, i) => (
                      <li key={`${dir.id}-step-${i}`}>{step}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="text-[11px] text-mit-muted pt-2 border-t border-mit-border">
                {dir.advisoryNote}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CareerAlignmentSection;
