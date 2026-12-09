import React from 'react';
import { ArrowUpRight, CheckCircle2, GraduationCap, UserCheck, Users } from 'lucide-react';

export default function SummaryCards({ data = {}, activeFilter = 'activeAlumni', onSelectFilter }) {
  const cards = [
    {
      key: 'totalAlumni',
      title: 'Total Alumni',
      value: data.totalAlumni != null ? data.totalAlumni.toLocaleString() : '0',
      subtitle: `${data.totalAlumni || 0} registered`,
      icon: Users,
      accent: '#C9A46B',
    },
    {
      key: 'activeAlumni',
      title: 'Active Alumni',
      value: data.activeAlumni != null ? data.activeAlumni.toLocaleString() : '0',
      subtitle: data.totalAlumni
        ? `${Math.round((data.activeAlumni / data.totalAlumni) * 100)}% active (<30d)`
        : '0% active',
      icon: UserCheck,
      accent: '#E2C899',
    },
    {
      key: 'inactiveAlumni',
      title: 'Inactive Alumni',
      value: data.inactiveAlumni != null ? data.inactiveAlumni.toLocaleString() : '0',
      subtitle: `${data.inactiveAlumni || 0} dormant (≥30d)`,
      icon: Users,
      accent: '#D48C46',
    },
    {
      key: 'totalStudents',
      title: 'Total Scholars',
      value: data.totalStudents != null ? data.totalStudents.toLocaleString() : '0',
      subtitle: `${data.totalStudents || 0} enrolled`,
      icon: GraduationCap,
      accent: '#4E9F76',
    },
    {
      key: 'activeStudents',
      title: 'Active Scholars',
      value: data.activeStudents != null ? data.activeStudents.toLocaleString() : '0',
      subtitle: data.totalStudents
        ? `${Math.round((data.activeStudents / data.totalStudents) * 100)}% active (<30d)`
        : '0% active',
      icon: UserCheck,
      accent: '#7FD1A6',
    },
    {
      key: 'inactiveStudents',
      title: 'Inactive Scholars',
      value: data.inactiveStudents != null ? data.inactiveStudents.toLocaleString() : '0',
      subtitle: `${data.inactiveStudents || 0} dormant (≥30d)`,
      icon: GraduationCap,
      accent: '#C85A5A',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.key;
        return (
          <button
            type="button"
            key={card.key}
            onClick={() => onSelectFilter?.(card.key)}
            className={`surface-card-interactive p-4 text-left relative flex flex-col justify-between cursor-pointer ${
              isActive ? 'bg-[#1D1A16]' : ''
            }`}
            style={{
              borderColor: isActive ? card.accent : undefined,
            }}
          >
            {isActive && (
              <span
                className="absolute -top-2 -right-2 rounded-full text-[#0D0C0B] p-0.5"
                style={{ backgroundColor: card.accent }}
                aria-hidden="true"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            )}

            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#827A6E]">
                {card.title}
              </span>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-[#C9A46B]/20 bg-[#1B1815]"
                style={{ color: card.accent }}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>

            <div>
              <div className="font-mono-data text-2xl font-semibold text-[#F5EFE6] leading-none">
                {card.value}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#B8AFA2] mt-1.5">
                <ArrowUpRight className="w-3 h-3 shrink-0" style={{ color: card.accent }} aria-hidden="true" />
                <span className="truncate">{card.subtitle}</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
