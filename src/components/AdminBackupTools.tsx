import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  Database,
  Users,
  FileText,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Loader,
  HardDrive,
  Archive
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GlassCard } from './futuristic';

export function AdminBackupTools() {
  const [loading, setLoading] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  async function exportTable(tableName: string, fileName: string) {
    try {
      setLoading(tableName);
      setStatus(null);

      const { data, error } = await supabase
        .from(tableName)
        .select('*');

      if (error) throw error;

      if (!data || data.length === 0) {
        setStatus({ type: 'error', message: `No data found in ${tableName}` });
        return;
      }

      // Convert to CSV
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row =>
          headers.map(header => {
            const value = row[header];
            // Escape commas and quotes
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value === null || value === undefined ? '' : value;
          }).join(',')
        )
      ].join('\n');

      // Download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileName}-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      setStatus({ type: 'success', message: `Exported ${data.length} records from ${tableName}` });
    } catch (error) {
      console.error(`Error exporting ${tableName}:`, error);
      setStatus({ type: 'error', message: `Failed to export ${tableName}` });
    } finally {
      setLoading(null);
    }
  }

  async function exportAllData() {
    try {
      setLoading('all');
      setStatus(null);

      const tables = [
        { name: 'user_profiles', key: 'users' },
        { name: 'brand_scans', key: 'scans' },
        { name: 'social_scans', key: 'social_scans' },
        { name: 'payments', key: 'payments' },
        { name: 'premium_analyses', key: 'analyses' },
        { name: 'coupon_codes', key: 'coupons' },
        { name: 'audit_log', key: 'audit_logs' }
      ];

      const allData: Record<string, any> = {};
      let totalRecords = 0;

      for (const table of tables) {
        const { data, error } = await supabase
          .from(table.name)
          .select('*');

        if (!error && data) {
          allData[table.key] = data;
          totalRecords += data.length;
        }
      }

      // Add metadata
      allData.metadata = {
        exportDate: new Date().toISOString(),
        totalRecords,
        tables: Object.keys(allData).filter(k => k !== 'metadata'),
        version: '1.0.0'
      };

      // Create JSON backup
      const json = JSON.stringify(allData, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `alpha-brand-ai-backup-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);

      setStatus({ type: 'success', message: `Exported ${totalRecords} total records from ${tables.length} tables` });
    } catch (error) {
      console.error('Error exporting all data:', error);
      setStatus({ type: 'error', message: 'Failed to export all data' });
    } finally {
      setLoading(null);
    }
  }

  async function exportUserData(userId?: string) {
    try {
      setLoading('user');
      setStatus(null);

      // If no userId provided, export all users
      const userQuery = supabase.from('user_profiles').select('*');
      if (userId) {
        userQuery.eq('id', userId);
      }

      const { data: users, error: userError } = await userQuery;
      if (userError) throw userError;

      if (!users || users.length === 0) {
        setStatus({ type: 'error', message: 'No users found' });
        return;
      }

      const exportData = await Promise.all(users.map(async (user) => {
        // Get all user's data
        const [scans, socialScans, payments, analyses] = await Promise.all([
          supabase.from('brand_scans').select('*').eq('user_id', user.id),
          supabase.from('social_scans').select('*').eq('user_id', user.id),
          supabase.from('payments').select('*').eq('user_id', user.id),
          supabase.from('premium_analyses').select('*').eq('user_id', user.id)
        ]);

        return {
          user,
          scans: scans.data || [],
          socialScans: socialScans.data || [],
          payments: payments.data || [],
          analyses: analyses.data || []
        };
      }));

      const json = JSON.stringify(exportData, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `user-data-export-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);

      setStatus({ type: 'success', message: `Exported data for ${users.length} user(s)` });
    } catch (error) {
      console.error('Error exporting user data:', error);
      setStatus({ type: 'error', message: 'Failed to export user data' });
    } finally {
      setLoading(null);
    }
  }

  const exportOptions = [
    {
      id: 'users',
      name: 'User Profiles',
      icon: Users,
      description: 'Export all user account data',
      table: 'user_profiles',
      fileName: 'users',
      color: 'blue'
    },
    {
      id: 'scans',
      name: 'Brand Scans',
      icon: FileText,
      description: 'Export all brand scan results',
      table: 'brand_scans',
      fileName: 'brand-scans',
      color: 'purple'
    },
    {
      id: 'payments',
      name: 'Payment Records',
      icon: DollarSign,
      description: 'Export payment transaction history',
      table: 'payments',
      fileName: 'payments',
      color: 'green'
    },
    {
      id: 'audit',
      name: 'Audit Logs',
      icon: Archive,
      description: 'Export security audit logs',
      table: 'audit_log',
      fileName: 'audit-logs',
      color: 'red'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black text-white mb-2">Backup & Export Tools</h2>
        <p className="text-gray-400">Download database backups for compliance and disaster recovery</p>
      </div>

      {status && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg border flex items-center gap-3 ${
            status.type === 'success'
              ? 'bg-green-500/10 border-green-500/30 text-green-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          <span className="font-semibold">{status.message}</span>
        </motion.div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-[#E10600]/10 border border-[#E10600]/30 rounded-lg">
              <Database className="text-[#E10600]" size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">Full Backup</h3>
              <p className="text-sm text-gray-400">Export entire database</p>
            </div>
          </div>
          <button
            onClick={exportAllData}
            disabled={loading === 'all'}
            className="w-full px-4 py-3 bg-[#E10600] hover:bg-[#C10500] disabled:bg-gray-600 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2"
          >
            {loading === 'all' ? (
              <>
                <Loader className="animate-spin" size={20} />
                Exporting...
              </>
            ) : (
              <>
                <Download size={20} />
                Download Full Backup
              </>
            )}
          </button>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <Users className="text-blue-400" size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">User Data Export</h3>
              <p className="text-sm text-gray-400">GDPR compliance export</p>
            </div>
          </div>
          <button
            onClick={() => exportUserData()}
            disabled={loading === 'user'}
            className="w-full px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2"
          >
            {loading === 'user' ? (
              <>
                <Loader className="animate-spin" size={20} />
                Exporting...
              </>
            ) : (
              <>
                <Download size={20} />
                Export All User Data
              </>
            )}
          </button>
        </GlassCard>
      </div>

      {/* Individual Table Exports */}
      <div>
        <h3 className="text-2xl font-black text-white mb-4">Export Individual Tables</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exportOptions.map((option) => (
            <GlassCard key={option.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 bg-${option.color}-500/10 border border-${option.color}-500/30 rounded`}>
                    <option.icon className={`text-${option.color}-400`} size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-white">{option.name}</div>
                    <div className="text-xs text-gray-400">{option.description}</div>
                  </div>
                </div>
                <button
                  onClick={() => exportTable(option.table, option.fileName)}
                  disabled={loading === option.table}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm font-bold transition-all flex items-center gap-2"
                >
                  {loading === option.table ? (
                    <Loader className="animate-spin" size={16} />
                  ) : (
                    <Download size={16} />
                  )}
                  {loading === option.table ? 'Exporting...' : 'CSV'}
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Important Notes */}
      <GlassCard className="p-6">
        <div className="flex items-start gap-4">
          <HardDrive className="text-yellow-400 flex-shrink-0 mt-1" size={24} />
          <div>
            <h3 className="text-lg font-black text-white mb-2">Important Backup Notes</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-[#E10600] mt-1">•</span>
                <span>Backups include all data except passwords (encrypted)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E10600] mt-1">•</span>
                <span>Store backups securely and encrypt if storing long-term</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E10600] mt-1">•</span>
                <span>Recommended: Weekly full backups, daily incremental backups</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E10600] mt-1">•</span>
                <span>User data exports support GDPR compliance requests</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E10600] mt-1">•</span>
                <span>JSON format for full backups, CSV for individual tables</span>
              </li>
            </ul>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
