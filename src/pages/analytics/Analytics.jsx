import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, Calendar, Target, Award } from 'lucide-react';
import { useData } from '../../context/DataContext';
import './Analytics.css';

const monthlyData = [
  { name: 'Jan', habits: 68, ibadah: 72 },
  { name: 'Feb', habits: 75, ibadah: 80 },
  { name: 'Mar', habits: 82, ibadah: 85 },
  { name: 'Apr', habits: 70, ibadah: 78 },
  { name: 'May', habits: 88, ibadah: 90 },
  { name: 'Jun', habits: 85, ibadah: 88 },
];

const categoryData = [
  { name: 'Islamic', value: 35, color: '#5b8c5a' },
  { name: 'Health', value: 25, color: '#2d7d6f' },
  { name: 'Learning', value: 20, color: '#c9a84c' },
  { name: 'Wellness', value: 12, color: '#7db87c' },
  { name: 'Other', value: 8, color: '#9aa89a' },
];

const heatmapData = (() => {
  const days = [];
  const now = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split('T')[0],
      day: d.getDate(),
      level: Math.floor(Math.random() * 5),
    });
  }
  return days;
})();

const Analytics = () => {
  const { profile, currentLevel } = useData();
  const [timeRange, setTimeRange] = useState('monthly');

  return (
    <div className="page animate-in">
      <div className="page-header">
        <h1>Analytics</h1>
        <p>Track your growth journey with detailed insights.</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-4 gap-6 mb-8">
        <div className="card stat-card">
          <div className="stat-icon stat-icon-primary"><TrendingUp size={24} /></div>
          <div>
            <p className="text-sm text-secondary">Avg. Completion</p>
            <p className="text-2xl font-bold">82%</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon stat-icon-secondary"><Calendar size={24} /></div>
          <div>
            <p className="text-sm text-secondary">Active Days</p>
            <p className="text-2xl font-bold">24 <span className="text-sm font-normal text-tertiary">/ 30</span></p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon stat-icon-accent"><Target size={24} /></div>
          <div>
            <p className="text-sm text-secondary">Goals Completed</p>
            <p className="text-2xl font-bold">3</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--color-danger-light)', color: 'var(--color-danger)' }}>
            <Award size={24} />
          </div>
          <div>
            <p className="text-sm text-secondary">Badges</p>
            <p className="text-2xl font-bold">{profile.earned_badges.length}</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-2 gap-6 mb-8">
        {/* Monthly Progress */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Monthly Progress</h3>
            <div className="flex gap-2">
              {['weekly', 'monthly'].map(range => (
                <button
                  key={range}
                  className={`btn btn-sm ${timeRange === range ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setTimeRange(range)}
                >
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={timeRange === 'monthly' ? monthlyData : profile.weekly_data} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-tertiary)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-tertiary)', fontSize: 12 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-md)',
                  }}
                />
                <Bar dataKey="habits" name="Habits" fill="var(--color-primary)" radius={[6, 6, 0, 0]} barSize={20} />
                <Bar dataKey="ibadah" name="Ibadah" fill="var(--color-secondary)" radius={[6, 6, 0, 0]} barSize={20} />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">By Category</h3>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {categoryData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-2 mt-4">
            {categoryData.map(cat => (
              <div key={cat.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: cat.color }} />
                  <span>{cat.name}</span>
                </div>
                <span className="font-semibold">{cat.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card mb-8">
        <div className="card-header">
          <h3 className="card-title">
            <Calendar size={18} />
            Activity Heatmap
          </h3>
          <span className="text-sm text-secondary">Last 28 days</span>
        </div>
        <div className="analytics-heatmap">
          {heatmapData.map((day, idx) => (
            <div
              key={idx}
              className="heatmap-cell"
              data-level={day.level}
              title={`${day.date}: Level ${day.level}`}
            >
              <span className="text-xs">{day.day}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end gap-2 mt-4">
          <span className="text-xs text-tertiary">Less</span>
          {[0, 1, 2, 3, 4].map(level => (
            <div key={level} className="heatmap-cell heatmap-legend" data-level={level} />
          ))}
          <span className="text-xs text-tertiary">More</span>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
