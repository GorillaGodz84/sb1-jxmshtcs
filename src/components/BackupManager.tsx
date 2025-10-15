import { useState, useEffect } from 'react';
import { Database, Download, Upload, Trash2, Clock, HardDrive, CheckCircle, XCircle, AlertTriangle, Calendar, PlayCircle, PauseCircle, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';

interface Backup {
  id: string;
  backup_name: string;
  backup_type: string;
  status: string;
  tables_backed_up: string[];
  total_records: number;
  backup_size_bytes: number;
  created_at: string;
  completed_at: string;
  restore_point_name: string;
  error_message?: string;
}

interface BackupStats {
  total_backups: number;
  successful_backups: number;
  failed_backups: number;
  total_size_gb: number;
  latest_backup: string;
  oldest_backup: string;
}

interface ScheduleStatus {
  schedule_active: boolean;
  job_name?: string;
  schedule?: string;
  active?: boolean;
  last_start_time?: string;
  error?: string;
  message?: string;
}

interface BackupRun {
  run_time: string;
  status: string;
  duration: string;
  return_message: string;
}

export default function BackupManager() {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [stats, setStats] = useState<BackupStats | null>(null);
  const [scheduleStatus, setScheduleStatus] = useState<ScheduleStatus | null>(null);
  const [recentRuns, setRecentRuns] = useState<BackupRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  useEffect(() => {
    loadBackups();
    loadStats();
    loadScheduleStatus();
    loadRecentRuns();
  }, []);

  const loadBackups = async () => {
    try {
      const { data, error } = await supabase
        .from('database_backups')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setBackups(data || []);
    } catch (err: any) {
      console.error('Error loading backups:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const { data, error } = await supabase.rpc('get_backup_statistics');
      if (error) throw error;
      setStats(data);
    } catch (err: any) {
      console.error('Error loading stats:', err);
    }
  };

  const loadScheduleStatus = async () => {
    try {
      const { data, error } = await supabase.rpc('get_backup_schedule_status');
      if (error) throw error;
      setScheduleStatus(data);
    } catch (err: any) {
      console.error('Error loading schedule status:', err);
      setScheduleStatus({
        schedule_active: false,
        error: err.message,
        message: 'Unable to load schedule status'
      });
    }
  };

  const loadRecentRuns = async () => {
    try {
      const { data, error } = await supabase.rpc('get_recent_backup_runs', { limit_count: 5 });
      if (error) throw error;
      setRecentRuns(data || []);
    } catch (err: any) {
      console.error('Error loading recent runs:', err);
    }
  };

  const refreshScheduleStatus = async () => {
    setLoadingSchedule(true);
    await loadScheduleStatus();
    await loadRecentRuns();
    setLoadingSchedule(false);
  };

  const createBackup = async () => {
    setCreating(true);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/backup-database`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ backupType: 'manual' })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Backup failed');
      }

      await loadBackups();
      await loadStats();
    } catch (err: any) {
      console.error('Error creating backup:', err);
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const restoreBackup = async (backupId: string, backupName: string) => {
    if (!confirm(`Are you sure you want to restore from "${backupName}"? This will overwrite current data.`)) {
      return;
    }

    setRestoring(backupId);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/restore-database`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            backupId,
            mode: 'overwrite'
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Restore failed');
      }

      alert(`Successfully restored ${result.restore.total_records} records from ${result.restore.tables_restored} tables.`);
      await loadBackups();
    } catch (err: any) {
      console.error('Error restoring backup:', err);
      setError(err.message);
    } finally {
      setRestoring(null);
    }
  };

  const deleteBackup = async (backupId: string, backupName: string) => {
    if (!confirm(`Are you sure you want to delete backup "${backupName}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('database_backups')
        .delete()
        .eq('id', backupId);

      if (error) throw error;

      await loadBackups();
      await loadStats();
    } catch (err: any) {
      console.error('Error deleting backup:', err);
      setError(err.message);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="text-green-400" size={20} />;
      case 'failed': return <XCircle className="text-red-400" size={20} />;
      case 'in_progress': return <Clock className="text-yellow-400" size={20} />;
      default: return <AlertTriangle className="text-gray-400" size={20} />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-gray-400">Loading backups...</div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white mb-2">Database Backups</h1>
          <p className="text-gray-400">Automated daily backups with point-in-time restore</p>
        </div>
        <button
          onClick={createBackup}
          disabled={creating}
          className="px-6 py-3 bg-gradient-to-r from-[#E10600] to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold rounded-xl transition-all disabled:opacity-50 flex items-center gap-2"
        >
          <Database size={20} />
          {creating ? 'Creating...' : 'Create Backup'}
        </button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400"
        >
          {error}
        </motion.div>
      )}

      {/* Automated Backup Schedule Status */}
      <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="text-[#E10600]" size={28} />
              <div>
                <h2 className="text-2xl font-black text-white">Automated Backup Schedule</h2>
                <p className="text-sm text-gray-400 mt-1">Daily backups with pg_cron</p>
              </div>
            </div>
            <button
              onClick={refreshScheduleStatus}
              disabled={loadingSchedule}
              className="p-3 bg-white/10 hover:bg-white/15 rounded-xl transition-all disabled:opacity-50"
              title="Refresh status"
            >
              <RefreshCw className={loadingSchedule ? 'animate-spin' : ''} size={20} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {scheduleStatus && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Schedule Status Card */}
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <div className="flex items-center gap-4 mb-4">
                  {scheduleStatus.schedule_active ? (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                      <PlayCircle className="text-white" size={32} />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                      <PauseCircle className="text-white" size={32} />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">
                      {scheduleStatus.schedule_active ? 'Active' : 'Inactive'}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {scheduleStatus.schedule_active ? 'Automated backups enabled' : 'No automated schedule'}
                    </p>
                  </div>
                </div>

                {scheduleStatus.schedule_active && scheduleStatus.schedule && (
                  <div className="space-y-3 pt-4 border-t border-white/10">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Schedule (Cron)</p>
                      <p className="text-sm font-mono text-white bg-black/30 px-3 py-2 rounded-lg">
                        {scheduleStatus.schedule}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">Daily at 2:00 AM UTC</p>
                    </div>
                    {scheduleStatus.last_start_time && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Last Run</p>
                        <p className="text-sm text-white">
                          {new Date(scheduleStatus.last_start_time).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {!scheduleStatus.schedule_active && (
                  <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <p className="text-sm text-yellow-400 mb-2">
                      {scheduleStatus.message || 'Automated backups not configured'}
                    </p>
                    {scheduleStatus.error && (
                      <p className="text-xs text-gray-400 font-mono mt-2">
                        Error: {scheduleStatus.error}
                      </p>
                    )}
                    <div className="mt-3 text-xs text-gray-400">
                      <p className="mb-1">To enable automated backups:</p>
                      <ol className="list-decimal list-inside space-y-1 ml-2">
                        <li>Enable pg_cron in Database → Extensions</li>
                        <li>Enable http extension</li>
                        <li>Run migration 20251011235000</li>
                      </ol>
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Runs Card */}
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <h3 className="text-lg font-bold text-white mb-4">Recent Scheduled Runs</h3>
                {recentRuns.length > 0 ? (
                  <div className="space-y-3">
                    {recentRuns.map((run, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          {run.status === 'succeeded' ? (
                            <CheckCircle className="text-green-400" size={20} />
                          ) : (
                            <XCircle className="text-red-400" size={20} />
                          )}
                          <div>
                            <p className="text-sm text-white">
                              {new Date(run.run_time).toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-400">
                              Duration: {run.duration || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                          run.status === 'succeeded'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {run.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <Clock size={40} className="mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No scheduled runs yet</p>
                    <p className="text-xs mt-1">First run will appear after schedule executes</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <Database className="text-blue-400" size={24} />
              <h3 className="text-gray-400 text-sm font-semibold">Total Backups</h3>
            </div>
            <p className="text-3xl font-black text-white">{stats.total_backups}</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="text-green-400" size={24} />
              <h3 className="text-gray-400 text-sm font-semibold">Successful</h3>
            </div>
            <p className="text-3xl font-black text-white">{stats.successful_backups}</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <HardDrive className="text-purple-400" size={24} />
              <h3 className="text-gray-400 text-sm font-semibold">Total Size</h3>
            </div>
            <p className="text-3xl font-black text-white">{stats.total_size_gb} GB</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="text-yellow-400" size={24} />
              <h3 className="text-gray-400 text-sm font-semibold">Latest Backup</h3>
            </div>
            <p className="text-lg font-bold text-white">
              {stats.latest_backup ? new Date(stats.latest_backup).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Records</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Size</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Created</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {backups.map((backup) => (
                <tr key={backup.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(backup.status)}
                      <span className="text-sm text-gray-400 capitalize">{backup.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-white">{backup.backup_name}</div>
                    {backup.error_message && (
                      <div className="text-xs text-red-400 mt-1">{backup.error_message}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      backup.backup_type === 'manual'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-green-500/20 text-green-400'
                    }`}>
                      {backup.backup_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">
                    {backup.total_records.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">
                    {formatBytes(backup.backup_size_bytes)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">
                    {new Date(backup.created_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {backup.status === 'completed' && (
                        <button
                          onClick={() => restoreBackup(backup.id, backup.backup_name)}
                          disabled={restoring === backup.id}
                          className="p-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-all disabled:opacity-50"
                          title="Restore from this backup"
                        >
                          <Upload size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => deleteBackup(backup.id, backup.backup_name)}
                        className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all"
                        title="Delete backup"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {backups.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No backups yet. Create your first backup to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
