import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Save, X } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import api from '../../lib/api';
import { sanitizePhoneInput, validatePhoneNumber } from '../../lib/validation';

export default function EditProfileModal({ isOpen = true, onClose }) {
  const { user, role, setUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    department: '',
    batch: '',
    company: '',
    designation: '',
    location: '',
    bio: '',
    skills: '',
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        department: user.department || (role === 'student' ? 'AID' : 'CSE'),
        batch: user.batch || '',
        company: user.company || '',
        designation: user.designation || user.role || '',
        location: user.location || '',
        bio: user.bio || user.about || '',
        skills: Array.isArray(user.skills) ? user.skills.join(', ') : user.skills || '',
      });
      setError('');
      setSuccess(false);
    }
  }, [user, role, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.phone) {
      const phoneError = validatePhoneNumber(formData.phone);
      if (phoneError) return setError(phoneError);
    }

    if (
      role === 'student' &&
      formData.department &&
      !['AID', 'CSD', 'CSC', 'CSM', 'CAI'].includes(formData.department)
    ) {
      return setError('Student department must be AID, CSD, CSC, CSM, or CAI.');
    }

    setSaving(true);
    try {
      const skillsArray = formData.skills
        ? formData.skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        department: formData.department.trim(),
        batch: formData.batch.trim(),
        company: formData.company.trim(),
        designation: formData.designation.trim(),
        location: formData.location.trim(),
        bio: formData.bio.trim(),
        skills: skillsArray,
      };

      const res = await api.put('/auth/profile', payload);
      const updatedUser = res.data?.user || { ...user, ...payload };
      if (setUser) setUser(updatedUser);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose?.();
      }, 950);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="surface-card max-w-lg w-full p-6 border-[#C9A46B]/30 max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between border-b border-[#C9A46B]/14 pb-3">
          <div>
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
              Edit Fellowship Profile
            </h3>
            <p className="text-xs text-[#827A6E]">Updates persist directly to MongoDB</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] hover:bg-[#1E1B18] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/35 text-xs font-medium text-[#F4B4B4] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-xs font-medium text-[#9FE2BF] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Profile saved successfully.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Full Name</label>
              <input
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Phone</label>
              <input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: sanitizePhoneInput(e.target.value) })
                }
                className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Department</label>
              {role === 'student' ? (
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
              ) : (
                <input
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Batch Year</label>
              <input
                value={formData.batch}
                onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-mono-data text-[#F5EFE6]"
              />
            </div>

            {role === 'alumni' && (
              <>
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
                    Designation
                  </label>
                  <input
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
              Skills (comma-separated)
            </label>
            <input
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              placeholder="React, Node.js, System Design"
              className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Bio</label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full p-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#C9A46B]/14">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="liquid-glass-btn inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 text-[#E2C899]" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
