import React, { useState, useEffect } from 'react';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Sparkles,
  MapPin,
  User,
  FlaskConical,
  BookOpen,
  X,
  Bell,
  CheckCircle2
} from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const TimetablePage = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDay, setSelectedDay] = useState(() => {
    const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday...
    return DAYS[todayIndex === 0 ? 6 : todayIndex - 1];
  });

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [subjectName, setSubjectName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [isLab, setIsLab] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/timetable');
      setSlots(res.data);
    } catch (err) {
      console.error("Failed to load timetable", err);
      setError("Failed to fetch timetable schedule.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, []);

  const handleSeedAIML = async () => {
    try {
      setLoading(true);
      await api.post('/timetable/seed-sample');
      await fetchTimetable();
    } catch (err) {
      setError("Failed to seed sample schedule.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    if (!subjectName || !startTime || !endTime) return;

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        day_of_week: selectedDay,
        start_time: startTime,
        end_time: endTime,
        subject_name: subjectName.trim(),
        room_number: roomNumber.trim() || null,
        teacher_name: teacherName.trim() || null,
        is_lab: isLab,
      };

      const res = await api.post('/timetable', payload);
      setSlots([...slots, res.data]);
      setSubjectName('');
      setRoomNumber('');
      setTeacherName('');
      setIsLab(false);
      setModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to add timetable slot.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSlot = async (id) => {
    if (!window.confirm("Remove this class from your timetable?")) return;
    try {
      await api.delete(`/timetable/${id}`);
      setSlots(slots.filter((s) => s.id !== id));
    } catch (err) {
      alert("Failed to delete slot.");
    }
  };

  const daySlots = slots
    .filter((s) => s.day_of_week === selectedDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  // Determine current active class
  const now = new Date();
  const currentDayName = DAYS[now.getDay() === 0 ? 6 : now.getDay() - 1];
  const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const currentClass = slots.find(
    (s) =>
      s.day_of_week === currentDayName &&
      s.start_time <= currentTimeStr &&
      currentTimeStr <= s.end_time
  );

  const nextClass = slots
    .filter((s) => s.day_of_week === currentDayName && s.start_time > currentTimeStr)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))[0];

  if (loading) return <LoadingSpinner message="Loading your class timetable..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Class & Lab Timetable</h1>
            <span className="badge-blue text-[11px] font-semibold">Personal Schedule</span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Check your daily schedule from time to time right here in PrepPilot AI.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {slots.length === 0 && (
            <button
              onClick={handleSeedAIML}
              className="btn-secondary text-xs py-2"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-600" />
              Load B.Tech 2nd Year AIML Timetable
            </button>
          )}
          <button
            onClick={() => setModalOpen(true)}
            className="btn-primary text-xs py-2"
            id="add-class-button"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Class Slot
          </button>
        </div>
      </div>

      <ErrorMessage message={error} onRetry={fetchTimetable} />

      {/* Real-Time Status Notification Pill */}
      <div className="card-academic bg-gradient-to-r from-blue-50 to-indigo-50/60 border-blue-200 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase font-bold text-blue-700 tracking-wider">
                Live Schedule Status • {currentDayName} ({currentTimeStr})
              </p>
              {currentClass ? (
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  Currently in:{' '}
                  <span className="text-blue-700">
                    {currentClass.subject_name} ({currentClass.start_time} - {currentClass.end_time})
                  </span>{' '}
                  in {currentClass.room_number || 'Main Building'}
                </p>
              ) : nextClass ? (
                <p className="text-sm font-semibold text-slate-800 mt-0.5">
                  Up Next:{' '}
                  <span className="text-indigo-700 font-bold">
                    {nextClass.subject_name} ({nextClass.start_time})
                  </span>{' '}
                  in {nextClass.room_number || 'Classroom'}
                </p>
              ) : (
                <p className="text-sm text-slate-600 mt-0.5">
                  No further classes scheduled for today. Great time for PrepPilot AI revision!
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDay(currentDayName)}
              className="btn-secondary text-xs py-1.5 px-3 bg-white"
            >
              Jump to Today ({currentDayName})
            </button>
          </div>
        </div>
      </div>

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200">
        {DAYS.map((day) => {
          const isSelected = selectedDay === day;
          const isToday = currentDayName === day;
          const dayCount = slots.filter((s) => s.day_of_week === day).length;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{day}</span>
              {isToday && (
                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-600'}`} />
              )}
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {dayCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Schedule Timeline */}
      {daySlots.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={`No Classes Logged for ${selectedDay}`}
          description={`You have a free schedule on ${selectedDay}. Add lectures, practical labs, or revision sessions.`}
          actionLabel="Add Class or Lab"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {daySlots.map((slot) => {
            const isOngoing =
              selectedDay === currentDayName &&
              slot.start_time <= currentTimeStr &&
              currentTimeStr <= slot.end_time;

            return (
              <div
                key={slot.id}
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isOngoing
                    ? 'bg-blue-50/80 border-blue-400 ring-1 ring-blue-400 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Time Badge */}
                  <div className="flex flex-col items-center justify-center bg-slate-100 text-slate-800 rounded-xl px-3 py-2 shrink-0 border border-slate-200 min-w-24">
                    <span className="text-xs font-extrabold">{slot.start_time}</span>
                    <span className="text-[10px] text-slate-400">to</span>
                    <span className="text-xs font-semibold text-slate-600">{slot.end_time}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base leading-snug">
                        {slot.subject_name}
                      </h3>
                      {slot.is_lab ? (
                        <span className="badge-emerald text-[10px] flex items-center gap-1 font-bold">
                          <FlaskConical className="w-3 h-3" /> Hands-On Lab
                        </span>
                      ) : (
                        <span className="badge-blue text-[10px] font-semibold">Lecture</span>
                      )}
                      {isOngoing && (
                        <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                          Happening Now
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                      {slot.room_number && (
                        <span className="flex items-center gap-1 text-slate-700 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-blue-600" />
                          {slot.room_number}
                        </span>
                      )}
                      {slot.teacher_name && (
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          {slot.teacher_name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-0 border-slate-100">
                  <button
                    onClick={() => handleDeleteSlot(slot.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                    title="Remove Class"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Slot Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                Add Class or Lab Slot
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Day of the Week
                </label>
                <select
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  className="input-academic"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Course / Subject Name
                </label>
                <input
                  type="text"
                  required
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="e.g. PyTorch & Deep Learning Lab"
                  className="input-academic"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Start Time (24h)
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="input-academic"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    End Time (24h)
                  </label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="input-academic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Classroom / Lab Room
                  </label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="e.g. AI Lab 2"
                    className="input-academic"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Professor / Instructor
                  </label>
                  <input
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="e.g. Dr. Sharma"
                    className="input-academic"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isLab}
                    onChange={(e) => setIsLab(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span className="text-xs text-slate-700 font-medium">
                    This is a Practical / Lab Session
                  </span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs"
                >
                  {submitting ? 'Adding...' : 'Save Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetablePage;
