import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Landmark, PlusCircle, UserCheck, Calendar, Sparkles, Check, X, Award } from 'lucide-react';

export const NgoDashboard = ({ apiBaseUrl, getAuthHeaders, focusMode = 'dashboard' }) => {
  const [applications, setApplications] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states for creating new opportunity
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [volunteerCountNeeded, setVolunteerCountNeeded] = useState(5);
  const [urgency, setUrgency] = useState('High Priority');
  const [dateTime, setDateTime] = useState('');
  const [location, setLocation] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Hours logging overlay state
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [hoursToLog, setHoursToLog] = useState('');

  const fetchNgoData = async () => {
    try {
      const [resApps, resEvents] = await Promise.all([
        fetch(`${apiBaseUrl}/volunteers/ngo-applications`, { headers: getAuthHeaders() }),
        fetch(`${apiBaseUrl}/volunteers/events`, { headers: getAuthHeaders() })
      ]);

      if (resApps.ok) setApplications(await resApps.json());
      if (resEvents.ok) setEvents(await resEvents.json());
    } catch (err) {
      console.warn('Backend down. Using mock NGO streams...', err.message);
      setApplications([
        { _id: 'app1', eventTitle: 'Park Cleanup & Planting', volunteerId: 'v1', volunteerName: 'Arunavo Sarkar', status: 'Pending', hoursLogged: 0 },
        { _id: 'app2', eventTitle: 'Street Food Drive', volunteerId: 'v2', volunteerName: 'Elena Rostova', status: 'Approved', hoursLogged: 0 }
      ]);
      setEvents([
        { _id: 'ev1', title: 'Park Cleanup & Planting', requiredSkills: ['Gardening'], joinedCount: 2, volunteerCountNeeded: 10, urgency: 'High Priority' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNgoData();
  }, [apiBaseUrl]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!title || !description || !requiredSkills || !dateTime || !location) {
      setFormError('Please enter all required fields.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    setFormSuccess('');

    try {
      const res = await fetch(`${apiBaseUrl}/volunteers/events`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title,
          description,
          requiredSkills,
          volunteerCountNeeded,
          urgency,
          dateTime,
          location
        })
      });

      if (res.ok) {
        setFormSuccess('Opportunity published successfully!');
        setTitle('');
        setDescription('');
        setRequiredSkills('');
        setDateTime('');
        setLocation('');
        fetchNgoData(); // Refresh list
      } else {
        const errData = await res.json();
        throw new Error(errData.message || 'Creation failed');
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (appId, status, hours = 0) => {
    try {
      const res = await fetch(`${apiBaseUrl}/volunteers/applications/${appId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status,
          hoursLogged: hours
        })
      });

      if (res.ok) {
        setSelectedAppId(null);
        setHoursToLog('');
        fetchNgoData(); // Refresh
      }
    } catch (err) {
      console.error('Failed to update candidate application:', err);
    }
  };

  const totalLoggedHours = applications
    .filter(a => a.status === 'Completed')
    .reduce((sum, item) => sum + (item.hoursLogged || 0), 0);

  // Reusable sub-renders
  const renderHeader = (title, subtitle) => (
    <div className="flex flex-col gap-1">
      <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
        {title}
      </h2>
      <p className="text-xs font-semibold text-slate-400">
        {subtitle}
      </p>
    </div>
  );

  const renderMetricsRow = () => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
        <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Campaigns Listed</span>
        <span className="text-3xl font-black text-brand-500">{events.length} Active</span>
      </Card>
      <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
        <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Candidates Awaiting Review</span>
        <span className="text-3xl font-black text-amber-500">
          {applications.filter(a => a.status === 'Pending').length} Pending
        </span>
      </Card>
      <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
        <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Approved Service Hours</span>
        <span className="text-3xl font-black text-emerald-500">{totalLoggedHours} Hours</span>
      </Card>
    </div>
  );

  const renderApplicantsCard = () => (
    <Card className="flex flex-col gap-4 border border-white/40 dark:border-slate-800/60 w-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-brand-500" />
          Volunteer Application Stream
        </h3>
      </div>

      <div className="flex flex-col gap-3">
        {applications.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-400 font-semibold">
            No applicants registered yet. Share opportunities to recruit volunteers!
          </div>
        ) : (
          applications.map(app => (
            <div key={app._id} className="p-4 rounded-xl border border-white/30 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-black text-slate-800 dark:text-slate-200">{app.volunteerName}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase truncate max-w-sm">Event: {app.eventTitle}</span>
              </div>

              <div className="flex items-center gap-2">
                <Badge type={app.status === 'Completed' ? 'success' : app.status === 'Approved' ? 'info' : app.status === 'Rejected' ? 'danger' : 'warning'}>
                  {app.status}
                </Badge>

                {app.status === 'Pending' && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleUpdateStatus(app._id, 'Approved')}
                      className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 shadow"
                      title="Approve Candidate"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(app._id, 'Rejected')}
                      className="p-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 shadow"
                      title="Reject Candidate"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {app.status === 'Approved' && (
                  <button
                    onClick={() => setSelectedAppId(app._id)}
                    className="px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-[10px] font-black uppercase tracking-wider shadow"
                  >
                    Approve Completion
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );

  const renderPublishFormCard = () => (
    <Card className="flex flex-col gap-4 border border-white/40 dark:border-slate-800/60 w-full">
      <div className="flex items-center gap-1.5 pb-3 border-b border-slate-100 dark:border-slate-900">
        <PlusCircle className="w-4 h-4 text-brand-500" />
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
          Publish Opportunity
        </h3>
      </div>

      <form onSubmit={handleCreateEvent} className="flex flex-col gap-3.5">
        {formError && (
          <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[10px] font-bold">
            ⚠️ {formError}
          </div>
        )}
        {formSuccess && (
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-bold">
            ✅ {formSuccess}
          </div>
        )}

        <Input
          label="Campaign Title"
          placeholder="e.g. Tree Planting Drive"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="flex flex-col gap-1.5 text-left">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
            Description
          </label>
          <textarea
            placeholder="Tell candidates about requirements and task..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            className="glass-input text-xs"
          />
        </div>

        <Input
          label="Required Skills (comma separated)"
          placeholder="e.g. Gardening, Heavy Lifting"
          value={requiredSkills}
          onChange={(e) => setRequiredSkills(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <Input
            label="Target Volunteers"
            type="number"
            min="1"
            value={volunteerCountNeeded}
            onChange={(e) => setVolunteerCountNeeded(e.target.value)}
          />

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
              Urgency
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="glass-input text-xs"
            >
              <option value="High Priority">High Priority</option>
              <option value="Urgent">Urgent</option>
              <option value="Today Only">Today Only</option>
            </select>
          </div>
        </div>

        <Input
          label="Date & Time"
          placeholder="e.g. June 15 at 10:00 AM"
          value={dateTime}
          onChange={(e) => setDateTime(e.target.value)}
        />

        <Input
          label="Physical Location"
          placeholder="e.g. Central City Park"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <Button type="submit" loading={submitting} className="w-full font-bold uppercase tracking-wider text-[10px] py-3 mt-1.5">
          Publish Project
        </Button>
      </form>
    </Card>
  );

  const renderContent = () => {
    switch (focusMode) {
      case 'create-event':
        return (
          <div className="flex flex-col gap-6">
            {renderHeader(
              "Publish Opportunity",
              "Recruit civic volunteers: specify required skills, schedule dates, and post community campaigns."
            )}
            <div className="max-w-2xl mx-auto w-full">
              {renderPublishFormCard()}
            </div>
          </div>
        );

      case 'applicants':
        return (
          <div className="flex flex-col gap-6">
            {renderHeader(
              "Candidate Application Pool",
              "Inspect candidate applications, approve volunteer recruits, and log hours to issue plaques."
            )}
            <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
              {renderApplicantsCard()}
              
              {selectedAppId && (
                <Card className="border-2 border-brand-500 bg-brand-500/5 p-5 flex flex-col gap-4 text-left max-w-xl">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-brand-500/20">
                    <Award className="w-4 h-4 text-brand-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400">
                      Record Hours & Issue Digital plaque
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3 items-end">
                    <div className="col-span-2">
                      <Input
                        label="Volunteer Hours Logged"
                        type="number"
                        min="1"
                        placeholder="e.g. 5"
                        value={hoursToLog}
                        onChange={(e) => setHoursToLog(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUpdateStatus(selectedAppId, 'Completed', hoursToLog)}
                        disabled={!hoursToLog}
                        variant="success"
                        className="flex-1 py-2.5 font-bold uppercase text-[10px]"
                      >
                        Confirm
                      </Button>
                      <Button
                        onClick={() => setSelectedAppId(null)}
                        variant="secondary"
                        className="py-2.5 font-bold uppercase text-[10px]"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
        );

      case 'dashboard':
      default:
        return (
          <div className="flex flex-col gap-6">
            {renderHeader(
              "NGO Command Panel",
              "Manage local volunteer opportunities, review incoming candidates, and sign hours certificates."
            )}
            
            {renderMetricsRow()}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 flex flex-col gap-6">
                {renderApplicantsCard()}

                {selectedAppId && (
                  <Card className="border-2 border-brand-500 bg-brand-500/5 p-5 flex flex-col gap-4 text-left">
                    <div className="flex items-center gap-1.5 pb-2 border-b border-brand-500/20">
                      <Award className="w-4 h-4 text-brand-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400">
                        Record Hours & Issue Digital plaque
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3 items-end">
                      <div className="col-span-2">
                        <Input
                          label="Volunteer Hours Logged"
                          type="number"
                          min="1"
                          placeholder="e.g. 5"
                          value={hoursToLog}
                          onChange={(e) => setHoursToLog(e.target.value)}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleUpdateStatus(selectedAppId, 'Completed', hoursToLog)}
                          disabled={!hoursToLog}
                          variant="success"
                          className="flex-1 py-2.5 font-bold uppercase text-[10px]"
                        >
                          Confirm
                        </Button>
                        <Button
                          onClick={() => setSelectedAppId(null)}
                          variant="secondary"
                          className="py-2.5 font-bold uppercase text-[10px]"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </Card>
                )}
              </div>

              <div className="flex flex-col gap-6">
                {renderPublishFormCard()}
              </div>
            </div>
          </div>
        );
    }
  };

  return renderContent();
};

export default NgoDashboard;
