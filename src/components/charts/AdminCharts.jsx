import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const DONUT_COLORS = ['#E11D48', '#D97706', '#6D3DE8', '#059669'];

export function SchoolComparisonBarChart({ schoolSummaries = [], height = 260 }) {
  const activeSchools = schoolSummaries
    .filter((s) => s.detailedRecordCount > 0)
    .map((s) => ({
      name: s.shortName,
      Competency: s.avgScore ?? 0,
      Readiness: s.avgReadiness ?? 0,
    }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={activeSchools} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#1E1B4B', fontSize: 11, fontWeight: 600 }}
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
            contentStyle={{
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar dataKey="Competency" name="Avg. Competency (Demo)" fill="#6D3DE8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Readiness" name="Readiness Est. % (Demo)" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProficiencyDonutChart({ proficiencyDistribution = [], height = 240 }) {
  const nonZero = proficiencyDistribution.filter((d) => d.count > 0);
  const data = nonZero.length > 0 ? nonZero : proficiencyDistribution;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="name"
            cx="50%"
            cy="48%"
            innerRadius={52}
            outerRadius={80}
            paddingAngle={3}
          >
            {data.map((entry, idx) => (
              <Cell
                key={entry.id}
                fill={DONUT_COLORS[proficiencyDistribution.findIndex((p) => p.id === entry.id) % DONUT_COLORS.length] || DONUT_COLORS[idx % DONUT_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(val, name) => [`${val} demo student(s)`, name]}
            contentStyle={{
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function InstitutionalTrendChart({ semesterTrends = [], height = 240 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={semesterTrends} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="semesterCode"
            tick={{ fill: '#4B5563', fontSize: 11, fontWeight: 500 }}
            axisLine={{ stroke: '#E5E7EB' }}
            tickLine={false}
          />
          <YAxis
            domain={[40, 100]}
            tick={{ fill: '#6B7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '0.75rem',
              border: '1px solid #E5E7EB',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Line
            type="monotone"
            dataKey="avgOverallScore"
            name="Mean Competency Score (Demo)"
            stroke="#1D4ED8"
            strokeWidth={2.4}
            dot={{ r: 4, fill: '#1D4ED8', stroke: '#FFFFFF', strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="avgReadinessScore"
            name="Mean Readiness % (Demo)"
            stroke="#059669"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: '#059669' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
