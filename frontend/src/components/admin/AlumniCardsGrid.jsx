import React, { useState } from 'react';
import {
  Building2,
  ChevronRight,
  GraduationCap,
  Mail,
  MapPin,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';

export default function AlumniCardsGrid({
  alumniList = [],
  studentList = [],
  activeFilter = 'activeAlumni',
  searchQuery = '',
  onSearchChange,
}) {
  const [selectedPerson, setSelectedPerson] = useState(null);

  const isStudentFilter = ['totalStudents', 'activeStudents', 'inactiveStudents'].includes(
    activeFilter
  );

  const filterTitles = {
    totalAlumni: 'All Registered Alumni',
    activeAlumni: 'Active Alumni Fellows',
    inactiveAlumni: 'Dormant Alumni (≥30 Days)',
    totalStudents: 'All Enrolled Scholars',
    activeStudents: 'Active Scholars',
    inactiveStudents: 'Dormant Scholars (≥30 Days)',
    mentors: 'Active Mentors Available',
  };

  const badgeStyles = {
    totalAlumni: 'bg-[#C9A46B]/15 text-[#E2C899] border-[#C9A46B]/30',
    activeAlumni: 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30',
    inactiveAlumni: 'bg-[#D48C46]/15 text-[#F0B475] border-[#D48C46]/30',
    totalStudents: 'bg-[#C9A46B]/15 text-[#E2C899] border-[#C9A46B]/30',
    activeStudents: 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30',
    inactiveStudents: 'bg-[#C85A5A]/15 text-[#EE8D8D] border-[#C85A5A]/30',
    mentors: 'bg-[#C9A46B]/15 text-[#E2C899] border-[#C9A46B]/30',
  };

  const sourceList = isStudentFilter ? studentList : alumniList;

  const filterByMetric = (item) => {
    const statusUpper = String(item.status || '').toUpperCase();
    switch (activeFilter) {
      case 'activeAlumni':
      case 'activeStudents':
        return ['ACTIVE', 'VERIFIED', 'ENROLLED'].includes(statusUpper);
      case 'inactiveAlumni':
      case 'inactiveStudents':
        return statusUpper === 'INACTIVE';
      case 'mentors':
        return (
          item.availableForMentorship !== false &&
          (item.availability || '').toLowerCase() !== 'unavailable'
        );
      default:
        return true;
    }
  };

  const filteredList = sourceList.filter((item) => {
    if (!filterByMetric(item)) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const fields = [
      item.name,
      item.email,
      item.company,
      item.role,
      item.designation,
      item.branch,
      item.department,
      item.location,
      Array.isArray(item.skills) ? item.skills.join(' ') : '',
    ];
    return fields.some((f) => String(f || '').toLowerCase().includes(q));
  });

  return (
    <section className="space-y-4">
      <div className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/25 text-[#C9A46B] flex items-center justify-center shrink-0">
            {isStudentFilter ? <GraduationCap className="w-4 h-4" /> : <Users className="w-4 h-4" />}
          </div>
          <div>
            <h3 className="font-serif-editorial text-lg text-[#F5EFE6]">
              {filterTitles[activeFilter] || 'Directory'}
            </h3>
            <p className="text-xs text-[#827A6E]">
              Showing <span className="font-mono-data font-semibold text-[#E2C899]">{filteredList.length}</span>{' '}
              matching {isStudentFilter ? 'scholar' : 'alumni'} profiles
            </p>
          </div>
        </div>

        {onSearchChange && (
          <div className="relative min-w-[240px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={
                isStudentFilter
                  ? 'Filter scholars by name, department...'
                  : 'Filter alumni by name, company, skill...'
              }
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-9 pl-9 pr-7 rounded-xl border border-[#C9A46B]/20 bg-[#1B1815] text-xs text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {filteredList.length === 0 ? (
        <div className="surface-card p-10 text-center text-xs text-[#827A6E]">
          No {isStudentFilter ? 'scholar' : 'alumni'} records match the selected telemetry filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredList.slice(0, 9).map((person, idx) => (
            <button
              type="button"
              key={person._id || person.id || idx}
              onClick={() => setSelectedPerson(person)}
              className="surface-card-interactive p-4 text-left flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-base font-bold flex items-center justify-center shrink-0">
                      {(person.name || 'M').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-serif-editorial text-lg text-[#F5EFE6] truncate leading-snug">
                        {person.name}
                      </h4>
                      <p className="text-xs text-[#827A6E] truncate">
                        {isStudentFilter
                          ? `${person.department || 'Campus'} · Batch ${person.batch || '2025'}`
                          : person.designation || person.role || 'Alumni Fellow'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border shrink-0 ${
                      badgeStyles[activeFilter] || badgeStyles.activeAlumni
                    }`}
                  >
                    {person.status || 'Active'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-[#B8AFA2]">
                  {!isStudentFilter && person.company && (
                    <div className="flex items-center gap-1.5 truncate">
                      <Building2 className="w-3.5 h-3.5 text-[#C9A46B] shrink-0" />
                      <span className="truncate font-medium text-[#F5EFE6]">{person.company}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-[#827A6E] shrink-0" />
                    <span className="truncate">{person.email}</span>
                  </div>
                  {person.location && (
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#827A6E] shrink-0" />
                      <span className="truncate">{person.location}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#C9A46B]/12 flex items-center justify-between text-[11px] font-medium text-[#E2C899]">
                <span className="font-mono-data">
                  {person.branch || person.department || 'General'} ·{' '}
                  {person.batch || person.graduationYear || 'Cohort'}
                </span>
                <span className="inline-flex items-center gap-0.5">
                  Inspect <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedPerson && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-md w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-lg font-bold flex items-center justify-center">
                  {(selectedPerson.name || 'M').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                    {selectedPerson.name}
                  </h3>
                  <p className="text-xs text-[#827A6E]">
                    {selectedPerson.designation ||
                      selectedPerson.role ||
                      selectedPerson.department ||
                      'Fellow'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPerson(null)}
                className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] hover:bg-[#1E1B18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs bg-[#0E0D0B] p-3.5 rounded-xl border border-[#C9A46B]/16">
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#827A6E]">Email</dt>
                <dd className="font-medium text-[#F5EFE6] truncate mt-0.5">{selectedPerson.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#827A6E]">Department</dt>
                <dd className="font-medium text-[#F5EFE6] mt-0.5">
                  {selectedPerson.branch || selectedPerson.department || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#827A6E]">Batch</dt>
                <dd className="font-mono-data font-medium text-[#E2C899] mt-0.5">
                  {selectedPerson.batch || selectedPerson.graduationYear || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#827A6E]">
                  {selectedPerson.company ? 'Organization' : 'GPA'}
                </dt>
                <dd className="font-medium text-[#F5EFE6] mt-0.5">
                  {selectedPerson.company || selectedPerson.gpa || '—'}
                </dd>
              </div>
            </dl>

            {Array.isArray(selectedPerson.skills) && selectedPerson.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedPerson.skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1D1A16] border border-[#C9A46B]/22 text-[11px] font-medium text-[#E2C899]"
                  >
                    <Star className="w-3 h-3 text-[#C9A46B]" />
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-[#C9A46B]/14">
              <button
                type="button"
                onClick={() => setSelectedPerson(null)}
                className="liquid-glass-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
