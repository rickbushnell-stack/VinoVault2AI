
import React, { useMemo } from 'react';
import { Wine, WineType } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { COLORS } from '../constants';

interface DashboardProps {
  wines: Wine[];
}

const Dashboard: React.FC<DashboardProps> = ({ wines }) => {
  const stats = useMemo(() => {
    const totalBottles = wines.reduce((acc, w) => acc + w.quantity, 0);
    const totalValue = wines.reduce((acc, w) => acc + (w.price * w.quantity), 0);
    const avgRating = wines.length ? wines.reduce((acc, w) => acc + w.rating, 0) / wines.length : 0;
    
    const typeMap: Record<string, number> = {};
    wines.forEach(w => {
      typeMap[w.type] = (typeMap[w.type] || 0) + w.quantity;
    });

    const typeDistribution = Object.entries(typeMap).map(([name, value]) => ({ name, value }));

    return { totalBottles, totalValue, avgRating, typeDistribution };
  }, [wines]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md">
          <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">Total Collection</p>
          <p className="text-4xl font-serif text-amber-500 font-bold">{stats.totalBottles}</p>
          <p className="text-xs text-slate-500 mt-2">Bottles in cellar</p>
        </div>
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md">
          <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">Estimated Value</p>
          <p className="text-4xl font-serif text-emerald-400 font-bold">${stats.totalValue.toLocaleString()}</p>
          <p className="text-xs text-slate-500 mt-2">Based on purchase price</p>
        </div>
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md">
          <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">Average Rating</p>
          <p className="text-4xl font-serif text-amber-200 font-bold">{stats.avgRating.toFixed(1)}/100</p>
          <p className="text-xs text-slate-500 mt-2">Professional & Personal score</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 h-80 flex flex-col">
          <h3 className="text-lg font-serif mb-4 text-slate-300">Composition by Type</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.typeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.typeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 h-80 flex flex-col">
          <h3 className="text-lg font-serif mb-4 text-slate-300">Inventory Levels</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wines.slice(0, 5)}>
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#334155' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                />
                <Bar dataKey="quantity" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
