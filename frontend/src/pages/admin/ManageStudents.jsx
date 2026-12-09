import React, { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Edit2,
  GraduationCap,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorAlert from '../../components/ui/ErrorAlert';
import EmptyState from '../../components/ui/EmptyState';
import { addStudent, deleteStudent, getStudents, updateStudent } from '../../api/studentApi';
import { sanitizePhoneInput, validatePhoneNumber } from '../../lib/validation';

export default function ManageStudents({ onBack, onToggleSidebar }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [modalError, setModalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'AID',
    batch: '2025',
    gpa: '3.8',
    pin: '',
    status: 'ACTIVE',
  });

  const loadStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getStudents();
      setStudents(res.data?.data || res.data || []);
    } catch (err) {
      console.error('Failed to load students:', err);
      setError('Unable to load student records from backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setModalError('');
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: 'AID',
      batch: '2025',
      gpa: '3.8',
      pin: '',
      status: 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setModalError('');
    setFormData({
      name: student.name || '',
      email: student.email || '',
      phone: student.phone || '',
      department: student.department || 'AID',
      batch: student.batch || '2025',
      gpa: student.gpa || '',
      pin: '',
      status: student.status || 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!formData.name.trim()) return setModalError('Student Name is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return setModalError('Please enter a valid email address.');
    }
    const phoneErr = validatePhoneNumber(formData.phone);
    if (phoneErr) return setModalError(phoneErr);

    if (!editingStudent && (!formData.pin || String(formData.pin).trim().length < 4)) {
      return setModalError('Login PIN must be at least 4 digits.');
    }
    if (editingStudent && formData.pin && String(formData.pin).trim().length < 4) {
      return setModalError('Login PIN must be at least 4 digits.');
    }

    const allowedDepts = ['AID', 'CSD', 'CSC', 'CSM', 'CAI'];
    if (!allowedDepts.includes(formData.department)) {
      return setModalError('Department must be AID, CSD, CSC, CSM, or CAI.');
    }

    const gpa = Number(formData.gpa);
    if (!Number.isFinite(gpa) || gpa < 0 || gpa > 10) {
      return setModalError('GPA must be between 0 and 10.');
    }

    try {
      setSubmitting(true);
      if (editingStudent) {
        const studentId = editingStudent.id || editingStudent._id;
        const payload = { ...formData };
        if (!payload.pin) delete payload.pin;
        await updateStudent(studentId, payload);
        setSuccessMessage('Scholar details updated.');
      } else {
        await addStudent(formData);
        setSuccessMessage('Scholar registered successfully.');
      }
      setIsModalOpen(false);
      await loadStudents();
    } catch (err) {
      setModalError(err.response?.data?.error || err.message || 'Unable to save scholar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteStudent(confirmDeleteId);
      setConfirmDeleteId(null);
      await loadStudents();
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to delete scholar.');
    }
  };

  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      [s.name, s.email, s.rollNumber, s.department].some((v) =>
        String(v || '').toLowerCase().includes(q)
      );
    const matchesDept = deptFilter === 'all' || s.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const exportCSV = () => {
    const headers = 'Name,Email,Phone,Department,Batch,GPA,Status\n';
    const rows = filteredStudents
      .map(
        (s) =>
          `"${s.name || ''}","${s.email || ''}","${s.phone || ''}","${s.department || ''}","${
            s.batch || ''
          }","${s.gpa || ''}","${s.status || ''}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Students_Directory_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Scholar Directory Management"
        subtitle="Manage enrolled student cohorts, GPA records, and portal credentials"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
        onRefresh={loadStudents}
        isRefreshing={loading}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
        {successMessage && (
          <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-xs font-medium text-[#9FE2BF] flex items-center justify-between">
            <span>{successMessage}</span>
            <button type="button" onClick={() => setSuccessMessage('')} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="surface-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search scholar name, email, department..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-medium text-[#F5EFE6] cursor-pointer"
            >
              <option value="all">All Departments</option>
              <option value="AID">AID</option>
              <option value="CSD">CSD</option>
              <option value="CSC">CSC</option>
              <option value="CSM">CSM</option>
              <option value="CAI">CAI</option>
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
              <span>Add Scholar</span>
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading scholar records from MongoDB..." />
        ) : error ? (
          <ErrorAlert message={error} onRetry={loadStudents} />
        ) : filteredStudents.length === 0 ? (
          <EmptyState
            title="No Matching Scholars"
            description="Try clearing the search query or register a new scholar profile."
          />
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#C9A46B]/16 bg-[#191613] text-[#827A6E]">
                    <th className="py-3 px-4 uppercase tracking-wider">Scholar</th>
                    <th className="py-3 px-4 uppercase tracking-wider">Department &amp; Batch</th>
                    <th className="py-3 px-4 uppercase tracking-wider">GPA</th>
                    <th className="py-3 px-4 uppercase tracking-wider">Contact</th>
                    <th className="py-3 px-4 uppercase tracking-wider">Status</th>
                    <th className="py-3 px-4 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A46B]/10">
                  {filteredStudents.map((stu) => {
                    const id = stu.id || stu._id;
                    return (
                      <tr key={id} className="hover:bg-[#1B1815] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-[#1D1A16] border border-[#C9A46B]/28 text-[#C9A46B] flex items-center justify-center shrink-0">
                              <GraduationCap className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-semibold text-[#F5EFE6]">{stu.name}</div>
                              <div className="text-[11px] text-[#827A6E]">{stu.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-mono-data font-semibold text-[#E2C899]">
                            {stu.department || 'AID'}
                          </div>
                          <div className="text-[11px] text-[#827A6E]">
                            Batch {stu.batch || '2025'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono-data font-semibold text-[#F5EFE6]">
                          {stu.gpa ?? '—'}
                        </td>
                        <td className="py-3.5 px-4 font-mono-data text-[11px] text-[#B8AFA2]">
                          {stu.phone || '—'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold uppercase ${
                              String(stu.status || 'ACTIVE').toUpperCase() === 'INACTIVE'
                                ? 'bg-[#D48C46]/15 text-[#F0B475] border-[#D48C46]/30'
                                : 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30'
                            }`}
                          >
                            {stu.status || 'ACTIVE'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(stu)}
                              aria-label={`Edit ${stu.name}`}
                              className="p-2 rounded-lg border border-[#C9A46B]/20 bg-[#1B1815] hover:border-[#C9A46B] text-[#E2C899] cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(id)}
                              aria-label={`Delete ${stu.name}`}
                              className="p-2 rounded-lg border border-[#C85A5A]/30 bg-[#C85A5A]/12 hover:bg-[#C85A5A]/20 text-[#EE8D8D] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
          <div className="surface-card max-w-lg w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-center justify-between border-b border-[#C9A46B]/14 pb-3">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                {editingStudent ? 'Edit Scholar Record' : 'Register New Scholar'}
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
                  PIN {editingStudent ? '(optional)' : '*'}
                </label>
                <input
                  type="password"
                  value={formData.pin}
                  onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                >
                  <option value="AID">AID</option>
                  <option value="CSD">CSD</option>
                  <option value="CSC">CSC</option>
                  <option value="CSM">CSM</option>
                  <option value="CAI">CAI</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Batch Year</label>
                <input
                  value={formData.batch}
                  onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-mono-data text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">GPA</label>
                <input
                  value={formData.gpa}
                  onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-mono-data text-[#F5EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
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
                  <span>{submitting ? 'Saving...' : 'Save Scholar'}</span>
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
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Remove Scholar Record?</h3>
            <p className="text-xs text-[#B8AFA2]">
              This removes the scholar directory record permanently from MongoDB.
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
