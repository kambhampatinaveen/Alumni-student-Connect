const MentorClass = require('../models/MentorClass');
const Mentorship = require('../models/Mentorship');
const { createNotification } = require('../utils/notificationHelper');

function formatMentorClass(cls) {
  const obj = cls.toJSON ? cls.toJSON() : { ...cls };
  const creator = obj.createdBy && typeof obj.createdBy === 'object' ? obj.createdBy : null;
  obj.alumniName = obj.creatorName || creator?.name || 'Alumni Mentor';
  obj.alumniEmail = creator?.email || '';
  return obj;
}

async function getMentorClasses(req, res) {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query = { $or: [{ targetType: 'all' }, { studentIds: req.user.id }] };
    } else if (req.user.role === 'alumni') {
      query = { createdBy: req.user.id };
    }

    const list = await MentorClass.find(query)
      .populate('createdBy', 'name email avatar')
      .sort({ date: 1 });
    const formatted = list.map(formatMentorClass);
    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch mentor classes' });
  }
}

async function createMentorClass(req, res) {
  if (req.user.role === 'student') {
    return res.status(403).json({ error: 'Only alumni mentors or administrators can create mentor classes.' });
  }

  try {
    const {
      title,
      description,
      date,
      time,
      meetingLink,
      targetType,
      selectedStudents,
      studentIds,
      studentNames
    } = req.body;

    if (!title || !date) {
      return res.status(400).json({ error: 'Title and date are required.' });
    }

    // Date validation: no past dates
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const classDate = new Date(date);

    if (isNaN(classDate.getTime()) || classDate < todayStart) {
      return res.status(400).json({ error: 'Mentor class date cannot be in the past. Please select today or a future date.' });
    }

    const resolvedIds = Array.isArray(studentIds)
      ? studentIds
      : (Array.isArray(selectedStudents) ? selectedStudents : []);

    const mentorClass = await MentorClass.create({
      title: title.trim(),
      description: description || '',
      date: classDate,
      time: time || '10:00 AM',
      meetingLink: (meetingLink || '').trim(),
      createdBy: req.user.id,
      creatorName: req.user.name || 'Mentor',
      targetType: targetType === 'select' ? 'select' : 'all',
      studentIds: resolvedIds,
      studentNames: Array.isArray(studentNames) ? studentNames : []
    });

    // Notify target students
    try {
      let notifyIds = resolvedIds;
      if (mentorClass.targetType === 'all' && notifyIds.length === 0) {
        const activeMentorships = await Mentorship.find({
          alumniId: req.user.id,
          status: { $in: ['active', 'accepted'] }
        }).select('studentId');
        notifyIds = activeMentorships.map(m => m.studentId);
      }
      for (const sid of notifyIds) {
        await createNotification({
          recipient: sid,
          recipientRole: 'student',
          type: 'session',
          title: 'New Mentor Class Scheduled',
          message: `${req.user.name || 'Your mentor'} scheduled "${mentorClass.title}".`,
          relatedId: mentorClass._id,
          relatedType: 'MentorClass',
          metadata: { mentorClassId: mentorClass._id, alumniName: req.user.name }
        });
      }
    } catch (notifyErr) {
      console.warn('MentorClass notification error:', notifyErr.message);
    }

    const populated = await MentorClass.findById(mentorClass._id).populate('createdBy', 'name email avatar');
    res.status(201).json({ success: true, data: formatMentorClass(populated) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  getMentorClasses,
  createMentorClass
};
