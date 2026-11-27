import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface NeptuDatum {
  label: string;
  value: number;
  color?: string;
}

export function NeptuDiagram({ data, height = 260 }: { data: NeptuDatum[]; height?: number }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: -18 }}>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(148,163,184,.12)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: '#081226', border: '1px solid rgba(226,173,71,.25)', borderRadius: 12, color: '#e2e8f0' }}
            formatter={(value) => [`${value} neptu`, 'Nilai']}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {data.map((item, index) => <Cell key={item.label} fill={item.color ?? ['#e2ad47', '#a78bfa', '#38bdf8', '#f472b6', '#34d399'][index % 5]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
