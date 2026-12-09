import React, { useState } from 'react';
import { Building2, CheckCircle2, DollarSign, Heart, Search, TrendingUp } from 'lucide-react';
import Header from '../../components/admin/Header';

export default function Contributions({ onBack, onToggleSidebar }) {
  const [search, setSearch] = useState('');

  const stats = [
    { label: 'Total Endowment', value: '₹14,25,000', change: '+28.4%', icon: DollarSign, accent: '#4E9F76' },
    { label: 'Active Donors', value: '184 Alumni', change: '+12.5%', icon: Heart, accent: '#C85A5A' },
    { label: 'Endowment Drives', value: '12 Active', change: '4 Funded', icon: Building2, accent: '#C9A46B' },
    { label: 'Average Pledge', value: '₹7,745', change: '+15.2%', icon: TrendingUp, accent: '#E2C899' },
  ];

  const projects = [
    {
      id: 'PRJ-1',
      title: 'AI & Robotics Research Lab Fund',
      target: 1000000,
      raised: 750000,
      donors: 64,
      category: 'Infrastructure',
    },
    {
      id: 'PRJ-2',
      title: 'Merit-Based Scholar Fellowships',
      target: 500000,
      raised: 420000,
      donors: 82,
      category: 'Scholar Aid',
    },
    {
      id: 'PRJ-3',
      title: 'Annual Hackathon & Innovation Grant',
      target: 250000,
      raised: 255000,
      donors: 38,
      category: 'Symposia',
    },
  ];

  const donors = [
    { id: 'DON-01', name: 'Vikram Mehta', batch: '2014', company: 'Microsoft', amount: '₹1,50,000', project: 'AI & Robotics Research Lab Fund', date: 'Sep 12, 2025' },
    { id: 'DON-02', name: 'Ananya Deshmukh', batch: '2017', company: 'Google', amount: '₹75,000', project: 'Merit-Based Scholar Fellowships', date: 'Sep 10, 2025' },
    { id: 'DON-03', name: 'Rohit Sharma', batch: '2019', company: 'Stripe', amount: '₹50,000', project: 'Annual Hackathon & Innovation Grant', date: 'Sep 05, 2025' },
    { id: 'DON-04', name: 'Sarah Jenkins', batch: '2018', company: 'McKinsey', amount: '₹1,00,000', project: 'Merit-Based Scholar Fellowships', date: 'Aug 28, 2025' },
  ];

  const filteredDonors = donors.filter((d) =>
    [d.name, d.company, d.project].some((v) => v.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Contributions & Endowments"
        subtitle="Track alumni patronage initiatives, lab sponsorships, and merit scholarships"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((st) => {
            const Icon = st.icon;
            return (
              <div key={st.label} className="surface-card p-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#827A6E]">
                    {st.label}
                  </div>
                  <div className="font-mono-data text-2xl font-semibold text-[#F5EFE6] mt-1">
                    {st.value}
                  </div>
                  <div className="text-[11px] font-medium text-[#7FD1A6] mt-1">{st.change}</div>
                </div>
                <div
                  className="w-10 h-10 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/22 flex items-center justify-center shrink-0"
                  style={{ color: st.accent }}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {projects.map((p) => {
            const pct = Math.min(100, Math.round((p.raised / p.target) * 100));
            return (
              <div key={p.id} className="surface-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#C9A46B]/15 text-[#E2C899] border border-[#C9A46B]/25">
                    {p.category}
                  </span>
                  <span className="font-mono-data text-xs font-bold text-[#F5EFE6]">{pct}%</span>
                </div>
                <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">{p.title}</h3>
                <div className="w-full h-2 rounded-full bg-[#1E1B18] overflow-hidden">
                  <div className="h-full bg-[#C9A46B]" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs text-[#B8AFA2] font-mono-data">
                  <span>₹{p.raised.toLocaleString()}</span>
                  <span>{p.donors} patrons</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="surface-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">Verified Contributors</h2>
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contributor or initiative..."
                className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#C9A46B]/16 text-[#827A6E] bg-[#191613]">
                  <th className="py-2.5 px-3 uppercase tracking-wider">Contributor</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider">Initiative</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider">Date</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C9A46B]/10">
                {filteredDonors.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#F5EFE6]">{d.name}</div>
                      <div className="text-[11px] text-[#827A6E]">
                        {d.company} · Class of {d.batch}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#B8AFA2]">{d.project}</td>
                    <td className="py-3 px-3 font-mono-data text-[#827A6E]">{d.date}</td>
                    <td className="py-3 px-3 text-right font-mono-data font-bold text-[#7FD1A6]">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {d.amount}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
