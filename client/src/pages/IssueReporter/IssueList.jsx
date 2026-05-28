import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { InteractiveMap } from '../../components/ui/InteractiveMap';
import { Flame, MessageSquare, AlertCircle, Compass, PlusCircle, Sparkles, ThumbsUp, Send, CheckCircle2, ChevronRight, Eye } from 'lucide-react';

export const IssueReportingPage = ({ focusMode = 'reports' }) => {
  const { user, getAuthHeaders, apiBaseUrl } = useAuth();
  
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  
  // Reporting Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('potholes');
  const [coords, setCoords] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  // AI Simulation State
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiFeedback, setAiFeedback] = useState(null);
  
  // Thread Comment State
  const [commentText, setCommentText] = useState('');
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStat, setFilterStat] = useState('');

  const fetchIssues = async () => {
    try {
      const res = await fetch(`${apiBaseUrl}/issues`);
      if (res.ok) {
        setIssues(await res.json());
      }
    } catch (err) {
      console.warn('Backend down. Loading mock seed issues database...', err.message);
      setIssues([
        {
          _id: 'i1',
          title: 'Massive pothole on Birch Ave',
          description: 'A deep crater in the asphalt right next to the school crossing. Drivers are swerving dangerously to avoid it.',
          category: 'potholes',
          status: 'In Progress',
          severity: 'Critical',
          latitude: 25.45,
          longitude: 42.12,
          reporterName: 'Kenji Sato',
          imageUrl: '/uploads/issue-default.png',
          upvotes: ['v1', 'v2'],
          comments: [
            { _id: 'c1', userName: 'Elena Rostova', text: 'Spoke with the principal, we need this fixed immediately!', createdAt: new Date() }
          ],
          history: [
            { status: 'Pending', updatedBy: 'System AI', note: 'AI classified as pothole (94.2% confidence). Severity: Critical.', updatedAt: new Date() },
            { status: 'In Progress', updatedBy: 'Admin Representative', note: 'Field team dispatched for emergency cold patch paving.', updatedAt: new Date() }
          ]
        },
        {
          _id: 'i2',
          title: 'Dark streetlight lane 3',
          description: 'The lamp post outside 402 Pine Way is flickering and dead, leaving the corner pitch black at night.',
          category: 'broken streetlights',
          status: 'Pending',
          severity: 'Medium',
          latitude: 12.33,
          longitude: 55.67,
          reporterName: 'Anonymous',
          imageUrl: '/uploads/issue-default.png',
          upvotes: [],
          comments: [],
          history: [
            { status: 'Pending', updatedBy: 'System AI', note: 'AI classified as broken streetlight (89.8% confidence). Severity: Medium.', updatedAt: new Date() }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [apiBaseUrl]);

  // Simulate AI image classification on form description changes
  const runAiSimulation = () => {
    if (!title || !description) return;
    setAiAnalyzing(true);
    setAiFeedback(null);

    setTimeout(() => {
      const text = `${title} ${description} ${category}`.toLowerCase();
      let estSeverity = 'Medium';
      let estConf = 88.5;

      if (text.includes('pothole') || text.includes('hole') || text.includes('crater')) {
        estSeverity = text.includes('huge') || text.includes('dangerous') ? 'Critical' : 'High';
        estConf = 95.4;
      } else if (text.includes('leak') || text.includes('pipe') || text.includes('flood')) {
        estSeverity = 'High';
        estConf = 92.1;
      } else if (text.includes('light') || text.includes('dark') || text.includes('lamp')) {
        estSeverity = 'Medium';
        estConf = 90.3;
      }

      setAiFeedback({
        severity: estSeverity,
        confidence: estConf,
        category: category
      });
      setAiAnalyzing(false);
    }, 1200);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !coords) {
      setFormError('Please enter all required fields and pin the location on the map.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('latitude', coords.lat);
      formData.append('longitude', coords.lng);
      formData.append('isAnonymous', isAnonymous);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await fetch(`${apiBaseUrl}/issues`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (res.ok) {
        // Reset states
        setTitle('');
        setDescription('');
        setCoords(null);
        setImageFile(null);
        setAiFeedback(null);
        setIsAnonymous(false);
        fetchIssues(); // Refresh list
      } else {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to submit report');
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (issueId) => {
    try {
      const res = await fetch(`${apiBaseUrl}/issues/${issueId}/upvote`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues(prev => prev.map(i => (i._id === issueId ? updated : i)));
        if (selectedIssue && selectedIssue._id === issueId) {
          setSelectedIssue(updated);
        }
      }
    } catch (err) {
      // Offline fallback
      if (selectedIssue && selectedIssue._id === issueId) {
        const hasVoted = selectedIssue.upvotes.includes(user?._id || 'v1');
        const upvotes = hasVoted
          ? selectedIssue.upvotes.filter(id => id !== (user?._id || 'v1'))
          : [...selectedIssue.upvotes, (user?._id || 'v1')];
        const updated = { ...selectedIssue, upvotes };
        setSelectedIssue(updated);
        setIssues(prev => prev.map(i => (i._id === issueId ? updated : i)));
      }
    }
  };

  const handleAddCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText || !selectedIssue) return;

    try {
      const res = await fetch(`${apiBaseUrl}/issues/${selectedIssue._id}/comments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ text: commentText })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedIssue(updated);
        setIssues(prev => prev.map(i => (i._id === selectedIssue._id ? updated : i)));
        setCommentText('');
      }
    } catch (err) {
      // Offline fallback comment
      const mockComment = {
        _id: Date.now().toString(),
        userName: user?.name || 'Local Citizen',
        text: commentText,
        createdAt: new Date()
      };
      const updated = { ...selectedIssue, comments: [...selectedIssue.comments, mockComment] };
      setSelectedIssue(updated);
      setIssues(prev => prev.map(i => (i._id === selectedIssue._id ? updated : i)));
      setCommentText('');
    }
  };

  // Filter listings
  const filteredIssues = issues.filter(issue => {
    if (filterCat && issue.category !== filterCat) return false;
    if (filterStat && issue.status !== filterStat) return false;
    if (searchQuery) {
      const lower = searchQuery.toLowerCase();
      return issue.title.toLowerCase().includes(lower) || issue.description.toLowerCase().includes(lower);
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-6 text-left w-full">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          District Civic Hazards Portal
        </h2>
        <p className="text-xs font-semibold text-slate-400">
          File municipal complaints, drop interactive coordinate pins, and audit live public resolutions.
        </p>
      </div>

      {/* Primary Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Columns: Map and Reports List */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* GIS Interactive map */}
          <Card className="border border-white/40 dark:border-slate-800/60 p-5 flex flex-col gap-4">
            <InteractiveMap
              issues={issues}
              selectedCoords={coords}
              onSelectCoords={setCoords}
              interactive={true}
              onViewIssue={setSelectedIssue}
            />
          </Card>

          {/* Filters HUD */}
          <Card className="border border-white/20 dark:border-slate-800/40 p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="w-full sm:w-1/3">
              <Input
                placeholder="Search complaints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="glass-input text-xs w-1/2 sm:w-36 cursor-pointer"
              >
                <option value="">All Categories</option>
                <option value="potholes">Potholes</option>
                <option value="broken streetlights">Streetlights</option>
                <option value="garbage overflow">Garbage Overflow</option>
                <option value="water leakage">Water Leakage</option>
                <option value="traffic problems">Traffic Problems</option>
                <option value="illegal dumping">Illegal Dumping</option>
              </select>

              <select
                value={filterStat}
                onChange={(e) => setFilterStat(e.target.value)}
                className="glass-input text-xs w-1/2 sm:w-36 cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </Card>

          {/* Active Ledger List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredIssues.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-xs text-slate-400 font-semibold">
                No civic complaints match the active query.
              </div>
            ) : (
              filteredIssues.map(issue => (
                <Card
                  key={issue._id}
                  onClick={() => setSelectedIssue(issue)}
                  className="flex flex-col gap-4 border border-white/30 dark:border-slate-800/50 relative overflow-hidden"
                  hoverable
                >
                  <div className="flex items-center justify-between">
                    <Badge type={issue.status === 'Resolved' ? 'success' : issue.status === 'In Progress' ? 'warning' : 'danger'}>
                      {issue.status}
                    </Badge>
                    <Badge type={issue.severity === 'Critical' ? 'critical' : issue.severity === 'High' ? 'danger' : 'info'}>
                      {issue.severity}
                    </Badge>
                  </div>

                  <div className="flex flex-col gap-1 text-left">
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 line-clamp-1">{issue.title}</h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{issue.description}</p>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-900 pt-3 flex items-center justify-between text-[10px] font-extrabold text-slate-400 uppercase">
                    <span className="truncate max-w-[100px]">Reporter: {issue.reporterName}</span>
                    <button className="text-brand-500 hover:text-brand-600 flex items-center gap-0.5">
                      <Eye className="w-3.5 h-3.5" /> Audit Thread
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Submit Form & Issue Detail Sidebar Panel */}
        <div className="flex flex-col gap-6">
          {/* Issue detail thread sidebar */}
          {selectedIssue ? (
            <Card className="border border-brand-500/20 bg-brand-500/5 p-6 flex flex-col gap-5 text-left relative">
              <button
                onClick={() => setSelectedIssue(null)}
                className="absolute top-4 right-4 text-xs font-extrabold text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                ✖ Close
              </button>

              <div className="flex flex-col gap-1 pr-8">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Auditing Incident</span>
                <h3 className="text-sm font-black text-slate-800 dark:text-white leading-snug">{selectedIssue.title}</h3>
              </div>

              <div className="flex gap-2">
                <Badge type={selectedIssue.status === 'Resolved' ? 'success' : selectedIssue.status === 'In Progress' ? 'warning' : 'danger'}>
                  {selectedIssue.status}
                </Badge>
                <Badge type={selectedIssue.severity === 'Critical' ? 'critical' : selectedIssue.severity === 'High' ? 'danger' : 'info'}>
                  {selectedIssue.severity}
                </Badge>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-white/35 dark:bg-slate-900/40 p-3 rounded-xl border border-white/20 dark:border-slate-800/40">
                {selectedIssue.description}
              </p>

              {/* Upvote triggers */}
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => handleUpvote(selectedIssue._id)}
                  variant={selectedIssue.upvotes.includes(user?._id || 'v1') ? 'primary' : 'secondary'}
                  className="py-2 text-[10px] font-black uppercase tracking-wider"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {selectedIssue.upvotes.includes(user?._id || 'v1') ? 'Upvoted!' : 'Upvote Issue'}
                </Button>
                <span className="text-[10px] font-bold text-slate-400">
                  {selectedIssue.upvotes.length} Citizens supported
                </span>
              </div>

              {/* Timeline status track */}
              <div className="flex flex-col gap-3">
                <span className="text-[9px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
                  Resolution Timeline
                </span>
                
                <div className="flex flex-col gap-3 pl-2 border-l border-brand-500/20">
                  {selectedIssue.history?.map((h, i) => (
                    <div key={i} className="flex flex-col gap-0.5 text-xs text-left relative pl-4">
                      <span className={`absolute left-[-13px] top-1.5 w-2 h-2 rounded-full ${
                        h.status === 'Resolved' ? 'bg-emerald-400' : h.status === 'In Progress' ? 'bg-amber-400' : 'bg-rose-400'
                      }`}></span>
                      <span className="font-extrabold text-slate-800 dark:text-slate-200">
                        {h.status} • <span className="text-[9px] text-slate-400 uppercase font-black">{h.updatedBy}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 leading-normal font-semibold">{h.note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comments Thread */}
              <div className="flex flex-col gap-3 pt-3 border-t border-slate-100 dark:border-slate-900">
                <span className="text-[9px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-brand-500" />
                  Citizens Discussion ({selectedIssue.comments.length})
                </span>

                <div className="max-h-36 overflow-y-auto flex flex-col gap-2.5">
                  {selectedIssue.comments.length === 0 ? (
                    <span className="text-[10px] text-slate-400 font-semibold">No comments yet. Start the conversation!</span>
                  ) : (
                    selectedIssue.comments.map(c => (
                      <div key={c._id} className="text-xs flex flex-col gap-0.5 text-left bg-white/20 dark:bg-slate-900/10 p-2 rounded-xl">
                        <span className="font-extrabold text-slate-700 dark:text-slate-300">{c.userName}</span>
                        <span className="text-[10px] text-slate-500 leading-normal">{c.text}</span>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddCommentSubmit} className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="Add comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="px-3.5">
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </form>
              </div>
            </Card>
          ) : (
            /* Submission Form */
            <Card className="border border-white/40 dark:border-slate-800/60 p-6 flex flex-col gap-4 text-left">
              <div className="flex items-center gap-1.5 pb-3 border-b border-slate-100 dark:border-slate-900">
                <PlusCircle className="w-4 h-4 text-brand-500" />
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Submit Local Hazard
                </h3>
              </div>

              {formError && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[10px] font-bold">
                  ⚠️ {formError}
                </div>
              )}

              <form onSubmit={handleReportSubmit} className="flex flex-col gap-3.5">
                <Input
                  label="Complaint Title"
                  placeholder="e.g. Caved in asphalt next to library"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={runAiSimulation}
                />

                <div className="flex flex-col gap-1.5 text-left">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                    Description & Details
                  </label>
                  <textarea
                    placeholder="Provide exact details of the damage..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onBlur={runAiSimulation}
                    rows="3"
                    className="glass-input text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="glass-input text-xs cursor-pointer"
                    >
                      <option value="potholes">Potholes</option>
                      <option value="broken streetlights">Streetlights</option>
                      <option value="garbage overflow">Garbage Overflow</option>
                      <option value="water leakage">Water Leakage</option>
                      <option value="traffic problems">Traffic Problems</option>
                      <option value="illegal dumping">Illegal Dumping</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                      Coordinates
                    </label>
                    <div className="glass-input text-[11px] font-black text-slate-500 dark:text-slate-400 truncate py-3">
                      {coords ? `📍 Y:${coords.lat} X:${coords.lng}` : '⚡ Pin map to select'}
                    </div>
                  </div>
                </div>

                {/* AI classification sandbox visualizer */}
                {(aiAnalyzing || aiFeedback) && (
                  <div className="p-3.5 rounded-xl border border-brand-500/20 bg-brand-500/5 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase font-black tracking-widest text-brand-600 dark:text-brand-400 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-brand-500 animate-spin" />
                        CommunityConnect AI Audit
                      </span>
                    </div>

                    {aiAnalyzing ? (
                      <span className="text-[10px] text-slate-400 font-semibold animate-pulse">Running image keyword filters...</span>
                    ) : (
                      <div className="flex justify-between items-center text-[10px] leading-relaxed">
                        <div className="flex flex-col text-slate-500">
                          <span>Severity: <span className="font-extrabold text-brand-500 capitalize">{aiFeedback.severity}</span></span>
                          <span>Category: <span className="font-extrabold capitalize">{aiFeedback.category}</span></span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full font-extrabold bg-brand-500/10 text-brand-500 border border-brand-500/20">
                          {aiFeedback.confidence}% Match
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 px-1">
                  <input
                    type="checkbox"
                    id="anonymous"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="cursor-pointer"
                  />
                  <label htmlFor="anonymous" className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 cursor-pointer">
                    Report Anonymously
                  </label>
                </div>

                <Button type="submit" loading={submitting} className="w-full uppercase font-black text-[10px] tracking-wider py-3 mt-1.5">
                  Publish Report
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default IssueReportingPage;
