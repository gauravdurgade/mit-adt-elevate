import { useEffect, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function useContainerWidth(ref, defaultWidth = 520) {
  const [width, setWidth] = useState(defaultWidth);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const update = () => {
      if (el.clientWidth > 0) {
        setWidth(el.clientWidth);
      }
    };
    update();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

function formatCategoryLabel(shortName, isCompact) {
  if (isCompact && shortName === 'Communication') {
    return 'Comm.';
  }
  return shortName;
}

export function CompetencyRadarChart({
  gapAnalysis = [],
  baselineScores = null,
  showTarget = true,
  showBaseline = false,
  height = 290,
}) {
  const containerRef = useRef(null);
  const width = useContainerWidth(containerRef, 420);
  const isCompact = width < 380;

  const hasAssessedScores =
    gapAnalysis.length > 0 &&
    gapAnalysis.some((item) => typeof item.score === 'number' && !Number.isNaN(item.score));

  if (!hasAssessedScores) {
    return (
      <div
        ref={containerRef}
        style={{ minHeight: height }}
        className="rounded-xl border border-dashed border-mit-border bg-mit-canvas/50 flex flex-col items-center justify-center text-center p-6"
      >
        <div className="text-sm font-semibold text-mit-ink">Pending Assessment</div>
        <p className="text-xs text-mit-muted mt-1 max-w-xs">
          Competency radar visualization will appear once an initial diagnostic or semester assessment is completed.
        </p>
      </div>
    );
  }

  const data = gapAnalysis.map((item) => ({
    subject: formatCategoryLabel(item.shortName, isCompact),
    fullName: item.name,
    Current: item.score,
    Target: item.target,
    Baseline: baselineScores ? Number(baselineScores[item.dimensionId] ?? 0) : undefined,
  }));

  return (
    <div ref={containerRef} style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius={isCompact ? '60%' : '70%'}>
          <PolarGrid stroke="#E5E7EB" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#1E1B4B', fontSize: isCompact ? 10 : 11, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: '#6B7280', fontSize: 10 }}
            tickCount={5}
          />
          {showTarget && (
            <Radar
              name="Year Target (Demo)"
              dataKey="Target"
              stroke="#94A3B8"
              strokeDasharray="4 4"
              fill="#94A3B8"
              fillOpacity={0.08}
            />
          )}
          {showBaseline && baselineScores && (
            <Radar
              name="Initial Baseline"
              dataKey="Baseline"
              stroke="#D97706"
              fill="#F59E0B"
              fillOpacity={0.12}
            />
          )}
          <Radar
            name="Selected Semester"
            dataKey="Current"
            stroke="#6D3DE8"
            strokeWidth={2.2}
            fill="#6D3DE8"
            fillOpacity={0.26}
          />
          <Tooltip
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
            contentStyle={{
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SemesterProgressChart({ timelineSemesters = [], height = 250 }) {
  const assessedSemesters = timelineSemesters.filter(
    (sem) => typeof sem.overallScore === 'number' && !Number.isNaN(sem.overallScore)
  );

  if (assessedSemesters.length === 0) {
    return (
      <div
        style={{ minHeight: height }}
        className="rounded-xl border border-dashed border-mit-border bg-mit-canvas/50 flex flex-col items-center justify-center text-center p-6"
      >
        <div className="text-sm font-semibold text-mit-ink">Not Assessed Yet</div>
        <p className="text-xs text-mit-muted mt-1 max-w-xs">
          Semester-wise progress tracking will populate after initial and first-semester assessments are recorded.
        </p>
      </div>
    );
  }

  const data = assessedSemesters.map((sem) => ({
    name: sem.semesterCode,
    Competency: sem.overallScore,
    SGPA10x: typeof sem.sgpa === 'number' && !Number.isNaN(sem.sgpa) ? Math.round(sem.sgpa * 10) : null,
    sgpaRaw: typeof sem.sgpa === 'number' ? sem.sgpa : 'Pending',
  }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#4B5563', fontSize: 11, fontWeight: 500 }}
            axisLine={{ stroke: '#E5E7EB' }}
            tickLine={false}
          />
          <YAxis
            domain={[35, 100]}
            tick={{ fill: '#6B7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value, name, props) => {
              if (name === 'SGPA (×10 Scale)') {
                return [`${props.payload.sgpaRaw} SGPA`, 'SGPA'];
              }
              return [`${value} / 100`, 'Overall Competency (Demo)'];
            }}
            contentStyle={{
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Line
            type="monotone"
            dataKey="Competency"
            name="Overall Competency (Demo)"
            stroke="#6D3DE8"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#6D3DE8', strokeWidth: 2, stroke: '#FFFFFF' }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="SGPA10x"
            name="SGPA (×10 Scale)"
            stroke="#0F766E"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: '#0F766E' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BaselineVsCurrentBarChart({
  gapAnalysis = [],
  baselineScores = {},
  currentLabel = 'Selected Semester',
  height = 260,
}) {
  const containerRef = useRef(null);
  const width = useContainerWidth(containerRef, 520);
  const isCompact = width < 520;
  const isVeryNarrow = width < 380;

  const data = gapAnalysis.map((item) => ({
    name: formatCategoryLabel(item.shortName, isCompact),
    fullName: item.name,
    Baseline: Number(baselineScores[item.dimensionId] ?? 0),
    Current: item.score,
    Target: item.target,
  }));

  return (
    <div ref={containerRef} style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{
            top: 10,
            right: 12,
            left: -14,
            bottom: isVeryNarrow ? 12 : 2,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="name"
            interval={0}
            angle={isVeryNarrow ? -20 : 0}
            textAnchor={isVeryNarrow ? 'end' : 'middle'}
            height={isVeryNarrow ? 42 : 28}
            tick={{
              fill: '#1E1B4B',
              fontSize: isVeryNarrow ? 10 : 11,
              fontWeight: 600,
            }}
            axisLine={{ stroke: '#E5E7EB' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#6B7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
            contentStyle={{
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar dataKey="Baseline" name="Initial Baseline" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Current" name={currentLabel} fill="#6D3DE8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Target" name="Year Target (Demo)" fill="#10B981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
