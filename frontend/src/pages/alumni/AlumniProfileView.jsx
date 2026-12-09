import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, GraduationCap, MapPin, Plus, Save, X } from 'lucide-react';
import Header from '../../components/admin/Header';
import { useAuth } from '../../lib/auth';
import api from '../../lib/api';

export default function AlumniProfileView({ onBack, onToggleSidebar }) {
  const { user, setUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [newSkill, setNewSkill] = useState('');

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    company: user?.company || '',
    designation: user?.designation || '',
    department: user?.department || 'Computer Science',
    batch: user?.batch || '2023',
    location: user?.location || '',
    about: user?.bio || user?.about || '',
    mentorshipDomain: user?.mentorshipDomain || 'Software Development & Placement',
    skills:
      Array.isArray(user?.skills) && user.skills.length > 0
        ? user.skills
        : ['System Design', 'Interview Prep', 'Career Guidance'],
    openForMentorship: user?.engagementPreferences?.openForMentorship !== false,
    openForReferrals: user?.engagementPreferences?.openForReferrals !== false,
    openForMockInterviews: user?.engagementPreferences?.openForMockInterviews !== false,
    openForGuestLectures: Boolean(user?.engagementPreferences?.openForGuestLectures),
    linkedin: user?.linkedin || '',
    github: user?.github || '',
  });

  useEffect(() => {
    if (user) {
      setProfile((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        company: user.company || '',
        designation: user.designation || '',
        department: user.department || 'Computer Science',
        batch: user.batch || '2023',
        location: user.location || '',
        about: user.bio || user.about || '',
        mentorshipDomain: user.mentorshipDomain || prev.mentorshipDomain,
        skills: Array.isArray(user.skills) && user.skills.length > 0 ? user.skills : prev.skills,
        openForMentorship: user.engagementPreferences?.openForMentorship !== false,
        openForReferrals: user.engagementPreferences?.openForReferrals !== false,
        openForMockInterviews: user.engagementPreferences?.openForMockInterviews !== false,
        openForGuestLectures: Boolean(user.engagementPreferences?.openForGuestLectures),
        linkedin: user.linkedin || '',
        github: user.github || '',
      }));
    }
  }, [user]);

  const handleAddSkill = (e) => {
    e.preventDefault();
    const cleaned = newSkill.trim();
    if (cleaned && !profile.skills.includes(cleaned)) {
      setProfile((prev) => ({ ...prev, skills: [...prev.skills, cleaned] }));
      setNewSkill('');
      setSaved(false);
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSaved(false);

      const payload = {
        name: profile.name.trim(),
        company: profile.company.trim(),
        designation: profile.designation.trim(),
        department: profile.department.trim(),
        batch: profile.batch.trim(),
        location: profile.location.trim(),
        bio: profile.about.trim(),
        about: profile.about.trim(),
        mentorshipDomain: profile.mentorshipDomain.trim(),
        skills: profile.skills,
        linkedin: profile.linkedin.trim(),
        github: profile.github.trim(),
        availability: profile.openForMentorship ? 'Available for Mentorship' : 'Unavailable',
        engagementPreferences: {
          openForMentorship: profile.openForMentorship,
          openForReferrals: profile.openForReferrals,
          openForMockInterviews: profile.openForMockInterviews,
          openForGuestLectures: profile.openForGuestLectures,
        },
      };

      const res = await api.put('/auth/profile', payload);
      if (res.data?.user && setUser) setUser(res.data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Alumni Profile & Availability"
        subtitle="Configure mentorship visibility, skills, and institutional profile fields"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-xl font-bold flex items-center justify-center">
              {(profile.name || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">
                {profile.name || 'Alumni Fellow Profile'}
              </h2>
              <p className="text-xs text-[#827A6E] flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5 text-[#C9A46B]" />
                <span>{profile.department}</span>
                {profile.location && (
                  <>
                    <span>·</span>
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{profile.location}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="liquid-glass-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-[#E2C899]" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/30 text-[#F4B4B4] text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {saved && (
          <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-[#9FE2BF] text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Profile and mentorship availability synchronized to MongoDB.</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6] border-b border-[#C9A46B]/14 pb-3">
              Professional &amp; Academic Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Email</label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/14 bg-[#12100E] text-sm text-[#827A6E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Company</label>
                <input
                  type="text"
                  value={profile.company}
                  onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                  placeholder="e.g. Google, Microsoft"
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Designation</label>
                <input
                  type="text"
                  value={profile.designation}
                  onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Department</label>
                <input
                  type="text"
                  value={profile.department}
                  onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Batch Year</label>
                <input
                  type="text"
                  value={profile.batch}
                  onChange={(e) => setProfile({ ...profile, batch: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm font-mono-data text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  City / Location
                </label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  placeholder="Bengaluru / Remote"
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Mentorship Track
                </label>
                <input
                  type="text"
                  value={profile.mentorshipDomain}
                  onChange={(e) => setProfile({ ...profile, mentorshipDomain: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Mentor Bio</label>
              <textarea
                rows={3}
                value={profile.about}
                onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                placeholder="Share what topics you advise scholars on..."
                className="w-full p-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="surface-card p-6 space-y-4">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6] border-b border-[#C9A46B]/14 pb-3">
                Skills &amp; Expertise Tags
              </h3>

              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add skill (e.g. Kubernetes)"
                  className="flex-1 h-9 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 h-9 rounded-xl bg-[#C9A46B] text-[#0D0C0B] text-xs font-semibold hover:bg-[#D8B782] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </form>

              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1D1A16] border border-[#C9A46B]/22 text-xs font-medium text-[#E2C899]"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="text-[#827A6E] hover:text-[#EE8D8D] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="surface-card p-6 space-y-3">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6] border-b border-[#C9A46B]/14 pb-3">
                Engagement Preferences
              </h3>

              {[
                { key: 'openForMentorship', label: 'Available for 1-on-1 Scholar Mentorship' },
                { key: 'openForReferrals', label: 'Open to Job & Internship Referrals' },
                { key: 'openForMockInterviews', label: 'Available for Mock Technical Interviews' },
                { key: 'openForGuestLectures', label: 'Interested in Campus Guest Symposia' },
              ].map((pref) => (
                <label
                  key={pref.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#C9A46B]/16 bg-[#181512] hover:border-[#C9A46B]/35 cursor-pointer"
                >
                  <span className="text-xs font-medium text-[#D5CCC0]">{pref.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(profile[pref.key])}
                    onChange={() =>
                      setProfile((prev) => ({ ...prev, [pref.key]: !prev[pref.key] }))
                    }
                    className="w-4 h-4 accent-[#C9A46B] cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
