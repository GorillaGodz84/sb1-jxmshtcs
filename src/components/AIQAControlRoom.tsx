import { useState, useEffect, createElement } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Zap,
  Shield,
  Target,
  Cpu,
  Sparkles,
  ChevronRight,
  X,
  ArrowRight,
  Code,
  Wrench,
  BarChart3,
  Copy,
  Check,
  Filter,
  Trash2,
  Edit2,
  Save,
  XCircle
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface QATask {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  created_at: string;
}

interface QAIssue {
  id: string;
  title: string;
  description: string;
  severity: string;
  category: string;
  status: string;
  created_at: string;
}

interface MonitoringAlert {
  id: string;
  severity: string;
  title: string;
  description: string;
  recommendation: string;
  status: string;
  created_at: string;
}

export function AIQAControlRoom() {
  const [tasks, setTasks] = useState<QATask[]>([]);
  const [issues, setIssues] = useState<QAIssue[]>([]);
  const [alerts, setAlerts] = useState<MonitoringAlert[]>([]);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [activeView, setActiveView] = useState<'dashboard' | 'roadmap' | 'issues' | 'ai'>('dashboard');
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [selectedIssues, setSelectedIssues] = useState<Set<string>>(new Set());
  const [copiedTasks, setCopiedTasks] = useState(false);
  const [copiedIssues, setCopiedIssues] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [editingIssue, setEditingIssue] = useState<string | null>(null);
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [issueFilter, setIssueFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [taskSort, setTaskSort] = useState<'priority' | 'created' | 'category'>('priority');
  const [issueSort, setIssueSort] = useState<'severity' | 'created' | 'category'>('severity');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [tasksRes, issuesRes, alertsRes] = await Promise.all([
      supabase.from('qa_tasks').select('*').order('priority'),
      supabase.from('qa_issues').select('*').order('severity'),
      supabase.from('ai_monitoring_alerts').select('*').in('status', ['new', 'acknowledged']).limit(10)
    ]);

    setTasks(tasksRes.data || []);
    setIssues(issuesRes.data || []);
    setAlerts(alertsRes.data || []);
  }

  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const totalTasks = tasks.length;
  const progressPercentage = Math.round((completedTasks / totalTasks) * 100);

  const criticalIssues = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;
  const openIssues = issues.filter(i => i.status !== 'resolved').length;

  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;

  const getPriorityGradient = (priority: string) => {
    switch (priority) {
      case 'critical': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-orange-600';
      case 'medium': return 'from-yellow-500 to-yellow-600';
      case 'low': return 'from-green-500 to-green-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'security': return Shield;
      case 'performance': return Zap;
      case 'feature': return Sparkles;
      default: return Code;
    }
  };

  async function toggleTaskStatus(taskId: string, currentStatus: string) {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';

    await supabase
      .from('qa_tasks')
      .update({
        status: newStatus,
        completed_at: newStatus === 'completed' ? new Date().toISOString() : null
      })
      .eq('id', taskId);

    loadData();
    setSelectedItem(null);

    if (newStatus === 'completed') {
      setTimeout(async () => {
        await supabase
          .from('qa_tasks')
          .delete()
          .eq('id', taskId);
        loadData();
      }, 3000);
    }
  }

  async function resolveIssue(issueId: string) {
    await supabase
      .from('qa_issues')
      .update({ status: 'resolved' })
      .eq('id', issueId);

    loadData();
    setSelectedItem(null);

    setTimeout(async () => {
      await supabase
        .from('qa_issues')
        .delete()
        .eq('id', issueId);
      loadData();
    }, 3000);
  }

  function toggleSelectTask(taskId: string) {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedTasks(newSelected);
  }

  async function toggleTaskCompletion(taskId: string) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newStatus = task.status === 'completed' ? 'pending' : 'completed';

    await supabase
      .from('qa_tasks')
      .update({ status: newStatus })
      .eq('id', taskId);

    if (newStatus === 'completed') {
      setTimeout(async () => {
        await supabase
          .from('qa_tasks')
          .delete()
          .eq('id', taskId);
        loadData();
      }, 3000);
    }

    loadData();
  }

  function toggleSelectIssue(issueId: string) {
    const newSelected = new Set(selectedIssues);
    if (newSelected.has(issueId)) {
      newSelected.delete(issueId);
    } else {
      newSelected.add(issueId);
    }
    setSelectedIssues(newSelected);
  }

  async function toggleIssueResolution(issueId: string) {
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    const newStatus = issue.status === 'resolved' ? 'open' : 'resolved';

    await supabase
      .from('qa_issues')
      .update({ status: newStatus })
      .eq('id', issueId);

    if (newStatus === 'resolved') {
      setTimeout(async () => {
        await supabase
          .from('qa_issues')
          .delete()
          .eq('id', issueId);
        loadData();
      }, 3000);
    }

    loadData();
  }

  function selectAllTasks() {
    setSelectedTasks(new Set(tasks.filter(t => t.status !== 'completed').map(t => t.id)));
  }

  function deselectAllTasks() {
    setSelectedTasks(new Set());
  }

  function selectAllIssues() {
    setSelectedIssues(new Set(issues.filter(i => i.status !== 'resolved').map(i => i.id)));
  }

  function deselectAllIssues() {
    setSelectedIssues(new Set());
  }

  async function copySelectedTasks() {
    const selected = tasks.filter(t => selectedTasks.has(t.id));
    if (selected.length === 0) return;

    const taskText = selected.map(task => {
      let text = `- ${task.title}`;
      if (task.description) {
        text += `\n  ${task.description}`;
      }
      text += ` [${task.category}] (${task.priority} priority)`;
      return text;
    }).join('\n\n');

    const fullText = `Development Roadmap Tasks:\n\n${taskText}`;

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedTasks(true);
      setTimeout(() => setCopiedTasks(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  async function copySelectedIssues() {
    const selected = issues.filter(i => selectedIssues.has(i.id));
    if (selected.length === 0) return;

    const issueText = selected.map(issue => {
      let text = `- ${issue.title}`;
      if (issue.description) {
        text += `\n  ${issue.description}`;
      }
      text += ` [${issue.category}] (${issue.severity} severity)`;
      return text;
    }).join('\n\n');

    const fullText = `Active Issues:\n\n${issueText}`;

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedIssues(true);
      setTimeout(() => setCopiedIssues(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  async function bulkCompleteSelectedTasks() {
    if (selectedTasks.size === 0) return;

    const taskIds = Array.from(selectedTasks);
    await supabase
      .from('qa_tasks')
      .update({ status: 'completed' })
      .in('id', taskIds);

    setTimeout(async () => {
      await supabase
        .from('qa_tasks')
        .delete()
        .in('id', taskIds);
      setSelectedTasks(new Set());
      loadData();
    }, 3000);

    loadData();
  }

  async function bulkResolveSelectedIssues() {
    if (selectedIssues.size === 0) return;

    const issueIds = Array.from(selectedIssues);
    await supabase
      .from('qa_issues')
      .update({ status: 'resolved' })
      .in('id', issueIds);

    setTimeout(async () => {
      await supabase
        .from('qa_issues')
        .delete()
        .in('id', issueIds);
      setSelectedIssues(new Set());
      loadData();
    }, 3000);

    loadData();
  }

  async function bulkDeleteSelectedTasks() {
    if (selectedTasks.size === 0 || !confirm('Delete selected tasks immediately?')) return;

    await supabase
      .from('qa_tasks')
      .delete()
      .in('id', Array.from(selectedTasks));

    setSelectedTasks(new Set());
    loadData();
  }

  async function bulkDeleteSelectedIssues() {
    if (selectedIssues.size === 0 || !confirm('Delete selected issues immediately?')) return;

    await supabase
      .from('qa_issues')
      .delete()
      .in('id', Array.from(selectedIssues));

    setSelectedIssues(new Set());
    loadData();
  }

  async function updateTaskField(taskId: string, field: string, value: any) {
    await supabase
      .from('qa_tasks')
      .update({ [field]: value })
      .eq('id', taskId);

    loadData();
  }

  async function updateIssueField(issueId: string, field: string, value: any) {
    await supabase
      .from('qa_issues')
      .update({ [field]: value })
      .eq('id', issueId);

    loadData();
  }

  const getFilteredTasks = () => {
    let filtered = taskFilter === 'all' ? tasks : tasks.filter(t => t.status === taskFilter);

    return filtered.sort((a, b) => {
      if (taskSort === 'priority') {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return (priorityOrder[a.priority as keyof typeof priorityOrder] || 4) -
               (priorityOrder[b.priority as keyof typeof priorityOrder] || 4);
      } else if (taskSort === 'created') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      } else {
        return a.category.localeCompare(b.category);
      }
    });
  };

  const getFilteredIssues = () => {
    let filtered = issueFilter === 'all' ? issues : issues.filter(i => i.status === issueFilter);

    return filtered.sort((a, b) => {
      if (issueSort === 'severity') {
        const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return (severityOrder[a.severity as keyof typeof severityOrder] || 4) -
               (severityOrder[b.severity as keyof typeof severityOrder] || 4);
      } else if (issueSort === 'created') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      } else {
        return a.category.localeCompare(b.category);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0a] to-black relative overflow-hidden">
      {/* Animated background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#E10600]/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}} />
      </div>

      <div className="relative z-10 p-8 max-w-[1920px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E10600] to-red-700 flex items-center justify-center">
              <Cpu className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-6xl font-black text-white tracking-tight">
                AI CONTROL CENTER
              </h1>
              <p className="text-xl text-gray-400 mt-2">Continuous Intelligence & Improvement Engine</p>
            </div>
          </div>

          {/* Navigation Pills */}
          <div className="flex gap-3 mt-8">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'roadmap', label: 'Development Roadmap', icon: Target },
              { id: 'issues', label: 'Active Issues', icon: AlertTriangle },
              { id: 'ai', label: 'AI Insights', icon: Sparkles }
            ].map((view) => {
              const Icon = view.icon;
              return (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id as any)}
                  className={`group relative px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 ${
                    activeView === view.id
                      ? 'bg-gradient-to-r from-[#E10600] to-red-600 text-white shadow-lg shadow-[#E10600]/20'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={24} />
                    {view.label}
                  </div>
                  {activeView === view.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-2xl border-2 border-white/20"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {activeView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Progress Card */}
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                        <Target className="text-white" size={28} />
                      </div>
                      <div className="text-4xl font-black text-white">{progressPercentage}%</div>
                    </div>
                    <div className="text-sm text-gray-400 mb-3">Development Progress</div>
                    <div className="h-3 bg-black/30 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercentage}%` }}
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-3">{completedTasks} of {totalTasks} tasks complete</div>
                  </div>
                </motion.div>

                {/* Critical Issues Card */}
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-orange-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                        <AlertTriangle className="text-white" size={28} />
                      </div>
                      <div className="text-4xl font-black text-white">{criticalIssues}</div>
                    </div>
                    <div className="text-sm text-gray-400 mb-3">Critical Issues</div>
                    <div className="text-xs text-gray-500">{openIssues} total open issues</div>
                  </div>
                </motion.div>

                {/* AI Alerts Card */}
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <Sparkles className="text-white" size={28} />
                      </div>
                      <div className="text-4xl font-black text-white">{alerts.length}</div>
                    </div>
                    <div className="text-sm text-gray-400 mb-3">AI Alerts</div>
                    <div className="text-xs text-gray-500">{criticalAlerts} require immediate attention</div>
                  </div>
                </motion.div>

                {/* System Health Card */}
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                        <Activity className="text-white" size={28} />
                      </div>
                      <CheckCircle className="text-green-400" size={32} />
                    </div>
                    <div className="text-sm text-gray-400 mb-3">System Health</div>
                    <div className="text-2xl font-black text-green-400">Operational</div>
                  </div>
                </motion.div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Tasks Preview */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-3xl blur-2xl" />
                  <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-black text-white">Priority Tasks</h3>
                      <button
                        onClick={() => setActiveView('roadmap')}
                        className="text-sm text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-2"
                      >
                        View All <ChevronRight size={16} />
                      </button>
                    </div>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
                      {tasks.filter(t => t.status !== 'completed').slice(0, 5).map((task) => (
                        <motion.button
                          key={task.id}
                          onClick={() => setSelectedItem({ type: 'task', data: task })}
                          whileHover={{ x: 4 }}
                          className="w-full text-left bg-white/5 hover:bg-white/10 rounded-xl p-4 border border-white/10 transition-all group"
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 rounded-full mt-2 bg-gradient-to-r ${getPriorityGradient(task.priority)}`} />
                            <div className="flex-1 min-w-0">
                              <div className="text-white font-bold mb-1 truncate">{task.title}</div>
                              <div className="flex gap-2">
                                <span className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${getPriorityGradient(task.priority)} text-white`}>
                                  {task.priority}
                                </span>
                                <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-400">
                                  {task.category}
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="text-gray-600 group-hover:text-white transition-colors" size={20} />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Recent Issues Preview */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-3xl blur-2xl" />
                  <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-black text-white">Active Issues</h3>
                      <button
                        onClick={() => setActiveView('issues')}
                        className="text-sm text-orange-400 hover:text-orange-300 font-bold flex items-center gap-2"
                      >
                        View All <ChevronRight size={16} />
                      </button>
                    </div>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
                      {issues.filter(i => i.status !== 'resolved').slice(0, 5).map((issue) => (
                        <motion.button
                          key={issue.id}
                          onClick={() => setSelectedItem({ type: 'issue', data: issue })}
                          whileHover={{ x: 4 }}
                          className="w-full text-left bg-white/5 hover:bg-white/10 rounded-xl p-4 border border-white/10 transition-all group"
                        >
                          <div className="flex items-start gap-3">
                            <AlertTriangle className={`mt-1 ${issue.severity === 'critical' ? 'text-red-400' : 'text-orange-400'}`} size={20} />
                            <div className="flex-1 min-w-0">
                              <div className="text-white font-bold mb-1 truncate">{issue.title}</div>
                              <div className="flex gap-2">
                                <span className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${getPriorityGradient(issue.severity)} text-white`}>
                                  {issue.severity}
                                </span>
                                <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-400">
                                  {issue.category}
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="text-gray-600 group-hover:text-white transition-colors" size={20} />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeView === 'roadmap' && (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-3xl blur-3xl" />
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-black text-white">Development Roadmap</h2>
                </div>

                {/* Enhanced Controls */}
                {tasks.length > 0 && (
                  <div className="space-y-4 mb-6">
                    {/* Filters & Sort */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30">
                      <Filter className="text-blue-400" size={18} />
                      <select
                        value={taskFilter}
                        onChange={(e) => setTaskFilter(e.target.value as any)}
                        className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="all">All Tasks</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                      <select
                        value={taskSort}
                        onChange={(e) => setTaskSort(e.target.value as any)}
                        className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="priority">Sort by Priority</option>
                        <option value="created">Sort by Date</option>
                        <option value="category">Sort by Category</option>
                      </select>
                      <div className="flex-1" />
                      <span className="text-sm text-blue-300 font-bold">
                        {getFilteredTasks().length} tasks
                      </span>
                    </div>

                    {/* Selection & Bulk Actions */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-400">
                          {selectedTasks.size} selected
                        </span>
                        {selectedTasks.size > 0 && (
                          <button
                            onClick={deselectAllTasks}
                            className="text-xs text-gray-400 hover:text-white underline"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={selectAllTasks}
                          className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs font-bold hover:bg-white/10 transition-all duration-300"
                        >
                          Select All
                        </button>
                        <button
                          onClick={bulkCompleteSelectedTasks}
                          disabled={selectedTasks.size === 0}
                          className="px-3 py-1.5 rounded-lg bg-green-600/80 text-white text-xs font-bold hover:bg-green-600 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3 h-3" />
                          Complete All
                        </button>
                        <button
                          onClick={bulkDeleteSelectedTasks}
                          disabled={selectedTasks.size === 0}
                          className="px-3 py-1.5 rounded-lg bg-red-600/80 text-white text-xs font-bold hover:bg-red-600 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                        <button
                          onClick={copySelectedTasks}
                          disabled={selectedTasks.size === 0}
                          className="px-3 py-1.5 rounded-lg bg-[#E10600] text-white text-xs font-bold hover:bg-red-600 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
                        >
                          {copiedTasks ? (
                            <>
                              <Check className="w-3 h-3" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto custom-scrollbar pr-4">
                  {getFilteredTasks().map((task, index) => {
                    const Icon = getCategoryIcon(task.category);
                    return (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group"
                      >
                        <div className={`relative bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 rounded-2xl p-6 border transition-all ${
                          task.status === 'completed'
                            ? 'border-green-500/30 opacity-60'
                            : selectedTasks.has(task.id)
                            ? 'border-[#E10600]/40 bg-[#E10600]/10'
                            : 'border-white/10'
                        }`}>
                          <div className="flex items-start gap-6">
                            {/* Checkboxes */}
                            <div className="flex flex-col items-center gap-3 mt-4">
                              {/* Completion Checkbox */}
                              <div className="flex flex-col items-center gap-1">
                                <input
                                  type="checkbox"
                                  checked={task.status === 'completed'}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    toggleTaskCompletion(task.id);
                                  }}
                                  className="w-6 h-6 rounded-full border-2 border-green-500/50 bg-black/50 checked:bg-green-500 checked:border-green-500 cursor-pointer appearance-none flex items-center justify-center relative before:content-['✓'] before:text-white before:text-sm before:font-bold before:absolute before:inset-0 before:flex before:items-center before:justify-center before:opacity-0 checked:before:opacity-100"
                                  title="Mark as complete"
                                />
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Done</span>
                              </div>
                              {/* Selection Checkbox */}
                              {task.status !== 'completed' && (
                                <div className="flex flex-col items-center gap-1">
                                  <input
                                    type="checkbox"
                                    checked={selectedTasks.has(task.id)}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      toggleSelectTask(task.id);
                                    }}
                                    className="w-5 h-5 rounded border-2 border-white/30 bg-black/50 checked:bg-[#E10600] checked:border-[#E10600] cursor-pointer"
                                    title="Select for copying"
                                  />
                                  <span className="text-[10px] text-gray-500 uppercase tracking-wider">Copy</span>
                                </div>
                              )}
                            </div>

                            {/* Icon */}
                            <div
                              className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br ${getPriorityGradient(task.priority)} cursor-pointer`}
                              onClick={() => setSelectedItem({ type: 'task', data: task })}
                            >
                              <Icon className="text-white" size={28} />
                            </div>

                            {/* Content */}
                            <div
                              className="flex-1 min-w-0 cursor-pointer"
                              onClick={() => setSelectedItem({ type: 'task', data: task })}
                            >
                              <div className="flex items-start justify-between gap-4 mb-3">
                                <h3 className={`text-xl font-black ${task.status === 'completed' ? 'text-gray-500 line-through' : 'text-white'}`}>
                                  {task.title}
                                </h3>
                                {task.status === 'completed' && (
                                  <div className="flex items-center gap-2 text-green-400">
                                    <CheckCircle size={24} />
                                    <span className="text-sm font-bold">DONE</span>
                                  </div>
                                )}
                              </div>

                              <p className="text-gray-400 text-sm mb-4 line-clamp-2">{task.description}</p>

                              {task.status === 'completed' && (
                                <p className="text-green-400 text-xs mb-3 italic">
                                  Will be removed in 3 seconds...
                                </p>
                              )}

                              <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${getPriorityGradient(task.priority)} text-white`}>
                                  {task.priority}
                                </span>
                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                                  {task.category}
                                </span>
                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                                  {task.status}
                                </span>
                              </div>
                            </div>

                            {/* Action */}
                            <ArrowRight
                              className="text-gray-600 group-hover:text-white transition-colors cursor-pointer"
                              size={24}
                              onClick={() => setSelectedItem({ type: 'task', data: task })}
                            />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'issues' && (
            <motion.div
              key="issues"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-orange-500/5 rounded-3xl blur-3xl" />
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-black text-white">Active Issues</h2>
                </div>

                {/* Enhanced Controls */}
                {issues.length > 0 && (
                  <div className="space-y-4 mb-6">
                    {/* Filters & Sort */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30">
                      <Filter className="text-red-400" size={18} />
                      <select
                        value={issueFilter}
                        onChange={(e) => setIssueFilter(e.target.value as any)}
                        className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:outline-none focus:border-red-500"
                      >
                        <option value="all">All Issues</option>
                        <option value="open">Open</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <select
                        value={issueSort}
                        onChange={(e) => setIssueSort(e.target.value as any)}
                        className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:outline-none focus:border-red-500"
                      >
                        <option value="severity">Sort by Severity</option>
                        <option value="created">Sort by Date</option>
                        <option value="category">Sort by Category</option>
                      </select>
                      <div className="flex-1" />
                      <span className="text-sm text-red-300 font-bold">
                        {getFilteredIssues().length} issues
                      </span>
                    </div>

                    {/* Selection & Bulk Actions */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-400">
                          {selectedIssues.size} selected
                        </span>
                        {selectedIssues.size > 0 && (
                          <button
                            onClick={deselectAllIssues}
                            className="text-xs text-gray-400 hover:text-white underline"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={selectAllIssues}
                          className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs font-bold hover:bg-white/10 transition-all duration-300"
                        >
                          Select All
                        </button>
                        <button
                          onClick={bulkResolveSelectedIssues}
                          disabled={selectedIssues.size === 0}
                          className="px-3 py-1.5 rounded-lg bg-green-600/80 text-white text-xs font-bold hover:bg-green-600 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3 h-3" />
                          Resolve All
                        </button>
                        <button
                          onClick={bulkDeleteSelectedIssues}
                          disabled={selectedIssues.size === 0}
                          className="px-3 py-1.5 rounded-lg bg-red-600/80 text-white text-xs font-bold hover:bg-red-600 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                        <button
                          onClick={copySelectedIssues}
                          disabled={selectedIssues.size === 0}
                          className="px-3 py-1.5 rounded-lg bg-[#E10600] text-white text-xs font-bold hover:bg-red-600 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
                        >
                          {copiedIssues ? (
                            <>
                              <Check className="w-3 h-3" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto custom-scrollbar pr-4">
                  {getFilteredIssues().map((issue, index) => (
                    <motion.div
                      key={issue.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="group"
                    >
                      <div className={`relative bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 rounded-2xl p-6 border transition-all ${
                        issue.status === 'resolved'
                          ? 'border-green-500/30 opacity-60'
                          : selectedIssues.has(issue.id)
                          ? 'border-[#E10600]/40 bg-[#E10600]/10'
                          : 'border-white/10'
                      }`}>
                        <div className="flex items-start gap-6">
                          {/* Checkboxes */}
                          <div className="flex flex-col items-center gap-3 mt-4">
                            {/* Resolution Checkbox */}
                            <div className="flex flex-col items-center gap-1">
                              <input
                                type="checkbox"
                                checked={issue.status === 'resolved'}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  toggleIssueResolution(issue.id);
                                }}
                                className="w-6 h-6 rounded-full border-2 border-green-500/50 bg-black/50 checked:bg-green-500 checked:border-green-500 cursor-pointer appearance-none flex items-center justify-center relative before:content-['✓'] before:text-white before:text-sm before:font-bold before:absolute before:inset-0 before:flex before:items-center before:justify-center before:opacity-0 checked:before:opacity-100"
                                title="Mark as resolved"
                              />
                              <span className="text-[10px] text-gray-500 uppercase tracking-wider">Fixed</span>
                            </div>
                            {/* Selection Checkbox */}
                            {issue.status !== 'resolved' && (
                              <div className="flex flex-col items-center gap-1">
                                <input
                                  type="checkbox"
                                  checked={selectedIssues.has(issue.id)}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    toggleSelectIssue(issue.id);
                                  }}
                                  className="w-5 h-5 rounded border-2 border-white/30 bg-black/50 checked:bg-[#E10600] checked:border-[#E10600] cursor-pointer"
                                  title="Select for copying"
                                />
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Copy</span>
                              </div>
                            )}
                          </div>

                          {/* Icon */}
                          <div
                            className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br ${getPriorityGradient(issue.severity)} cursor-pointer`}
                            onClick={() => setSelectedItem({ type: 'issue', data: issue })}
                          >
                            <AlertTriangle className="text-white" size={28} />
                          </div>

                          {/* Content */}
                          <div
                            className="flex-1 min-w-0 cursor-pointer"
                            onClick={() => setSelectedItem({ type: 'issue', data: issue })}
                          >
                            <div className="flex items-start justify-between gap-4 mb-3">
                              <h3 className={`text-xl font-black ${issue.status === 'resolved' ? 'text-gray-500 line-through' : 'text-white'}`}>
                                {issue.title}
                              </h3>
                              {issue.status === 'resolved' && (
                                <div className="flex items-center gap-2 text-green-400">
                                  <CheckCircle size={24} />
                                  <span className="text-sm font-bold">RESOLVED</span>
                                </div>
                              )}
                            </div>

                            <p className="text-gray-400 text-sm mb-4 line-clamp-2">{issue.description}</p>

                            {issue.status === 'resolved' && (
                              <p className="text-green-400 text-xs mb-3 italic">
                                Will be removed in 3 seconds...
                              </p>
                            )}

                            <div className="flex items-center gap-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${getPriorityGradient(issue.severity)} text-white`}>
                                {issue.severity}
                              </span>
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                                {issue.category}
                              </span>
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                                {issue.status}
                              </span>
                            </div>
                          </div>

                          {/* Action */}
                          <ArrowRight
                            className="text-gray-600 group-hover:text-white transition-colors cursor-pointer"
                            size={24}
                            onClick={() => setSelectedItem({ type: 'issue', data: issue })}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'ai' && (
            <motion.div
              key="ai"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-3xl blur-3xl" />
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <Sparkles className="text-white" size={32} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-white">AI-Powered Insights</h2>
                    <p className="text-gray-400">Real-time analysis and recommendations</p>
                  </div>
                </div>

                <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto custom-scrollbar pr-4">
                  {alerts.map((alert, index) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative group"
                    >
                      <div className={`bg-gradient-to-r from-white/5 to-white/10 rounded-2xl p-6 border ${
                        alert.severity === 'critical' ? 'border-red-500/50' : 'border-orange-500/50'
                      }`}>
                        <div className="flex items-start gap-4 mb-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${getPriorityGradient(alert.severity)}`}>
                            {alert.severity === 'critical' ? <AlertTriangle className="text-white" size={24} /> : <Zap className="text-white" size={24} />}
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-black text-white mb-2">{alert.title}</h3>
                            <p className="text-sm text-gray-400 mb-3">{alert.description}</p>
                            <div className="bg-black/30 rounded-xl p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Wrench className="text-green-400" size={16} />
                                <span className="text-xs font-bold text-green-400">AI RECOMMENDATION</span>
                              </div>
                              <p className="text-sm text-gray-300">{alert.recommendation}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#E10600]/20 to-purple-500/20 rounded-3xl blur-2xl" />
              <div className="relative bg-gradient-to-br from-[#0a0a0a] to-black rounded-3xl p-8 border border-white/20 max-h-[80vh] overflow-y-auto custom-scrollbar">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                >
                  <X className="text-white" size={20} />
                </button>

                {selectedItem.type === 'task' && (
                  <>
                    <div className="flex items-start gap-6 mb-8">
                      <div className={`w-20 h-20 rounded-2xl flex items-center justify-center bg-gradient-to-br ${getPriorityGradient(selectedItem.data.priority)}`}>
                        {createElement(getCategoryIcon(selectedItem.data.category), { className: 'text-white', size: 36 })}
                      </div>
                      <div className="flex-1">
                        <h2 className="text-3xl font-black text-white mb-3">{selectedItem.data.title}</h2>
                        <div className="flex gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${getPriorityGradient(selectedItem.data.priority)} text-white`}>
                            {selectedItem.data.priority}
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                            {selectedItem.data.category}
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                            {selectedItem.data.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-6 mb-6">
                      <h3 className="text-lg font-bold text-white mb-3">Description</h3>
                      <p className="text-gray-300 leading-relaxed">{selectedItem.data.description}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <button
                        onClick={() => {
                          alert(`🤖 AI Auto-Fix Triggered!\n\nTask: ${selectedItem.data.title}\n\nIn the chat, tell the AI:\n"Fix this task: ${selectedItem.data.title}"\n\nThe AI will analyze and implement the fix automatically.`);
                        }}
                        className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-[#E10600] to-red-600 hover:from-red-600 hover:to-red-700 text-white transition-all flex items-center justify-center gap-3"
                      >
                        <Sparkles size={24} />
                        Deploy AI to Fix This
                        <ArrowRight size={24} />
                      </button>

                      <button
                        onClick={() => toggleTaskStatus(selectedItem.data.id, selectedItem.data.status)}
                        className={`w-full py-3 rounded-2xl font-bold text-base transition-all ${
                          selectedItem.data.status === 'completed'
                            ? 'bg-white/10 hover:bg-white/15 border border-white/20'
                            : 'bg-green-500/20 hover:bg-green-500/30 border border-green-500/30'
                        } text-white`}
                      >
                        {selectedItem.data.status === 'completed' ? 'Reopen Task' : 'Mark as Complete & Remove'}
                      </button>
                    </div>
                  </>
                )}

                {selectedItem.type === 'issue' && (
                  <>
                    <div className="flex items-start gap-6 mb-8">
                      <div className={`w-20 h-20 rounded-2xl flex items-center justify-center bg-gradient-to-br ${getPriorityGradient(selectedItem.data.severity)}`}>
                        <AlertTriangle className="text-white" size={36} />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-3xl font-black text-white mb-3">{selectedItem.data.title}</h2>
                        <div className="flex gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${getPriorityGradient(selectedItem.data.severity)} text-white`}>
                            {selectedItem.data.severity}
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                            {selectedItem.data.category}
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-400">
                            {selectedItem.data.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-6 mb-6">
                      <h3 className="text-lg font-bold text-white mb-3">Issue Details</h3>
                      <p className="text-gray-300 leading-relaxed">{selectedItem.data.description}</p>
                    </div>

                    {selectedItem.data.status !== 'resolved' && (
                      <div className="grid grid-cols-1 gap-3">
                        <button
                          onClick={() => {
                            alert(`🤖 AI Auto-Fix Triggered!\n\nIssue: ${selectedItem.data.title}\n\nIn the chat, tell the AI:\n"Fix this issue: ${selectedItem.data.title}"\n\nThe AI will analyze and implement the fix automatically.`);
                          }}
                          className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-[#E10600] to-red-600 hover:from-red-600 hover:to-red-700 text-white transition-all flex items-center justify-center gap-3"
                        >
                          <Sparkles size={24} />
                          Deploy AI to Fix This
                          <ArrowRight size={24} />
                        </button>

                        <button
                          onClick={() => resolveIssue(selectedItem.data.id)}
                          className="w-full py-3 rounded-2xl font-bold text-base bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-white transition-all"
                        >
                          Mark as Resolved & Remove
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(225, 6, 0, 0.5);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(225, 6, 0, 0.7);
        }
      `}</style>
    </div>
  );
}
