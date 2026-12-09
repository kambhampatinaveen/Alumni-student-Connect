import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  Download,
  Edit2,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorAlert from '../../components/ui/ErrorAlert';
import { addAlumnus, deleteAlumnus, getAlumni, updateAlumnus } from '../../api/managementApi';
import { sanitizePhoneInput, validatePhoneNumber } from '../../lib/validation';

export default function ManageAlumni({ onBack, onToggleSidebar }) {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [search, setSearch] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlumnus, setEditingAlumnus] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    pin: '',
    rollNumber: '',
    branch: 'AID',
    college: 'KIET',
    company: '',
    role: '',
    ctc: '4.0 LPA',
    batch: '2024',
    status: 'ACTIVE',
  });

  const fetchAlumni = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await getAlumni();
      setAlumni(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load alumni:', err);
      setApiError('Could not connect to server. Verify backend & MongoDB status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumni();
  }, []);

  const filteredAlumni = alumni.filter((item) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      [item.name, item.email, item.rollNumber, item.company, item.phone].some((v) =>
        String(v || '').toLowerCase().includes(q)
      );
    const matchesCollege = collegeFilter === 'all' || item.college === collegeFilter;
    const matchesBranch = branchFilter === 'all' || item.branch === branchFilter;
    return matchesSearch && matchesCollege && matchesBranch;
  });

  const handleOpenAdd = () => {
    setEditingAlumnus(null);
    setModalError('');
    setFormData({
      name: '',
      email: '',
      phone: '',
      pin: '',
      rollNumber: '',
      branch: 'AID',
      college: 'KIET',
      company: '',
      role: '',
      ctc: '4.0 LPA',
      batch: '2024',
      status: 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingAlumnus(item);
    setModalError('');
    setFormData({ ...item, pin: '' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!editingAlumnus && (!formData.pin || !String(formData.pin).trim())) {
      setModalError('PIN number is required to create an alumni account.');
      return;
    }
    if (editingAlumnus && formData.pin && String(formData.pin).trim().length < 4) {
      setModalError('Login PIN must be at least 4 digits.');
      return;
    }
    const phoneErr = validatePhoneNumber(formData.phone);
    if (phoneErr) {
      setModalError(phoneErr);
      return;
    }
    try {
      setSubmitting(true);
      if (editingAlumnus) {
        const payload = { ...formData };
        if (!payload.pin || !String(payload.pin).trim()) delete payload.pin;
        await updateAlumnus(editingAlumnus.id || editingAlumnus._id, payload);
      } else {
        await addAlumnus({
          ...formData,
          engagementScore: 85,
          mentorshipsCompleted: 0,
          eventsAttended: 0,
        });
      }
      setIsModalOpen(false);
      await fetchAlumni();
    } catch (err) {
      setModalError(err.response?.data?.error || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteAlumnus(confirmDeleteId);
      setConfirmDeleteId(null);
      await fetchAlumni();
    } catch (err) {
      setApiError(err.response?.data?.error || 'Could not delete alumni record.');
    }
  };

  const toggleStatus = async (id) => {
    const alumnus = alumni.find((a) => (a.id || a._id) === id);
    if (!alumnus) return;
    const active = ['ACTIVE', 'Active', 'Verified'].includes(alumnus.status);
    const newStatus = active ? 'INACTIVE' : 'ACTIVE';
    try {
      await updateAlumnus(id, { status: newStatus });
      setAlumni((prev) =>
        prev.map((a) => ((a.id || a._id) === id ? { ...a, status: newStatus } : a))
      );
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  const exportCSV = () => {
    const headers = 'SNO,Name,Email,Phone,Roll Number,Branch,College,Company,Role,CTC\n';
    const rows = filteredAlumni
      .map(
        (a, i) =>
          `"${i + 1}","${a.name || ''}","${a.email || ''}","${a.phone || ''}","${
            a.rollNumber || ''
          }","${a.branch || ''}","${a.college || ''}","${a.company || ''}","${a.role || ''}","${
            a.ctc || ''
          }"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Alumni_Directory_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Alumni Directory Management"
        subtitle="Manage verified graduates, placement telemetry, and portal access status"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
        onRefresh={fetchAlumni}
        isRefreshing={loading}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
        <div className="surface-card p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, roll number, company..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
              />
            </div>

            <select
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-medium text-[#F5EFE6] cursor-pointer"
            >
              <option value="all">All Campuses</option>
              <option value="KIET">KIET</option>
              <option value="KIEW">KIEW</option>
              <option value="KIEK">KIEK</option>
            </select>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-medium text-[#F5EFE6] cursor-pointer"
            >
              <option value="all">All Branches</option>
              <option value="AID">AID</option>
              <option value="CSD">CSD</option>
              <option value="CAI">CAI</option>
              <option value="CSM">CSM</option>
              <option value="CSE">CSE</option>
            </select>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[#C9A46B]/24 bg-[#181512] hover:border-[#C9A46B]/50 text-xs font-medium text-[#E2C899] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="liquid-glass-btn inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#E2C899]" />
              <span>Add Alumnus</span>
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading alumni directory from MongoDB..." />
        ) : apiError ? (
          <ErrorAlert message={apiError} onRetry={fetchAlumni} />
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#C9A46B]/16 bg-[#191613] text-[#827A6E]">
                    <th className="py-3 px-4 uppercase tracking-wider">Alumnus</th>
                    <th className="py-3 px-4 uppercase tracking-wider">Roll / Cohort</th>
                    <th className="py-3 px-4 uppercase tracking-wider">Placement</th>
                    <th className="py-3 px-4 uppercase tracking-wider">Contact</th>
                    <th className="py-3 px-4 uppercase tracking-wider">Status</th>
                    <th className="py-3 px-4 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A46B]/10">
                  {filteredAlumni.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-[#827A6E]">
                        No alumni records match your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredAlumni.map((item) => {
                      const id = item.id || item._id;
                      const isActive = ['ACTIVE', 'Active', 'Verified'].includes(item.status);
                      return (
                        <tr key={id} className="hover:bg-[#1B1815] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-base font-bold flex items-center justify-center shrink-0">
                                {(item.name || 'A').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-semibold text-[#F5EFE6]">{item.name}</div>
                                <div className="text-[11px] text-[#827A6E]">{item.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-mono-data font-semibold text-[#E2C899]">
                              {item.rollNumber || 'N/A'}
                            </div>
                            <div className="text-[11px] text-[#827A6E]">
                              {item.college || 'KIET'} · {item.branch || 'CSE'} ·{' '}
                              {item.batch || '2024'}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-[#F5EFE6] flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-[#C9A46B]" />
                              <span>{item.company || 'Pending'}</span>
                            </div>
                            <div className="text-[11px] text-[#827A6E]">
                              {item.role || item.designation || 'Engineer'}{' '}
                              {item.ctc ? `· ${item.ctc}` : ''}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono-data text-[11px] text-[#B8AFA2]">
                            {item.phone || '—'}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => toggleStatus(id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-semibold uppercase cursor-pointer ${
                                isActive
                                  ? 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30'
                                  : 'bg-[#D48C46]/15 text-[#F0B475] border-[#D48C46]/30'
                              }`}
                            >
                              {isActive ? (
                                <UserCheck className="w-3 h-3" />
                              ) : (
                                <Shield className="w-3 h-3" />
                              )}
                              <span>{item.status || 'ACTIVE'}</span>
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(item)}
                                aria-label={`Edit ${item.name}`}
                                className="p-2 rounded-lg border border-[#C9A46B]/20 bg-[#1B1815] hover:border-[#C9A46B] text-[#E2C899] cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(id)}
                                aria-label={`Delete ${item.name}`}
                                className="p-2 rounded-lg border border-[#C85A5A]/30 bg-[#C85A5A]/12 hover:bg-[#C85A5A]/20 text-[#EE8D8D] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-2xl w-full p-6 border-[#C9A46B]/30 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#C9A46B]/14 pb-3">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                {editingAlumnus ? 'Edit Alumni Record' : 'Register New Alumnus'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <p className="text-xs font-medium text-[#F4B4B4] bg-[#C85A5A]/12 border border-[#C85A5A]/30 p-3 rounded-xl">
                {modalError}
              </p>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Full Name *</label>
                <input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Phone *</label>
                <input
                  required
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: sanitizePhoneInput(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Login PIN {editingAlumnus ? '(leave blank to keep)' : '*'}
                </label>
                <input
                  type="password"
                  value={formData.pin}
                  onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                  placeholder="4+ digits"
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Roll Number</label>
                <input
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-mono-data text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Company</label>
                <input
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Role / Designation
                </label>
                <input
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">CTC</label>
                <input
                  value={formData.ctc}
                  onChange={(e) => setFormData({ ...formData, ctc: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Campus</label>
                <select
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                >
                  <option value="KIET">KIET</option>
                  <option value="KIEW">KIEW</option>
                  <option value="KIEK">KIEK</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Branch</label>
                <select
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                >
                  <option value="AID">AID</option>
                  <option value="CSD">CSD</option>
                  <option value="CAI">CAI</option>
                  <option value="CSM">CSM</option>
                  <option value="CSE">CSE</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-[#C9A46B]/14">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="liquid-glass-btn inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5 text-[#E2C899]" />
                  <span>{submitting ? 'Saving...' : 'Save Record'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-sm w-full p-6 border-[#C85A5A]/35 space-y-4">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Remove Alumni Record?</h3>
            <p className="text-xs text-[#B8AFA2]">
              This removes the alumni directory entry from MongoDB permanently.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 rounded-xl bg-[#C85A5A] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
