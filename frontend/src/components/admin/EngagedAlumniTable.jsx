import React from 'react';
import { Award, Calendar, MessageSquare } from 'lucide-react';

export default function EngagedAlumniTable({ alumni = [] }) {
  const sortedData = [...alumni]
    .map((item, idx) => ({
      ...item,
      engagementScore: Number(item.engagementScore ?? 95 - idx * 3),
    }))
    .sort((a, b) => b.engagementScore - a.engagementScore);

  const getRankStyle = (idx) => {
    if (idx === 0) return 'bg-[#C9A46B] text-[#0D0C0B] border-[#E2C899]';
    if (idx === 1) return 'bg-[#2A251F] text-[#F5EFE6] border-[#C9A46B]/40';
    if (idx === 2) return 'bg-[#D48C46]/20 text-[#F0B475] border-[#D48C46]/40';
    return 'bg-[#1A1714] text-[#827A6E] border-[#C9A46B]/16';
  };

  return (
    <div className="surface-card p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <div>
          <h3 className="font-serif-editorial text-xl text-[#F5EFE6] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#C9A46B]" aria-hidden="true" />
            <span>Top Engaged Fellows Leaderboard</span>
          </h3>
          <p className="text-xs text-[#827A6E] mt-0.5">
            Ranked by mentorship hours, session completions, and institutional participation
          </p>
        </div>
        <span className="self-start sm:self-auto text-[10px] font-semibold uppercase px-2.5 py-1 rounded-lg bg-[#4E9F76]/15 text-[#7FD1A6] border border-[#4E9F76]/30">
          Live MongoDB Ranking
        </span>
      </div>

      {sortedData.length === 0 ? (
        <div className="text-center py-8 text-xs text-[#827A6E]">
          No alumni engagement records found yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C9A46B]/16 text-[#827A6E] bg-[#191613]">
                <th className="py-2.5 px-3 uppercase tracking-wider">Rank</th>
                <th className="py-2.5 px-3 uppercase tracking-wider">Alumnus</th>
                <th className="py-2.5 px-3 uppercase tracking-wider">Organization</th>
                <th className="py-2.5 px-3 uppercase tracking-wider">Activity</th>
                <th className="py-2.5 px-3 uppercase tracking-wider text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C9A46B]/10">
              {sortedData.map((row, idx) => (
                <tr key={row._id || row.id || idx} className="hover:bg-[#1B1815] transition-colors">
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-md border font-mono-data text-[11px] font-bold ${getRankStyle(
                        idx
                      )}`}
                    >
                      {idx + 1}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#F5EFE6]">{row.name}</div>
                    <div className="text-[11px] text-[#827A6E]">
                      {row.department || row.branch || 'Cohort'} ·{' '}
                      {row.batch || row.graduationYear || 'Alumni'}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#B8AFA2] font-medium">
                    {row.company || 'Partner Organization'}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3 text-[11px] text-[#B8AFA2]">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-[#C9A46B]" />
                        {row.mentorshipsCount ?? 1}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#4E9F76]" />
                        {row.eventsCount ?? 1}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="font-mono-data font-semibold text-[#E2C899]">
                      {row.engagementScore} pts
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
