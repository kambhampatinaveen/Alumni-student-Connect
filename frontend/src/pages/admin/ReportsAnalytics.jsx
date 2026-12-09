import React, { useState } from 'react';
import { CheckCircle2, Download, FileText } from 'lucide-react';
import Header from '../../components/admin/Header';
import { getAlumni, getEvents, getStudents } from '../../api/managementApi';
import { getOverview } from '../../api/analyticsApi';

export default function ReportsAnalytics({ onBack, onToggleSidebar }) {
  const [downloading, setDownloading] = useState(null);
  const [notice, setNotice] = useState('');

  const reports = [
    {
      id: 'REP-01',
      title: 'Institutional Alumni Directory & Placement Census',
      category: 'Alumni',
      fetcher: async () => {
        const res = await getAlumni();
        const rows = res.data?.data || [];
        const headers = 'Name,Email,Phone,Branch,College,Company,Designation,Batch,Status\n';
        const body = rows
          .map(
            (a) =>
              `"${a.name || ''}","${a.email || ''}","${a.phone || ''}","${a.branch || ''}","${
                a.college || ''
              }","${a.company || ''}","${a.designation || a.role || ''}","${a.batch || ''}","${
                a.status || ''
              }"`
          )
          .join('\n');
        return { filename: `Alumni_Census_${Date.now()}.csv`, csv: headers + body };
      },
    },
    {
      id: 'REP-02',
      title: 'Enrolled Scholar Directory & Standing Report',
      category: 'Scholars',
      fetcher: async () => {
        const res = await getStudents();
        const rows = res.data?.data || [];
        const headers = 'Name,Email,RollNumber,Department,Batch,GPA,Status\n';
        const body = rows
          .map(
            (s) =>
              `"${s.name || ''}","${s.email || ''}","${s.rollNumber || ''}","${
                s.department || ''
              }","${s.batch || ''}","${s.gpa || ''}","${s.status || ''}"`
          )
          .join('\n');
        return { filename: `Students_Directory_${Date.now()}.csv`, csv: headers + body };
      },
    },
    {
      id: 'REP-03',
      title: 'Campus Events & Workshop Participation Summary',
      category: 'Events',
      fetcher: async () => {
        const res = await getEvents();
        const rows = res.data?.data || [];
        const headers = 'Title,Type,Mode,Date,Time,Location,Participants,Status\n';
        const body = rows
          .map(
            (e) =>
              `"${e.title || e.name || ''}","${e.type || ''}","${e.mode || ''}","${
                e.date ? new Date(e.date).toLocaleDateString() : ''
              }","${e.time || ''}","${e.location || ''}","${
                e.participantCount ?? (e.participants?.length || 0)
              }","${e.status || ''}"`
          )
          .join('\n');
        return { filename: `Events_Participation_${Date.now()}.csv`, csv: headers + body };
      },
    },
    {
      id: 'REP-04',
      title: 'Executive NAAC / NIRF Platform Engagement Summary',
      category: 'Accreditation',
      fetcher: async () => {
        const res = await getOverview();
        const d = res.data || {};
        const headers = 'Metric,Value\n';
        const body = [
          `Total Alumni,${d.totalAlumni || 0}`,
          `Active Alumni,${d.activeAlumni || 0}`,
          `Inactive Alumni,${d.inactiveAlumni || 0}`,
          `Total Students,${d.totalStudents || 0}`,
          `Active Students,${d.activeStudents || 0}`,
          `Total Events,${d.totalEvents || 0}`,
          `Total Mentorships,${d.totalMentorships || 0}`,
          `Total Referrals,${d.totalReferrals || 0}`,
        ].join('\n');
        return { filename: `Executive_Overview_${Date.now()}.csv`, csv: headers + body };
      },
    },
  ];

  const handleDownload = async (rep) => {
    try {
      setDownloading(rep.id);
      setNotice('');
      const { filename, csv } = await rep.fetcher();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      setNotice(`Generated and downloaded ${filename}`);
    } catch (err) {
      setNotice(err.response?.data?.error || 'Could not generate CSV export.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Reports & Institutional Exports"
        subtitle="Generate live MongoDB CSV datasets for accreditation, placement audits, and analytics"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
        {notice && (
          <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-xs font-medium text-[#9FE2BF] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reports.map((rep) => (
            <div key={rep.id} className="surface-card p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#C9A46B]/15 text-[#E2C899] border border-[#C9A46B]/25">
                    {rep.category}
                  </span>
                  <span className="font-mono-data text-[11px] text-[#827A6E]">{rep.id}</span>
                </div>
                <div className="flex items-start gap-3 pt-1">
                  <FileText className="w-5 h-5 text-[#C9A46B] shrink-0 mt-0.5" />
                  <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">{rep.title}</h3>
                </div>
              </div>

              <button
                type="button"
                disabled={downloading === rep.id}
                onClick={() => handleDownload(rep)}
                className="liquid-glass-btn inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-[#E2C899]" />
                <span>{downloading === rep.id ? 'Generating CSV...' : 'Export Live CSV'}</span>
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
