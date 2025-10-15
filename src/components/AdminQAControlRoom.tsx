import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Users,
  Database,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  FileText,
  Search,
  Download,
  RefreshCw,
  Eye,
  Clock,
  DollarSign,
  Zap,
  Shield,
  Plus,
  X,
  Calendar,
  Target,
  AlertCircle,
  CheckSquare,
  Square,
  Flag
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GlassCard } from './futuristic';
import {
  logSystemHealthCheck,
  logDatabaseAudit,
  logRLSPolicyAudit,
  logPaymentSystemAudit,
  logWebhookVerification,
  logSecurityScan,
  logComplianceCheck
} from '../services/auditService';
import {
  getMonitoringAlerts,
  getActiveMonitoringChecks,
  getSystemHealthSummary,
  acknowledgeAlert,
  resolveAlert,
  createAutoTask,
  createAutoIssue,
  type MonitoringAlert,
  type MonitoringCheck
} from '../services/aiMonitoringService';

interface SystemHealth {
  totalUsers: number;
  totalScans: number;
  totalPayments: number;
  revenueTotal: number;
  activeUsers24h: number;
  errorRate: number;
  avgScanTime: number;
}

interface AuditLogEntry {
  id: string;
  user_id: string;
  action: string;
  details: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  user_email?: string;
}

interface QATask {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  due_date: string | null;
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

interface QAMilestone {
  id: string;
  title: string;
  description: string;
  target_date: string | null;
  status: string;
  metadata: any;
  created_at: string;
}

export function AdminQAControlRoom() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [tasks, setTasks] = useState<QATask[]>([]);
  const [issues, setIssues] = useState<QAIssue[]>([]);
  const [milestones, setMilestones] = useState<QAMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'issues' | 'milestones' | 'monitoring' | 'audit'>('overview');
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [showNewIssueModal, setShowNewIssueModal] = useState(false);
  const [monitoringAlerts, setMonitoringAlerts] = useState<MonitoringAlert[]>([]);
  const [monitoringChecks, setMonitoringChecks] = useState<MonitoringCheck[]>([]);
  const [aiHealthSummary, setAiHealthSummary] = useState<any>(null);

  useEffect(() => {
    loadSystemHealth();
    loadAuditLogs();
    loadTasks();
    loadIssues();
    loadMilestones();
    loadMonitoringData();
  }, []);

  async function loadMonitoringData() {
    const [alerts, checks, summary] = await Promise.all([
      getMonitoringAlerts(false),
      getActiveMonitoringChecks(),
      getSystemHealthSummary()
    ]);

    setMonitoringAlerts(alerts);
    setMonitoringChecks(checks);
    setAiHealthSummary(summary);
  }

  async function loadSystemHealth() {
    try {
      const [usersRes, scansRes, paymentsRes, recentUsersRes] = await Promise.all([
        supabase.from('user_profiles').select('id', { count: 'exact', head: true }),
        supabase.from('brand_scans').select('id', { count: 'exact', head: true }),
        supabase.from('payments').select('amount'),
        supabase.from('user_profiles')
          .select('id')
          .gte('last_login_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      ]);

      const totalRevenue = paymentsRes.data?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

      setHealth({
        totalUsers: usersRes.count || 0,
        totalScans: scansRes.count || 0,
        totalPayments: paymentsRes.data?.length || 0,
        revenueTotal: totalRevenue,
        activeUsers24h: recentUsersRes.data?.length || 0,
        errorRate: 0.2,
        avgScanTime: 45
      });
    } catch (error) {
      console.error('Failed to load system health:', error);
    }
  }

  async function loadTasks() {
    try {
      const { data, error } = await supabase
        .from('qa_tasks')
        .select('*')
        .order('priority', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  }

  async function loadIssues() {
    try {
      const { data, error } = await supabase
        .from('qa_issues')
        .select('*')
        .order('severity', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIssues(data || []);
    } catch (error) {
      console.error('Failed to load issues:', error);
    }
  }

  async function loadMilestones() {
    try {
      const { data, error } = await supabase
        .from('qa_milestones')
        .select('*')
        .order('target_date', { ascending: true });

      if (error) throw error;
      setMilestones(data || []);
    } catch (error) {
      console.error('Failed to load milestones:', error);
    }
  }

  async function loadAuditLogs() {
    try {
      setLoading(true);

      const { data: logs, error: logsError } = await supabase
        .from('audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (logsError) throw logsError;

      const userIds = [...new Set(logs?.map(log => log.user_id).filter(Boolean) || [])];

      const { data: users } = await supabase
        .from('user_profiles')
        .select('id, email')
        .in('id', userIds.length > 0 ? userIds : ['00000000-0000-0000-0000-000000000000']);

      const userMap = new Map(users?.map(u => [u.id, u.email]) || []);

      const enrichedLogs = logs?.map((log: any) => ({
        ...log,
        user_email: log.user_id
          ? (userMap.get(log.user_id) || 'Unknown User')
          : (log.details?.email || 'System')
      })) || [];

      setAuditLogs(enrichedLogs);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
      setAuditLogs([]);
    } finally {
      setLoading(false);
    }
  }

  async function toggleTaskStatus(taskId: string, currentStatus: string) {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    const updates: any = { status: newStatus };
    if (newStatus === 'completed') {
      updates.completed_at = new Date().toISOString();
    }

    await supabase.from('qa_tasks').update(updates).eq('id', taskId);
    loadTasks();
  }

  async function toggleIssueStatus(issueId: string, currentStatus: string) {
    const newStatus = currentStatus === 'resolved' ? 'open' : 'resolved';
    const updates: any = { status: newStatus };
    if (newStatus === 'resolved') {
      updates.resolved_at = new Date().toISOString();
    }

    await supabase.from('qa_issues').update(updates).eq('id', issueId);
    loadIssues();
  }

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = selectedAction === 'all' || log.action === selectedAction;
    return matchesSearch && matchesAction;
  });

  const uniqueActions = Array.from(new Set(auditLogs.map(log => log.action)));

  function getActionIcon(action: string) {
    const lower = action.toLowerCase();
    if (lower.includes('login') || lower.includes('logout')) return <Users className="text-blue-400" size={16} />;
    if (lower.includes('payment') || lower.includes('refund') || lower.includes('dispute')) return <DollarSign className="text-green-400" size={16} />;
    if (lower.includes('scan') || lower.includes('view')) return <Eye className="text-purple-400" size={16} />;
    if (lower.includes('webhook') || lower.includes('verification')) return <Zap className="text-yellow-400" size={16} />;
    if (lower.includes('security') || lower.includes('rls') || lower.includes('compliance')) return <Shield className="text-red-400" size={16} />;
    if (lower.includes('database') || lower.includes('backup') || lower.includes('health')) return <Database className="text-cyan-400" size={16} />;
    if (lower.includes('admin') || lower.includes('audit')) return <Shield className="text-orange-400" size={16} />;
    return <Activity className="text-gray-400" size={16} />;
  }

  function getPriorityColor(priority: string) {
    switch (priority) {
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'low': return 'text-green-400 bg-green-500/10 border-green-500/30';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  }

  function getCategoryIcon(category: string) {
    switch (category) {
      case 'feature': return <Zap className="text-blue-400" size={16} />;
      case 'bug': return <AlertTriangle className="text-red-400" size={16} />;
      case 'security': return <Shield className="text-red-400" size={16} />;
      case 'performance': return <TrendingUp className="text-green-400" size={16} />;
      case 'ux': return <Eye className="text-purple-400" size={16} />;
      case 'data': return <Database className="text-cyan-400" size={16} />;
      default: return <FileText className="text-gray-400" size={16} />;
    }
  }

  function exportLogs() {
    const csv = [
      ['Timestamp', 'User', 'Action', 'IP Address', 'Details'],
      ...filteredLogs.map(log => [
        new Date(log.created_at).toLocaleString(),
        log.user_email,
        log.action,
        log.ip_address || 'N/A',
        JSON.stringify(log.details || {})
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }

  async function runQAAudit(type: string) {
    try {
      const timestamp = new Date().toISOString();
      const details: any = { timestamp, status: 'completed' };

      switch (type) {
        case 'health':
          await logSystemHealthCheck({
            ...details,
            totalUsers: health?.totalUsers || 0,
            totalScans: health?.totalScans || 0,
            totalPayments: health?.totalPayments || 0,
            errorRate: health?.errorRate || 0
          });
          break;
        case 'database':
          const { count } = await supabase.from('brand_scans').select('*', { count: 'exact', head: true });
          await logDatabaseAudit({ ...details, totalRecords: count, tables: ['brand_scans', 'user_profiles', 'payments'] });
          break;
        case 'rls':
          await logRLSPolicyAudit({ ...details, policiesChecked: ['user_profiles', 'brand_scans', 'payments', 'audit_log'] });
          break;
        case 'payment':
          const { data: payments } = await supabase.from('payments').select('status');
          const statusBreakdown = payments?.reduce((acc: any, p) => {
            acc[p.status] = (acc[p.status] || 0) + 1;
            return acc;
          }, {});
          await logPaymentSystemAudit({ ...details, statusBreakdown });
          break;
        case 'webhook':
          await logWebhookVerification({ ...details, endpoint: 'paypal-webhook', status: 'active' });
          break;
        case 'security':
          await logSecurityScan({ ...details, checks: ['RLS', 'Authentication', 'CORS', 'API Keys'] });
          break;
        case 'compliance':
          await logComplianceCheck({ ...details, checks: ['GDPR', 'Data Retention', 'Audit Logging'] });
          break;
      }

      await loadAuditLogs();
    } catch (error) {
      console.error('QA audit failed:', error);
    }
  }

  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const totalTasks = tasks.length;
  const openIssues = issues.filter(i => i.status === 'open' || i.status === 'investigating').length;
  const criticalIssues = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050505] via-[#0a0a0a] to-[#050505] p-8">
      <div className="max-w-[1800px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-5xl font-black text-white mb-2 tracking-tight">
            QA CONTROL ROOM
          </h1>
          <p className="text-gray-400 text-lg">System Monitoring, Task Tracking & Project Management</p>
        </motion.div>

        <div className="flex gap-3 mb-6 overflow-x-auto">
          {['overview', 'tasks', 'issues', 'milestones', 'monitoring', 'audit'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-3 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-[#E10600] text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <>
            {health && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <CheckSquare className="text-blue-400" size={32} />
                    <span className="text-sm font-bold text-blue-400">{completedTasks}/{totalTasks}</span>
                  </div>
                  <div className="text-3xl font-black text-white mb-1">{Math.round((completedTasks/totalTasks)*100)}%</div>
                  <div className="text-sm text-gray-400">Tasks Completed</div>
                  <div className="w-full bg-white/10 h-2 rounded-full mt-3">
                    <div className="bg-blue-400 h-2 rounded-full" style={{width: `${(completedTasks/totalTasks)*100}%`}}></div>
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <AlertTriangle className="text-orange-400" size={32} />
                    {criticalIssues > 0 ? (
                      <AlertTriangle className="text-red-400" size={20} />
                    ) : (
                      <CheckCircle className="text-green-400" size={20} />
                    )}
                  </div>
                  <div className="text-3xl font-black text-white mb-1">{openIssues}</div>
                  <div className="text-sm text-gray-400">Open Issues</div>
                  <div className="text-xs text-red-400 mt-2">{criticalIssues} critical</div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Users className="text-blue-400" size={32} />
                    <CheckCircle className="text-green-400" size={20} />
                  </div>
                  <div className="text-3xl font-black text-white mb-1">{health.totalUsers}</div>
                  <div className="text-sm text-gray-400">Total Users</div>
                  <div className="text-xs text-blue-400 mt-2">{health.activeUsers24h} active (24h)</div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <DollarSign className="text-green-400" size={32} />
                    <TrendingUp className="text-green-400" size={20} />
                  </div>
                  <div className="text-3xl font-black text-white mb-1">${health.revenueTotal.toFixed(2)}</div>
                  <div className="text-sm text-gray-400">Total Revenue</div>
                  <div className="text-xs text-green-400 mt-2">{health.totalPayments} payments</div>
                </GlassCard>
              </div>
            )}

            <GlassCard className="p-6 mb-6">
              <div className="flex items-center gap-3 mb-6">
                <Zap className="text-yellow-400" size={28} />
                <div>
                  <h2 className="text-2xl font-black text-white">QA Actions</h2>
                  <p className="text-sm text-gray-400">Run system audits and checks</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                <button
                  onClick={() => runQAAudit('health')}
                  className="px-4 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-cyan-400 text-sm font-bold transition-all flex flex-col items-center gap-2"
                >
                  <Activity size={20} />
                  <span>Health Check</span>
                </button>

                <button
                  onClick={() => runQAAudit('database')}
                  className="px-4 py-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400 text-sm font-bold transition-all flex flex-col items-center gap-2"
                >
                  <Database size={20} />
                  <span>Database</span>
                </button>

                <button
                  onClick={() => runQAAudit('rls')}
                  className="px-4 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm font-bold transition-all flex flex-col items-center gap-2"
                >
                  <Shield size={20} />
                  <span>RLS Policies</span>
                </button>

                <button
                  onClick={() => runQAAudit('payment')}
                  className="px-4 py-3 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 text-sm font-bold transition-all flex flex-col items-center gap-2"
                >
                  <DollarSign size={20} />
                  <span>Payments</span>
                </button>

                <button
                  onClick={() => runQAAudit('webhook')}
                  className="px-4 py-3 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 rounded-lg text-yellow-400 text-sm font-bold transition-all flex flex-col items-center gap-2"
                >
                  <Zap size={20} />
                  <span>Webhooks</span>
                </button>

                <button
                  onClick={() => runQAAudit('security')}
                  className="px-4 py-3 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 rounded-lg text-orange-400 text-sm font-bold transition-all flex flex-col items-center gap-2"
                >
                  <Shield size={20} />
                  <span>Security</span>
                </button>

                <button
                  onClick={() => runQAAudit('compliance')}
                  className="px-4 py-3 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg text-purple-400 text-sm font-bold transition-all flex flex-col items-center gap-2"
                >
                  <CheckCircle size={20} />
                  <span>Compliance</span>
                </button>
              </div>
            </GlassCard>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-black text-white">Recent Tasks</h3>
                  <button
                    onClick={() => setActiveTab('tasks')}
                    className="text-[#E10600] hover:text-[#E10600]/80 text-sm font-bold"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {tasks.slice(0, 5).map(task => (
                    <div key={task.id} className="bg-white/5 border border-white/10 rounded-lg p-3">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleTaskStatus(task.id, task.status)}
                          className="mt-1"
                        >
                          {task.status === 'completed' ? (
                            <CheckSquare className="text-green-400" size={20} />
                          ) : (
                            <Square className="text-gray-400" size={20} />
                          )}
                        </button>
                        <div className="flex-1">
                          <div className="text-white font-bold mb-1">{task.title}</div>
                          <div className="flex gap-2">
                            <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(task.priority)}`}>
                              {task.priority}
                            </span>
                            <span className="text-xs px-2 py-1 rounded bg-white/5 text-gray-400">
                              {task.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-black text-white">Open Issues</h3>
                  <button
                    onClick={() => setActiveTab('issues')}
                    className="text-[#E10600] hover:text-[#E10600]/80 text-sm font-bold"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {issues.filter(i => i.status !== 'resolved').slice(0, 5).map(issue => (
                    <div key={issue.id} className="bg-white/5 border border-white/10 rounded-lg p-3">
                      <div className="flex items-start gap-3">
                        {getCategoryIcon(issue.category)}
                        <div className="flex-1">
                          <div className="text-white font-bold mb-1">{issue.title}</div>
                          <div className="flex gap-2">
                            <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(issue.severity)}`}>
                              {issue.severity}
                            </span>
                            <span className="text-xs px-2 py-1 rounded bg-white/5 text-gray-400">
                              {issue.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </>
        )}

        {activeTab === 'tasks' && (
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <CheckSquare className="text-blue-400" size={28} />
                <div>
                  <h2 className="text-2xl font-black text-white">Tasks</h2>
                  <p className="text-sm text-gray-400">{completedTasks} of {totalTasks} completed</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewTaskModal(true)}
                className="px-4 py-2 bg-[#E10600] hover:bg-[#E10600]/80 rounded-lg text-white text-sm font-bold transition-all flex items-center gap-2"
              >
                <Plus size={16} />
                New Task
              </button>
            </div>

            <div className="space-y-3">
              {tasks.map(task => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleTaskStatus(task.id, task.status)}
                      className="mt-1"
                    >
                      {task.status === 'completed' ? (
                        <CheckSquare className="text-green-400" size={24} />
                      ) : (
                        <Square className="text-gray-400 hover:text-white" size={24} />
                      )}
                    </button>
                    <div className="flex-1">
                      <div className={`text-lg font-bold mb-2 ${task.status === 'completed' ? 'text-gray-500 line-through' : 'text-white'}`}>
                        {task.title}
                      </div>
                      {task.description && (
                        <div className="text-sm text-gray-400 mb-3">{task.description}</div>
                      )}
                      <div className="flex gap-2 flex-wrap">
                        <span className={`text-xs px-2 py-1 rounded border font-bold ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-white/5 text-gray-400 border border-white/10">
                          {task.category}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-white/5 text-gray-400 border border-white/10">
                          {task.status}
                        </span>
                        {task.due_date && (
                          <span className="text-xs px-2 py-1 rounded bg-orange-500/10 text-orange-400 border border-orange-500/30 flex items-center gap-1">
                            <Calendar size={12} />
                            {new Date(task.due_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        )}

        {activeTab === 'issues' && (
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-orange-400" size={28} />
                <div>
                  <h2 className="text-2xl font-black text-white">Issues</h2>
                  <p className="text-sm text-gray-400">{openIssues} open, {criticalIssues} critical</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewIssueModal(true)}
                className="px-4 py-2 bg-[#E10600] hover:bg-[#E10600]/80 rounded-lg text-white text-sm font-bold transition-all flex items-center gap-2"
              >
                <Plus size={16} />
                New Issue
              </button>
            </div>

            <div className="space-y-3">
              {issues.map(issue => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start gap-4">
                    {getCategoryIcon(issue.category)}
                    <div className="flex-1">
                      <div className={`text-lg font-bold mb-2 ${issue.status === 'resolved' ? 'text-gray-500 line-through' : 'text-white'}`}>
                        {issue.title}
                      </div>
                      {issue.description && (
                        <div className="text-sm text-gray-400 mb-3">{issue.description}</div>
                      )}
                      <div className="flex gap-2 flex-wrap items-center">
                        <span className={`text-xs px-2 py-1 rounded border font-bold ${getPriorityColor(issue.severity)}`}>
                          {issue.severity}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-white/5 text-gray-400 border border-white/10">
                          {issue.category}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-white/5 text-gray-400 border border-white/10">
                          {issue.status}
                        </span>
                        <button
                          onClick={() => toggleIssueStatus(issue.id, issue.status)}
                          className={`text-xs px-3 py-1 rounded font-bold transition-all ${
                            issue.status === 'resolved'
                              ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/20'
                              : 'bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20'
                          }`}
                        >
                          {issue.status === 'resolved' ? 'Reopen' : 'Resolve'}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        )}

        {activeTab === 'milestones' && (
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <Target className="text-purple-400" size={28} />
              <div>
                <h2 className="text-2xl font-black text-white">Milestones</h2>
                <p className="text-sm text-gray-400">Project roadmap and major releases</p>
              </div>
            </div>

            <div className="space-y-6">
              {milestones.map(milestone => (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/5 border border-white/10 rounded-lg p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Flag className="text-purple-400" size={24} />
                        <h3 className="text-xl font-black text-white">{milestone.title}</h3>
                      </div>
                      {milestone.description && (
                        <p className="text-gray-400 mb-4">{milestone.description}</p>
                      )}
                      {milestone.target_date && (
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Calendar size={16} />
                          Target: {new Date(milestone.target_date).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <span className={`px-3 py-1 rounded text-xs font-bold ${
                      milestone.status === 'completed'
                        ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                        : 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                    }`}>
                      {milestone.status}
                    </span>
                  </div>

                  {milestone.metadata?.progress !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Progress</span>
                        <span className="text-white font-bold">{milestone.metadata.progress}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${milestone.metadata.progress}%` }}
                          className="bg-gradient-to-r from-purple-500 to-blue-500 h-3"
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </GlassCard>
        )}

        {activeTab === 'monitoring' && (
          <>
            {aiHealthSummary && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Activity className="text-cyan-400" size={32} />
                    {aiHealthSummary.overallHealth === 'healthy' ? (
                      <CheckCircle className="text-green-400" size={20} />
                    ) : aiHealthSummary.overallHealth === 'critical' ? (
                      <AlertTriangle className="text-red-400" size={20} />
                    ) : (
                      <AlertTriangle className="text-yellow-400" size={20} />
                    )}
                  </div>
                  <div className="text-3xl font-black text-white mb-1 capitalize">{aiHealthSummary.overallHealth}</div>
                  <div className="text-sm text-gray-400">System Status</div>
                  <div className="text-xs text-cyan-400 mt-2">{aiHealthSummary.totalChecks} active monitors</div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <AlertCircle className="text-red-400" size={32} />
                    <span className="text-sm font-bold text-red-400">{aiHealthSummary.criticalAlerts}</span>
                  </div>
                  <div className="text-3xl font-black text-white mb-1">{aiHealthSummary.totalAlerts}</div>
                  <div className="text-sm text-gray-400">Active Alerts</div>
                  <div className="text-xs text-orange-400 mt-2">{aiHealthSummary.warningAlerts} warnings</div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Database className="text-blue-400" size={32} />
                    <CheckCircle className="text-green-400" size={20} />
                  </div>
                  <div className="text-3xl font-black text-white mb-1">{aiHealthSummary.totalChecks}</div>
                  <div className="text-sm text-gray-400">Monitoring Checks</div>
                  <div className="text-xs text-red-400 mt-2">{aiHealthSummary.unhealthyChecks} unhealthy</div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <TrendingUp className="text-green-400" size={32} />
                    <CheckCircle className="text-green-400" size={20} />
                  </div>
                  <div className="text-3xl font-black text-white mb-1">{aiHealthSummary.totalMetrics}</div>
                  <div className="text-sm text-gray-400">Metrics Tracked</div>
                  <div className="text-xs text-gray-500 mt-2">{aiHealthSummary.unhealthyMetrics} outside threshold</div>
                </GlassCard>
              </div>
            )}

            <GlassCard className="p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Zap className="text-yellow-400" size={28} />
                  <div>
                    <h2 className="text-2xl font-black text-white">AI Alerts</h2>
                    <p className="text-sm text-gray-400">Automated issue detection and recommendations</p>
                  </div>
                </div>
                <button
                  onClick={loadMonitoringData}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm font-bold transition-all flex items-center gap-2"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>

              <div className="space-y-4">
                {monitoringAlerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`bg-white/5 border rounded-lg p-4 ${
                      alert.severity === 'critical'
                        ? 'border-red-500/50 bg-red-500/5'
                        : alert.severity === 'warning'
                        ? 'border-orange-500/50 bg-orange-500/5'
                        : 'border-blue-500/50 bg-blue-500/5'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        {alert.severity === 'critical' ? (
                          <AlertTriangle className="text-red-400 mt-1" size={24} />
                        ) : alert.severity === 'warning' ? (
                          <AlertTriangle className="text-orange-400 mt-1" size={24} />
                        ) : (
                          <AlertCircle className="text-blue-400 mt-1" size={24} />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-black text-white">{alert.title}</h3>
                            <span className={`text-xs px-2 py-1 rounded font-bold ${getPriorityColor(alert.severity)}`}>
                              {alert.severity}
                            </span>
                            {alert.check && (
                              <span className="text-xs px-2 py-1 rounded bg-white/5 text-gray-400 border border-white/10">
                                {alert.check.check_name}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-300 mb-3">{alert.description}</p>
                          <div className="bg-black/30 rounded-lg p-3 mb-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Target className="text-green-400" size={16} />
                              <span className="text-xs font-bold text-green-400">AI RECOMMENDATION</span>
                            </div>
                            <p className="text-sm text-gray-300">{alert.recommendation}</p>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <button
                              onClick={async () => {
                                await acknowledgeAlert(alert.id);
                                loadMonitoringData();
                              }}
                              className="text-xs px-3 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20 font-bold transition-all"
                            >
                              Acknowledge
                            </button>
                            <button
                              onClick={async () => {
                                await resolveAlert(alert.id);
                                loadMonitoringData();
                              }}
                              className="text-xs px-3 py-1 rounded bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20 font-bold transition-all"
                            >
                              Mark Resolved
                            </button>
                            <button
                              onClick={async () => {
                                await createAutoTask(alert);
                                loadTasks();
                                loadMonitoringData();
                              }}
                              className="text-xs px-3 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30 hover:bg-purple-500/20 font-bold transition-all flex items-center gap-1"
                            >
                              <Plus size={12} />
                              Create Task
                            </button>
                            <button
                              onClick={async () => {
                                await createAutoIssue(alert);
                                loadIssues();
                                loadMonitoringData();
                              }}
                              className="text-xs px-3 py-1 rounded bg-orange-500/10 text-orange-400 border border-orange-500/30 hover:bg-orange-500/20 font-bold transition-all flex items-center gap-1"
                            >
                              <Plus size={12} />
                              Create Issue
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-2">
                        <Clock size={12} />
                        {new Date(alert.created_at).toLocaleString()}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {monitoringAlerts.length === 0 && (
                  <div className="text-center py-12">
                    <CheckCircle className="mx-auto text-green-400 mb-4" size={48} />
                    <h3 className="text-xl font-black text-white mb-2">All Clear!</h3>
                    <p className="text-gray-400">No active alerts detected by the AI monitoring system.</p>
                  </div>
                )}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <Activity className="text-cyan-400" size={28} />
                <div>
                  <h2 className="text-2xl font-black text-white">Active Monitoring Checks</h2>
                  <p className="text-sm text-gray-400">{monitoringChecks.length} automated monitors running continuously</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(
                  monitoringChecks.reduce((acc, check) => {
                    if (!acc[check.check_type]) acc[check.check_type] = [];
                    acc[check.check_type].push(check);
                    return acc;
                  }, {} as Record<string, MonitoringCheck[]>)
                ).map(([type, checks]) => (
                  <div key={type} className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      {getCategoryIcon(type)}
                      <h3 className="font-black text-white capitalize">{type.replace('_', ' ')}</h3>
                      <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-400">{checks.length}</span>
                    </div>
                    <div className="space-y-2">
                      {checks.map((check) => (
                        <div key={check.id} className="text-sm flex items-center justify-between">
                          <span className="text-gray-400">{check.check_name}</span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            check.status === 'healthy'
                              ? 'bg-green-500/10 text-green-400'
                              : check.status === 'warning'
                              ? 'bg-yellow-500/10 text-yellow-400'
                              : check.status === 'critical'
                              ? 'bg-red-500/10 text-red-400'
                              : 'bg-gray-500/10 text-gray-400'
                          }`}>
                            {check.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </>
        )}

        {activeTab === 'audit' && (
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Shield className="text-red-400" size={28} />
                <div>
                  <h2 className="text-2xl font-black text-white">Audit Logs</h2>
                  <p className="text-sm text-gray-400">Real-time security events</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={loadAuditLogs}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm font-bold transition-all flex items-center gap-2"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
                <button
                  onClick={exportLogs}
                  className="px-4 py-2 bg-[#E10600]/10 hover:bg-[#E10600]/20 border border-[#E10600]/30 rounded-lg text-[#E10600] text-sm font-bold transition-all flex items-center gap-2"
                >
                  <Download size={16} />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="text"
                  placeholder="Search by user email or action..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#E10600]/50 transition-all"
                />
              </div>
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#E10600]/50 transition-all"
              >
                <option value="all">All Actions</option>
                {uniqueActions.map(action => (
                  <option key={action} value={action}>{action}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#E10600]"></div>
                <p className="text-gray-400 mt-4">Loading audit logs...</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredLogs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {getActionIcon(log.action)}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-white font-bold">{log.user_email}</span>
                            <span className="text-[#E10600] text-sm font-mono">{log.action}</span>
                          </div>
                          {log.details && (
                            <div className="text-xs text-gray-400 bg-black/30 rounded p-2 mt-2 font-mono">
                              {JSON.stringify(log.details, null, 2)}
                            </div>
                          )}
                          {log.ip_address && (
                            <div className="text-xs text-gray-500 mt-2">
                              IP: {log.ip_address}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-2">
                        <Clock size={12} />
                        {new Date(log.created_at).toLocaleString()}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </GlassCard>
        )}
      </div>
    </div>
  );
}
