import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Ticket, Plus, Trash2, Edit2, Check, X, TrendingUp, Users, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

interface Coupon {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  applies_to: string[];
  max_uses: number | null;
  max_uses_per_customer: number | null;
  times_used: number;
  valid_from: string;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}

const SCAN_MODES = [
  { value: 'scan', label: 'Quick Scan ($29)' },
  { value: 'fullbreakdown', label: 'Full Breakdown ($199)' },
  { value: 'alphaedition', label: 'Alpha Strategy ($699)' },
  { value: 'socialscanner', label: 'Social Scanner ($99.99)' }
];

export function CouponManager() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: '',
    applies_to: [] as string[],
    max_uses: '',
    max_uses_per_customer: '',
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '',
    is_active: true
  });

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async () => {
    try {
      const { data, error } = await supabase
        .from('coupon_codes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCoupons(data || []);
    } catch (error) {
      console.error('Error loading coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const couponData = {
        code: formData.code.toUpperCase(),
        description: formData.description,
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount_value),
        applies_to: formData.applies_to,
        max_uses: formData.max_uses ? parseInt(formData.max_uses) : null,
        max_uses_per_customer: formData.max_uses_per_customer ? parseInt(formData.max_uses_per_customer) : null,
        valid_from: new Date(formData.valid_from).toISOString(),
        valid_until: formData.valid_until ? new Date(formData.valid_until).toISOString() : null,
        is_active: formData.is_active,
        created_by: user.id
      };

      if (editingCoupon) {
        const { error } = await supabase
          .from('coupon_codes')
          .update(couponData)
          .eq('id', editingCoupon.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('coupon_codes')
          .insert(couponData);

        if (error) throw error;
      }

      resetForm();
      loadCoupons();
    } catch (error) {
      console.error('Error saving coupon:', error);
      alert('Failed to save coupon');
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      description: coupon.description,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value.toString(),
      applies_to: coupon.applies_to,
      max_uses: coupon.max_uses?.toString() || '',
      max_uses_per_customer: coupon.max_uses_per_customer?.toString() || '',
      valid_from: new Date(coupon.valid_from).toISOString().split('T')[0],
      valid_until: coupon.valid_until ? new Date(coupon.valid_until).toISOString().split('T')[0] : '',
      is_active: coupon.is_active
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;

    try {
      const { error } = await supabase
        .from('coupon_codes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadCoupons();
    } catch (error) {
      console.error('Error deleting coupon:', error);
      alert('Failed to delete coupon');
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discount_type: 'percentage',
      discount_value: '',
      applies_to: [],
      max_uses: '',
      max_uses_per_customer: '',
      valid_from: new Date().toISOString().split('T')[0],
      valid_until: '',
      is_active: true
    });
    setShowCreateForm(false);
    setEditingCoupon(null);
  };

  const toggleScanMode = (mode: string) => {
    setFormData(prev => ({
      ...prev,
      applies_to: prev.applies_to.includes(mode)
        ? prev.applies_to.filter(m => m !== mode)
        : [...prev.applies_to, mode]
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white">Loading coupons...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Coupon Manager</h2>
          <p className="text-gg-silver">Create and manage discount codes for all scans</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-2 px-6 py-3 bg-gg-red text-white font-bold rounded-lg hover:bg-gg-red/80 transition-all"
        >
          {showCreateForm ? <X size={20} /> : <Plus size={20} />}
          {showCreateForm ? 'Cancel' : 'Create Coupon'}
        </button>
      </div>

      {showCreateForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-gg-red/30 rounded-2xl p-8"
        >
          <h3 className="text-2xl font-black text-white mb-6">
            {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Coupon Code
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                  placeholder="e.g., SAVE20"
                  required
                />
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                  placeholder="Internal description"
                  required
                />
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Discount Type
                </label>
                <select
                  value={formData.discount_type}
                  onChange={(e) => setFormData({ ...formData, discount_type: e.target.value as 'percentage' | 'fixed' })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ($)</option>
                </select>
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Discount Value
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.discount_value}
                  onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                  placeholder={formData.discount_type === 'percentage' ? '20' : '10.00'}
                  required
                />
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Valid From
                </label>
                <input
                  type="date"
                  value={formData.valid_from}
                  onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Valid Until (Optional)
                </label>
                <input
                  type="date"
                  value={formData.valid_until}
                  onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Max Uses (Optional)
                </label>
                <input
                  type="number"
                  value={formData.max_uses}
                  onChange={(e) => setFormData({ ...formData, max_uses: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                  placeholder="Unlimited"
                />
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Per Customer (Optional)
                </label>
                <input
                  type="number"
                  value={formData.max_uses_per_customer}
                  onChange={(e) => setFormData({ ...formData, max_uses_per_customer: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-gg-silver/30 rounded-lg text-white focus:border-gg-red focus:outline-none"
                  placeholder="Unlimited per customer"
                />
              </div>

              <div>
                <label className="block text-gg-silver text-sm font-bold mb-2">
                  Status
                </label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gg-red/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gg-red"></div>
                  <span className="ml-3 text-sm font-bold text-white">
                    {formData.is_active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-gg-silver text-sm font-bold mb-3">
                Applies To (Select scan types)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {SCAN_MODES.map((mode) => (
                  <label
                    key={mode.value}
                    className="flex items-center gap-3 p-3 bg-black/30 border border-gg-silver/20 rounded-lg cursor-pointer hover:border-gg-red/50 transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={formData.applies_to.includes(mode.value)}
                      onChange={() => toggleScanMode(mode.value)}
                      className="w-4 h-4"
                    />
                    <span className="text-white text-sm">{mode.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gg-red text-white font-bold rounded-lg hover:bg-gg-red/80 transition-all"
              >
                <Check size={20} />
                {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-black/50 border border-gg-silver/30 text-white font-bold rounded-lg hover:bg-black/70 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid gap-4">
        {coupons.length === 0 ? (
          <div className="text-center py-12 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-gg-silver/20 rounded-2xl">
            <Ticket className="mx-auto mb-4 text-gg-silver" size={48} />
            <p className="text-gg-silver">No coupons created yet</p>
          </div>
        ) : (
          coupons.map((coupon) => (
            <motion.div
              key={coupon.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-gg-red/30 rounded-2xl p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-2xl font-black text-white">{coupon.code}</h3>
                    {coupon.is_active ? (
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded-full">
                        ACTIVE
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-gray-500/20 text-gray-400 text-xs font-bold rounded-full">
                        INACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-gg-silver mb-4">{coupon.description}</p>

                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="text-gg-red" size={16} />
                      <span className="text-white font-bold">
                        {coupon.discount_type === 'percentage'
                          ? `${coupon.discount_value}% OFF`
                          : `$${coupon.discount_value} OFF`
                        }
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users className="text-gg-silver" size={16} />
                      <span className="text-gg-silver">
                        {coupon.times_used} / {coupon.max_uses || '∞'} uses
                        {coupon.max_uses_per_customer && (
                          <span className="ml-2 text-xs">({coupon.max_uses_per_customer} per customer)</span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="text-gg-silver" size={16} />
                      <span className="text-gg-silver">
                        {new Date(coupon.valid_from).toLocaleDateString()} - {
                          coupon.valid_until
                            ? new Date(coupon.valid_until).toLocaleDateString()
                            : 'No expiry'
                        }
                      </span>
                    </div>
                  </div>

                  {coupon.applies_to.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {coupon.applies_to.map((mode) => {
                        const modeLabel = SCAN_MODES.find(m => m.value === mode)?.label || mode;
                        return (
                          <span
                            key={mode}
                            className="px-3 py-1 bg-gg-red/20 text-gg-red text-xs font-bold rounded-full"
                          >
                            {modeLabel}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(coupon)}
                    className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-all"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(coupon.id)}
                    className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
