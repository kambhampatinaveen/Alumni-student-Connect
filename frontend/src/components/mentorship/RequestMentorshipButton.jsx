import React, { useEffect, useState } from 'react';
import { GraduationCap, PlusCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { requestMentorship } from '../../api/mentorshipApi';
import { getAlumni } from '../../api/alumniApi';

export default function RequestMentorshipButton({ alumniId: initialAlumniId, onSuccess }) {
  const [open, setOpen] = useState(false);
  const [alumniList, setAlumniList] = useState([]);
  const [selectedAlumniId, setSelectedAlumniId] = useState(initialAlumniId || '');
  const [domain, setDomain] = useState('Placements');
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const domains = [
    'Placements',
    'Higher Studies',
    'Software Development',
    'Career Guidance',
    'Entrepreneurship',
  ];

  useEffect(() => {
    if (open && !initialAlumniId) {
      async function loadMentors() {
        try {
          const res = await getAlumni();
          const list = res.data?.data?.items || res.data?.data || [];
          const normalized = Array.isArray(list) ? list : [];
          setAlumniList(normalized);
          if (normalized.length > 0 && !selectedAlumniId) {
            setSelectedAlumniId(
              normalized[0].userId?._id || normalized[0].userId || normalized[0]._id
            );
          }
        } catch (err) {
          console.error('Failed to load mentors list', err);
        }
      }
      loadMentors();
    }
  }, [open, initialAlumniId, selectedAlumniId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const targetAlumniId = initialAlumniId || selectedAlumniId;
    if (!targetAlumniId) return setError('Please select an alumni fellow.');
    if (!goal.trim()) return setError('Please describe your mentorship goal.');

    try {
      setLoading(true);
      await requestMentorship({
        alumniId: targetAlumniId,
        domain,
        goal: goal.trim(),
      });
      setSuccess('Mentorship request sent successfully!');
      window.dispatchEvent(new CustomEvent('refresh-notifications'));
      setTimeout(() => {
        setOpen(false);
        setGoal('');
        setSuccess('');
        onSuccess?.();
      }, 950);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Could not send mentorship request.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
      >
        <PlusCircle className="w-4 h-4 text-[#E2C899]" />
        <span>Request Mentorship</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#C9A46B]" />
            <span>Request 1-on-1 Mentorship</span>
          </DialogTitle>
          <DialogDescription>
            Connect with an alumni fellow for structured career guidance and interview preparation.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <DialogContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert variant="success">
                <AlertDescription>{success}</AlertDescription>
              </Alert>
            )}

            {!initialAlumniId && (
              <div>
                <Label className="mb-1.5 block">Select Alumni Fellow</Label>
                <Select
                  value={selectedAlumniId}
                  onChange={(e) => setSelectedAlumniId(e.target.value)}
                >
                  {alumniList.map((a) => {
                    const val = a.userId?._id || a.userId || a._id;
                    return (
                      <option key={val} value={val}>
                        {a.name} — {a.company || a.department || 'Alumnus'}
                      </option>
                    );
                  })}
                </Select>
              </div>
            )}

            <div>
              <Label className="mb-1.5 block">Mentorship Track</Label>
              <Select value={domain} onChange={(e) => setDomain(e.target.value)}>
                {domains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label className="mb-1.5 block">Your Goal / Focus Area</Label>
              <Input
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. System design mock interview & resume review"
                required
              />
            </div>
          </DialogContent>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Request'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
