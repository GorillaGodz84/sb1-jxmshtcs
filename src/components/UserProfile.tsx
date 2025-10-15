import { useState, useEffect } from 'react';
import { User, Building2, Globe, Save, X, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Reveal } from './motion/Reveal';

interface ProfileData {
  full_name: string;
  company_name: string;
  website: string;
  email: string;
  avatar_url: string | null;
}

interface UserProfileProps {
  onClose: () => void;
}

export function UserProfile({ onClose }: UserProfileProps) {
  const [profile, setProfile] = useState<ProfileData>({
    full_name: '',
    company_name: '',
    website: '',
    email: '',
    avatar_url: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        setProfile({
          full_name: data.full_name || '',
          company_name: data.company_name || '',
          website: data.website || '',
          email: data.email || user.email || '',
          avatar_url: data.google_avatar_url || data.avatar_url || null,
        });
      } else {
        setProfile((prev) => ({ ...prev, email: user.email || '' }));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAvatarUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please upload an image file' });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be less than 2MB' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      setProfile((prev) => ({ ...prev, avatar_url: publicUrl }));
      setMessage({ type: 'success', text: 'Avatar uploaded! Remember to save.' });
    } catch (error) {
      console.error('Avatar upload error:', error);
      setMessage({ type: 'error', text: 'Failed to upload avatar' });
    } finally {
      setUploading(false);
    }
  }

  async function saveProfile() {
    setSaving(true);
    setMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          id: user.id,
          email: profile.email,
          full_name: profile.full_name,
          company_name: profile.company_name,
          website: profile.website,
          avatar_url: profile.avatar_url,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
      setMessage({ type: 'error', text: 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="text-gg-silver/60">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Reveal>
        <div className="w-full max-w-2xl p-8 rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-black text-white gg-heading">Profile Settings</h2>
              <p className="text-gg-silver/60 mt-1">Manage your account information</p>
            </div>
            <button
              onClick={onClose}
              className="p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all duration-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Message */}
          {message && (
            <div
              className={`mb-6 p-4 rounded-xl border ${
                message.type === 'success'
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-gg-silver/80 text-sm font-bold uppercase tracking-wider mb-2">
                <User className="w-4 h-4 inline mr-2" />
                Full Name
              </label>
              <input
                type="text"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-white placeholder-gg-silver/40 focus:outline-none focus:border-luxury-crimson transition-all duration-300"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="block text-gg-silver/80 text-sm font-bold uppercase tracking-wider mb-2">
                <Building2 className="w-4 h-4 inline mr-2" />
                Company Name
              </label>
              <input
                type="text"
                value={profile.company_name}
                onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-white placeholder-gg-silver/40 focus:outline-none focus:border-luxury-crimson transition-all duration-300"
                placeholder="Your company"
              />
            </div>

            <div>
              <label className="block text-gg-silver/80 text-sm font-bold uppercase tracking-wider mb-2">
                <Globe className="w-4 h-4 inline mr-2" />
                Website
              </label>
              <input
                type="url"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-white placeholder-gg-silver/40 focus:outline-none focus:border-luxury-crimson transition-all duration-300"
                placeholder="https://yourwebsite.com"
              />
            </div>

            <div>
              <label className="block text-gg-silver/80 text-sm font-bold uppercase tracking-wider mb-2">
                Email
              </label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-gg-silver/60 cursor-not-allowed"
              />
              <p className="text-gg-silver/40 text-xs mt-2">Email cannot be changed</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-8">
            <button
              onClick={saveProfile}
              disabled={saving}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-luxury-crimson to-red-600 text-white font-bold uppercase tracking-wider hover:shadow-lg hover:shadow-luxury-crimson/50 transition-all duration-300 disabled:opacity-50"
            >
              <Save className="w-4 h-4 inline mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold uppercase tracking-wider hover:bg-white/10 hover:border-white/20 transition-all duration-300"
            >
              Cancel
            </button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
