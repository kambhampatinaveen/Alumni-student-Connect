import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CalendarCheck,
  Filter,
  GraduationCap,
  Search,
  Users,
  X,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import SummaryCards from '../../components/admin/SummaryCards';
import AlumniCardsGrid from '../../components/admin/AlumniCardsGrid';
import IndustryPieChart from '../../components/admin/charts/IndustryPieChart';
import EventAreaChart from '../../components/admin/charts/EventAreaChart';
import MentorshipDomainBarChart from '../../components/admin/charts/MentorshipDomainBarChart';
import EngagedAlumniTable from '../../components/admin/EngagedAlumniTable';
import Interactive3DNetwork from '../../components/visualizations/Interactive3DNetwork';
import Telemetry3DPrism from '../../components/visualizations/Telemetry3DPrism';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorAlert from '../../components/ui/ErrorAlert';
import { getAlumni, getStudents } from '../../api/managementApi';
import {
  getByDepartment,
  getByIndustry,
  getEventParticipation,
  getMentorshipDomains,
  getOverview,
} from '../../api/analyticsApi';

export default function AdminDashboard({ onToggleSidebar, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [activeFilter, setActiveFilter] = useState('activeAlumni');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState('8m');
  const [department, setDepartment] = useState('all');
  const [selected3DNodeId, setSelected3DNodeId] = useState(null);

  const [overview, setOverview] = useState(null);
  const [liveAlumni, setLiveAlumni] = useState([]);
  const [liveStudents, setLiveStudents] = useState([]);
  const [industryData, setIndustryData] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [mentorshipDomains, setMentorshipDomains] = useState([]);
  const [eventParticipation, setEventParticipation] = useState([]);

  const fetchAllAnalytics = async (isRefetch = false) => {
    if (isRefetch) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [
        overviewRes,
        industryRes,
        deptRes,
        domainsRes,
        eventsRes,
        alumniRes,
        studentsRes,
      ] = await Promise.all([
        getOverview({ timeframe, department }),
        getByIndustry(),
        getByDepartment(),
        getMentorshipDomains(),
        getEventParticipation(),
        getAlumni(),
        getStudents(),
      ]);

      setOverview(overviewRes.data);
      setIndustryData(industryRes.data);
      setDepartmentData(Array.isArray(deptRes.data) ? deptRes.data : []);
      setMentorshipDomains(domainsRes.data);
      setEventParticipation(eventsRes.data);
      setLiveAlumni(alumniRes.data?.data || alumniRes.data || []);
      setLiveStudents(studentsRes.data?.data || studentsRes.data || []);
    } catch (err) {
      console.error('Failed to load analytics:', err);
      setError(err.response?.data?.error || 'Could not load live analytics from backend.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllAnalytics();
  }, [timeframe, department]);

  const admin3DTopology = useMemo(() => {
    const nodes = [
      {
        id: 'campus-admin',
        label: 'Institution Command',
        type: 'hub',
        isCenter: true,
        badge: 'HUB',
        meta: `${overview?.totalAlumni || liveAlumni.length} Alumni · ${
          overview?.totalStudents || liveStudents.length
        } Scholars`,
      },
    ];
    const edges = [];

    const deptNames = Array.from(
      new Set([
        ...departmentData.map((d) => d.department).filter(Boolean),
        'CSE',
        'AID',
        'CSD',
        'IT',
      ])
    ).slice(0, 6);

    deptNames.forEach((deptName) => {
      const dId = `dept-${deptName}`;
      const match = departmentData.find((d) => d.department === deptName);
      nodes.push({
        id: dId,
        label: deptName,
        type: 'department',
        badge: 'DEPT',
        radius: 1.18,
        meta: `${match?.count || 0} alumni mapped to ${deptName} (click to filter)`,
        filterDept: deptName,
      });
      edges.push({ source: 'campus-admin', target: dId });
    });

    liveAlumni.slice(0, 6).forEach((alm, idx) => {
      const aId = `alm-${alm._id || idx}`;
      const deptKey = alm.branch || alm.department || 'CSE';
      const parentDept = nodes.find((n) => n.id === `dept-${deptKey}`)
        ? `dept-${deptKey}`
        : 'campus-admin';
      nodes.push({
        id: aId,
        label: alm.name || 'Alumnus',
        type: 'alumni',
        badge: alm.company || 'ALUMNI',
        meta: `${alm.role || alm.designation || 'Fellow'} · ${alm.company || 'Partner'} · ${deptKey}`,
        searchKey: alm.name,
      });
      edges.push({ source: parentDept, target: aId });
    });

    liveStudents.slice(0, 4).forEach((stu, idx) => {
      const sId = `stu-${stu._id || idx}`;
      const deptKey = stu.department || 'AID';
      const parentDept = nodes.find((n) => n.id === `dept-${deptKey}`)
        ? `dept-${deptKey}`
        : 'campus-admin';
      nodes.push({
        id: sId,
        label: stu.name || 'Scholar',
        type: 'student',
        badge: 'SCHOLAR',
        meta: `${deptKey} · Batch ${stu.batch || '2025'}`,
        searchKey: stu.name,
      });
      edges.push({ source: parentDept, target: sId });
    });

    return { nodes, edges };
  }, [overview, departmentData, liveAlumni, liveStudents]);

  const prismData = useMemo(() => {
    if (departmentData.length > 0) {
      return departmentData.map((d) => ({
        key: d.department,
        label: d.department,
        value: d.count || 0,
      }));
    }
    return [
      { key: 'Alumni', label: 'Alumni', value: overview?.totalAlumni || liveAlumni.length },
      { key: 'Students', label: 'Scholars', value: overview?.totalStudents || liveStudents.length },
      { key: 'Events', label: 'Events', value: overview?.totalEvents || 0 },
      { key: 'Mentorships', label: 'Mentors', value: overview?.totalMentorships || 0 },
      { key: 'Referrals', label: 'Referrals', value: overview?.totalReferrals || 0 },
    ];
  }, [departmentData, overview, liveAlumni.length, liveStudents.length]);

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Command Analytics & Governance"
        subtitle="Institutional telemetry, Three.js cohort topology & directory controls"
        onRefresh={() => fetchAllAnalytics(true)}
        isRefreshing={refreshing}
        onToggleSidebar={onToggleSidebar}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
        {onNavigate && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { tab: 'alumni', label: 'Alumni Directory', icon: Users },
              { tab: 'students', label: 'Scholar Directory', icon: GraduationCap },
              { tab: 'manage-events', label: 'Campus Events', icon: CalendarCheck },
              { tab: 'referrals', label: 'Referral Ledger', icon: Briefcase },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="surface-card-interactive p-3.5 flex items-center gap-3 text-left cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/30 text-[#C9A46B] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="font-serif-editorial text-lg text-[#F5EFE6] truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Filter & Timeframe Bar */}
        <div className="surface-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[#B8AFA2] shrink-0">
            <Filter className="w-4 h-4 text-[#C9A46B]" aria-hidden="true" />
            <span>Telemetry Controls</span>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search fellows or scholars by name, company, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-8 bg-[#1B1815] border border-[#C9A46B]/20 rounded-xl text-xs text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 bg-[#1B1815] p-1 rounded-xl border border-[#C9A46B]/20">
              <Calendar className="w-3.5 h-3.5 text-[#827A6E] ml-1.5 mr-1" aria-hidden="true" />
              {[
                { id: '3m', label: '3M' },
                { id: '6m', label: '6M' },
                { id: '8m', label: 'Academic Year' },
              ].map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTimeframe(tf.id)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    timeframe === tf.id
                      ? 'bg-[#C9A46B] text-[#0D0C0B]'
                      : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>

            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              aria-label="Filter by department"
              className="h-9 bg-[#1B1815] text-[#F5EFE6] border border-[#C9A46B]/22 text-xs rounded-xl px-3 font-medium focus:outline-none focus:border-[#C9A46B] cursor-pointer"
            >
              <option value="all">All Departments</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="AID">AID</option>
              <option value="CSD">CSD</option>
              <option value="CAI">CAI</option>
              <option value="CSM">CSM</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Synchronizing institutional metrics..." />
        ) : error ? (
          <ErrorAlert message={error} onRetry={() => fetchAllAnalytics()} />
        ) : (
          <>
            <SummaryCards
              data={overview || {}}
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
            />

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7">
                <Interactive3DNetwork
                  nodes={admin3DTopology.nodes}
                  edges={admin3DTopology.edges}
                  title="3D Institutional Cohort Topology"
                  subtitle="Click any department node to filter analytics or inspect a member"
                  height={340}
                  selectedNodeId={selected3DNodeId}
                  onSelectNode={(node) => {
                    setSelected3DNodeId(node.id);
                    if (node.filterDept) setDepartment(node.filterDept);
                    else if (node.searchKey) setSearchQuery(node.searchKey);
                  }}
                />
              </div>

              <div className="xl:col-span-5">
                <Telemetry3DPrism
                  data={prismData}
                  title="3D Cohort Distribution"
                  subtitle="Interactive Three.js isometric volume telemetry"
                  valueLabel="Members"
                  selectedKey={department !== 'all' ? department : null}
                  onSelectBar={(bar) => {
                    if (['AID', 'CSD', 'CAI', 'CSM', 'CSE', 'IT'].includes(bar.label)) {
                      setDepartment(bar.label);
                    }
                  }}
                  height={340}
                />
              </div>
            </div>

            <AlumniCardsGrid
              alumniList={liveAlumni}
              studentList={liveStudents}
              activeFilter={activeFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <IndustryPieChart data={industryData} />
              <EventAreaChart data={eventParticipation} />
              <MentorshipDomainBarChart data={mentorshipDomains} />
            </div>

            <EngagedAlumniTable alumni={overview?.topEngagedAlumni || []} />
          </>
        )}
      </main>
    </div>
  );
}
