import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { WaterReading, PARAMETERS, WaterParameter } from '../types';

interface HistoryChartProps {
  readings: WaterReading[];
  selectedParamKey: keyof WaterReading | 'all';
}

const HistoryChart: React.FC<HistoryChartProps> = ({ readings, selectedParamKey }) => {
  // Sort readings by date just in case
  const sortedData = [...readings].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(r => ({
    ...r,
    formattedDate: new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  }));

  const activeParams = selectedParamKey === 'all' 
    ? PARAMETERS 
    : PARAMETERS.filter(p => p.key === selectedParamKey);

  if (readings.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-slate-200 text-slate-400">
        Pas assez de données pour afficher le graphique
      </div>
    );
  }

  return (
    <div className="w-full h-[400px] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-slate-800">
        {selectedParamKey === 'all' ? 'Vue d\'ensemble' : activeParams[0].label}
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={sortedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis 
            dataKey="formattedDate" 
            stroke="#94a3b8" 
            fontSize={12}
            tickMargin={10}
          />
          <YAxis stroke="#94a3b8" fontSize={12} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            itemStyle={{ fontSize: '12px' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          {activeParams.map((param) => (
            <Line
              key={param.key}
              type="monotone"
              dataKey={param.key}
              name={param.label}
              stroke={param.color}
              strokeWidth={2}
              dot={{ r: 4, fill: param.color }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HistoryChart;