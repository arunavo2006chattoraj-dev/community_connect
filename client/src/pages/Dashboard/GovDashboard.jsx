import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { InteractiveMap } from '../../components/ui/InteractiveMap';
import { AnalyticsChart } from '../../components/ui/AnalyticsChart';
import { ShieldAlert, Map, BarChart3, Activity, ListFilter, CheckCircle, RefreshCw } from 'lucide-react';

export const GovDashboard = ({ apiBaseUrl, getAuthHeaders, focusMode = 'dashboard' }) => {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({ total: 0, Pending: 0, 'In Progress': 0, Resolved: 0, resolutionRate: 0 });
  const [categories, setCategories] = useState({});
  const [heatmap, setHeatmap] = useState([]);
  
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [newStatus, setNewStatus] = useState('In Progress');
  const [updateNote, setUpdateNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchGovData = async () => {
    try {
      const resIssues = await fetch(`${apiBaseUrl}/issues`);
      const resStats = await fetch(`${apiBaseUrl}/issues/analytics`);

      if (resIssues.ok) {
        setIssues(await resIssues.json());
      }

      if (resStats.ok) {
        const statsData = await resStats.json();
        setStats({
          total: statsData.total,
          Pending: statsData.stats.Pending || 0,
          'In Progress': statsData.stats['In Progress'] || 0,
          Resolved: statsData.stats.Resolved || 0,
          resolutionRate: statsData.stats.resolutionRate || 0
        });
        setCategories(statsData.categories || {});
        setHeatmap(statsData.heatmap || []);
      }
    } catch (err) {
      console.warn('Backend disconnected. Using mock admin stats...', err.message);
      // Load gorgeous mock charts data
      const mockIssues = [
        { _id: '1', title: 'Cracked Pavement & Pothole', category: 'potholes', status: 'Pending', severity: 'High', latitude: 20, longitude: 40, reporterName: 'Kenji Sato', createdAt: new Date() },
        { _id: '2', title: 'Sparking transformer on pole', category: 'broken streetlights', status: 'In Progress', severity: 'Critical', latitude: 35, longitude: 15, reporterName: 'Arunavo Sarkar', createdAt: new Date() },
        { _id: '3', title: 'Illegal toxic dumping in creek', category: 'illegal dumping', status: 'Resolved', severity: 'Critical', latitude: 50, longitude: 60, reporterName: 'Elena Rostova', createdAt: new Date() }
      ];
      setIssues(mockIssues);
      setStats({ total: 3, Pending: 1, 'In Progress': 1, Resolved: 1, resolutionRate: 33 });
      setCategories({ potholes: 1, 'broken streetlights': 1, 'illegal dumping': 1, 'water leakage': 0, 'traffic problems': 0, 'garbage overflow': 0 });
      setHeatmap([
        { id: '1', lat: 20, lng: 40, severity: 'High', status: 'Pending' },
        { id: '2', lat: 35, lng: 15, severity: 'Critical', status: 'In Progress' }
      ]);
    }
  };

  useEffect(() => {
    fetchGovData();
  }, [apiBaseUrl]);

  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedIssueId) return;

    setUpdating(true);
    try {
      const res = await fetch(`${apiBaseUrl}/issues/${selectedIssueId}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: newStatus,
          note: updateNote
        })
      });

      if (res.ok) {
        setSelectedIssueId(null);
        setUpdateNote('');
        fetchGovData(); // Refresh HUD
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  // Compute charts data
  const donutData = [
    { name: 'Pending', value: stats.Pending, color: '#f43f5e' },
    { name: 'In Progress', value: stats['In Progress'], color: '#f59e0b' },
    { name: 'Resolved', value: stats.Resolved, color: '#10b981' }
  ];

  const barData = Object.entries(categories).map(([name, val]) => ({
    name,
    value: val,
    color: '#2563eb'
  }));

  // Filter listings
  const filteredIssues = issues.filter(issue => {
    if (filterCategory && issue.category !== filterCategory) return false;
    if (filterStatus && issue.status !== filterStatus) return false;
    return true;
  });

  // Reusable Sub-renders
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
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
        <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Total Incidents Reported</span>
        <span className="text-3xl font-black text-brand-500">{stats.total} Reports</span>
      </Card>
      <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
        <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Pending Actions</span>
        <span className="text-3xl font-black text-rose-500">{stats.Pending} Cases</span>
      </Card>
      <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
        <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">In Works Progress</span>
        <span className="text-3xl font-black text-amber-500">{stats['In Progress']} Teams</span>
      </Card>
      <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40 bg-gradient-to-tr from-brand-500/5 to-royal-500/5">
        <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Resolution Efficiency</span>
        <span className="text-3xl font-black text-emerald-500">{stats.resolutionRate}% Rate</span>
      </Card>
    </div>
  );

  const renderChartsRow = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="border border-white/35 dark:border-slate-800/60 p-6 flex flex-col items-center">
        <AnalyticsChart type="donut" data={donutData} title="Complaint Resolution Statuses" />
      </Card>

      <Card className="border border-white/35 dark:border-slate-800/60 p-6 flex flex-col items-center">
        {barData.length > 0 ? (
          <AnalyticsChart type="bar" data={barData} title="Incident Frequency by Category" />
        ) : (
          <div className="text-center py-10 text-xs text-slate-400 font-semibold">
            Pending category statistics...
          </div>
        )}
      </Card>
    </div>
  );

  const renderHeatmapCard = () => (
    <Card className="border border-white/40 dark:border-slate-800/60 p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Map className="w-4 h-4 text-brand-500" />
          Live District GIS Heatmap HUD
        </h3>
      </div>
      
      <InteractiveMap
        issues={issues}
        heatmapMode={true}
        interactive={false}
      />
    </Card>
  );

  const renderActionBoardCard = () => (
    <Card className="border border-white/40 dark:border-slate-800/60 h-full p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-brand-500" />
          Work Order Dispatch
        </h3>
      </div>

      {selectedIssueId ? (
        <form onSubmit={handleUpdateStatusSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Selected Incident ID</span>
            <span className="text-xs font-black text-slate-700 dark:text-slate-200">
              {issues.find(i => i._id === selectedIssueId)?.title}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
              Assign Status
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="glass-input text-xs"
            >
              <option value="In Progress">In Progress (Dispatch Team)</option>
              <option value="Resolved">Resolved (Complete Work)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
              Work Progress Note
            </label>
            <textarea
              placeholder="Provide details about actions taken or estimated time to solve..."
              value={updateNote}
              onChange={(e) => setUpdateNote(e.target.value)}
              rows="3"
              className="glass-input text-xs"
            />
          </div>

          <div className="flex gap-2 mt-2">
            <Button type="submit" loading={updating} variant="success" className="flex-1 font-bold text-[10px] uppercase py-3">
              Submit Order
            </Button>
            <Button onClick={() => setSelectedIssueId(null)} variant="secondary" className="font-bold text-[10px] uppercase py-3">
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="text-center py-12 text-slate-400 text-xs font-bold leading-relaxed">
          📢 Select any incident in the ledger, click 'Process Case', and dispatch work orders.
        </div>
      )}
    </Card>
  );

  const renderLedgerCard = () => (
    <Card className="border border-white/40 dark:border-slate-800/60 p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-900 pb-3">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <ListFilter className="w-4 h-4 text-brand-500" />
          Civic Hazards Incident Ledger
        </h3>

        <div className="flex gap-2">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-white/50 dark:bg-slate-900/50 border border-white/20 dark:border-slate-800/50 text-slate-600 dark:text-slate-400"
          >
            <option value="">All Categories</option>
            <option value="potholes">Potholes</option>
            <option value="broken streetlights">Streetlights</option>
            <option value="garbage overflow">Garbage</option>
            <option value="water leakage">Water Leakage</option>
            <option value="traffic problems">Traffic Problems</option>
            <option value="illegal dumping">Illegal Dumping</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-white/50 dark:bg-slate-900/50 border border-white/20 dark:border-slate-800/50 text-slate-600 dark:text-slate-400"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-900 text-[10px] font-black uppercase tracking-wider text-slate-400">
              <th className="py-3 px-2">Incident Title</th>
              <th className="py-3 px-2">Reporter</th>
              <th className="py-3 px-2">Category</th>
              <th className="py-3 px-2">Severity</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/50 dark:divide-slate-900/50">
            {filteredIssues.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-8 text-xs text-slate-400 font-semibold">
                  No matching incidents listed in ledger.
                </td>
              </tr>
            ) : (
              filteredIssues.map((issue) => (
                <tr key={issue._id} className="text-xs hover:bg-white/20 dark:hover:bg-slate-900/20 transition-all">
                  <td className="py-3.5 px-2 font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]" title={issue.title}>
                    {issue.title}
                  </td>
                  <td className="py-3.5 px-2 font-semibold text-slate-500">{issue.reporterName}</td>
                  <td className="py-3.5 px-2 font-extrabold text-slate-400 uppercase text-[9px] tracking-wide capitalize">{issue.category}</td>
                  <td className="py-3.5 px-2">
                    <Badge type={issue.severity === 'Critical' ? 'critical' : issue.severity === 'High' ? 'danger' : 'info'}>
                      {issue.severity}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-2">
                    <Badge type={issue.status === 'Resolved' ? 'success' : issue.status === 'In Progress' ? 'warning' : 'danger'}>
                      {issue.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-2 text-right">
                    {issue.status !== 'Resolved' && (
                      <button
                        onClick={() => {
                          setSelectedIssueId(issue._id);
                          setNewStatus(issue.status === 'Pending' ? 'In Progress' : 'Resolved');
                        }}
                        className="px-2.5 py-1 text-[9px] font-black uppercase bg-brand-500 hover:bg-brand-600 text-white rounded-lg transition-all shadow"
                      >
                        Process Case
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );

  // Subview Switch
  const renderContent = () => {
    switch (focusMode) {
      case 'all-reports':
        return (
          <div className="flex flex-col gap-6">
            {renderHeader(
              "Incident Review Command",
              "Authority ledger: inspect individual community reports, analyze details, and dispatch work orders."
            )}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 flex flex-col gap-6">
                {renderLedgerCard()}
              </div>
              <div className="flex flex-col gap-6">
                {renderActionBoardCard()}
              </div>
            </div>
          </div>
        );

      case 'heatmap':
        return (
          <div className="flex flex-col gap-6">
            {renderHeader(
              "District GIS Hotspot Heatmap",
              "Real-time geographical incident density mapping and public safety coordinate auditor."
            )}
            <div className="w-full">
              {renderHeatmapCard()}
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div className="flex flex-col gap-6">
            {renderHeader(
              "Municipal Resolution Analytics",
              "Incident category distribution ratios, works team efficiency, and district resolution speed."
            )}
            {renderMetricsRow()}
            {renderChartsRow()}
          </div>
        );

      case 'dashboard':
      default:
        return (
          <div className="flex flex-col gap-6">
            {renderHeader(
              "District Operations Command Center",
              "Authority dashboard: verify reported issues, monitor heatmaps, and coordinate public work orders."
            )}
            {renderMetricsRow()}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 flex flex-col gap-4">
                {renderHeatmapCard()}
              </div>
              <div className="flex flex-col gap-6">
                {renderActionBoardCard()}
              </div>
            </div>

            {renderLedgerCard()}
            {renderChartsRow()}
          </div>
        );
    }
  };

  return renderContent();
};

export default GovDashboard;
