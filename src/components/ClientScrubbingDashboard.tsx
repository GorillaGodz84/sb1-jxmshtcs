import React, { useState, useEffect } from 'react';
import {
  Search, Users, Mail, Inbox, TrendingUp, Shield,
  Target, Zap, BarChart3, CheckCircle2, AlertCircle,
  Clock, DollarSign, Activity, Send, Eye, MousePointer,
  Reply, Ban, Download, Plus, Play, Pause, X, RefreshCw, Globe,
  Briefcase, ExternalLink, Tag, Calendar, MapPin
} from 'lucide-react';
import { clientScrubbingService, Lead } from '../services/clientScrubbingService';
import { outreachService, OutreachSequence, OutreachEmail, DomainHealth } from '../services/outreachService';
import { inboxService, InboxMessage } from '../services/inboxService';
import { freelanceOpportunityService, FreelanceOpportunity } from '../services/freelanceOpportunityService';
import { seedDefaultSequences } from '../services/seedOutreachSequences';

export default function ClientScrubbingDashboard() {
  const [activeTab, setActiveTab] = useState<'discovery' | 'outreach' | 'inbox' | 'outbox' | 'freelance' | 'analytics'>('discovery');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [sequences, setSequences] = useState<OutreachSequence[]>([]);
  const [emails, setEmails] = useState<OutreachEmail[]>([]);
  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>([]);
  const [domainHealth, setDomainHealth] = useState<DomainHealth | null>(null);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [showLeadDetail, setShowLeadDetail] = useState(false);
  const [freelanceOpportunities, setFreelanceOpportunities] = useState<FreelanceOpportunity[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState<FreelanceOpportunity | null>(null);
  const [showOpportunityDetail, setShowOpportunityDetail] = useState(false);
  const [isDiscoveringOpportunities, setIsDiscoveringOpportunities] = useState(false);
  const [showEmailComposer, setShowEmailComposer] = useState(false);
  const [draftEmail, setDraftEmail] = useState<{subject: string; body: string; leadId: string; sequenceId: string} | null>(null);
  const [selectedBusinessFilter, setSelectedBusinessFilter] = useState<string>('all');
  const [emailSortBy, setEmailSortBy] = useState<'date' | 'business' | 'status'>('date');
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isRegeneratingEmail, setIsRegeneratingEmail] = useState(false);

  useEffect(() => {
    initializeSystem();
  }, []);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const initializeSystem = async () => {
    try {
      await seedDefaultSequences();
    } catch (error) {
      console.error('Error initializing system:', error);
    }
  };

  const loadData = async () => {
    try {
      const leadsData = await clientScrubbingService.getLeads();
      setLeads(leadsData);

      if (activeTab === 'outreach') {
        const sequencesData = await outreachService.getSequences();
        setSequences(sequencesData);
        const emailsData = await outreachService.getEmails();
        setEmails(emailsData);
        const healthData = await outreachService.getDomainHealth();
        setDomainHealth(healthData);
      } else if (activeTab === 'inbox') {
        const messagesData = await inboxService.getInboxMessages();
        setInboxMessages(messagesData);
      } else if (activeTab === 'outbox') {
        const emailsData = await outreachService.getEmails();
        setEmails(emailsData);
        const campaignsData = await outreachService.getCampaigns();
        setCampaigns(campaignsData);
      } else if (activeTab === 'freelance') {
        const opportunitiesData = await freelanceOpportunityService.getOpportunities();
        setFreelanceOpportunities(opportunitiesData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleDiscoverProspects = async () => {
    setIsDiscovering(true);
    try {
      const newProspects = await clientScrubbingService.discoverProspects({
        global: true,
        min_confidence: 75
      });

      for (const prospect of newProspects) {
        await clientScrubbingService.createLead(prospect);
      }

      await loadData();
    } catch (error) {
      console.error('Error discovering prospects:', error);
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleRefreshProspects = async () => {
    await loadData();
  };

  const handleDiscoverFreelanceOpportunities = async () => {
    setIsDiscoveringOpportunities(true);
    try {
      const newOpportunities = await freelanceOpportunityService.discoverOpportunities({
        min_match_score: 75
      });

      for (const opportunity of newOpportunities) {
        await freelanceOpportunityService.createOpportunity(opportunity);
      }

      await loadData();
    } catch (error) {
      console.error('Error discovering freelance opportunities:', error);
    } finally {
      setIsDiscoveringOpportunities(false);
    }
  };

  const handleViewOpportunity = async (opportunity: FreelanceOpportunity) => {
    setSelectedOpportunity(opportunity);
    setShowOpportunityDetail(true);
  };

  const handleApplyToOpportunity = async (opportunityId: string) => {
    try {
      const opportunity = freelanceOpportunities.find(o => o.id === opportunityId);
      if (!opportunity) return;

      const response = await freelanceOpportunityService.generateResponse(opportunity);
      alert('Response generated! Ready to submit.');
      setShowOpportunityDetail(false);
      await loadData();
    } catch (error) {
      console.error('Error applying to opportunity:', error);
    }
  };

  const handleAnalyzeLead = async (lead: Lead) => {
    try {
      const analysis = await clientScrubbingService.analyzeBrandFit(lead);
      await clientScrubbingService.updateLead(lead.id, {
        brand_fit_scores: analysis.scores,
        suggested_funnel: analysis.funnel
      });
      setSelectedLead({ ...lead, brand_fit_scores: analysis.scores, suggested_funnel: analysis.funnel });
      setShowLeadDetail(true);
    } catch (error) {
      console.error('Error analyzing lead:', error);
    }
  };

  const handleStartCampaign = async (leadId: string) => {
    try {
      let defaultSequence = sequences[0];

      if (!defaultSequence) {
        console.log('No sequence found, creating default sequence...');
        await seedDefaultSequences();
        const sequencesData = await outreachService.getSequences();
        setSequences(sequencesData);
        defaultSequence = sequencesData[0];

        if (!defaultSequence) {
          alert('Failed to create default outreach sequence. Please try again.');
          return;
        }

        alert('✅ Default outreach sequence created!\n\nYour campaign is now ready. Proceeding to email composer...');
      }

      const lead = leads.find(l => l.id === leadId);
      if (!lead) {
        alert('Lead not found');
        return;
      }

      const touches = defaultSequence.touches as any[];
      if (!touches || touches.length === 0) {
        alert('Sequence has no email templates. Please check the sequence configuration.');
        return;
      }

      const firstTouch = touches[0];
      let subject = firstTouch.subject;
      let body = firstTouch.body;

      if (lead.business_name) {
        subject = subject.replace(/{business_name}/g, lead.business_name);
        body = body.replace(/{business_name}/g, lead.business_name);
      }
      if (lead.industry) {
        body = body.replace(/{industry}/g, lead.industry);
      }
      if (lead.location) {
        body = body.replace(/{location}/g, lead.location);
      }
      if (lead.contact_email) {
        body = body.replace(/{contact_email}/g, lead.contact_email);
      }

      setDraftEmail({
        subject,
        body,
        leadId,
        sequenceId: defaultSequence.id
      });
      setShowEmailComposer(true);
      setShowLeadDetail(false);
    } catch (error) {
      console.error('Error preparing campaign:', error);
      alert(`Failed to prepare campaign: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSendEmail = async () => {
    if (!draftEmail) return;

    try {
      await outreachService.startCampaignWithEmail(
        draftEmail.leadId,
        draftEmail.sequenceId,
        draftEmail.subject,
        draftEmail.body
      );
      await clientScrubbingService.updateLead(draftEmail.leadId, { status: 'contacted' });

      const lead = leads.find(l => l.id === draftEmail.leadId);
      alert(`Email sent successfully!\n\n✅ Email sent to ${lead?.business_name}\n✅ Lead status updated to "contacted"\n✅ Next touch scheduled in 3 days\n\n💡 You can send another email by clicking "Send Again" button.`);

      setShowEmailComposer(false);
      setDraftEmail(null);
      await loadData();
    } catch (error) {
      console.error('Error sending email:', error);
      alert(`Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleDeleteEmail = async (emailId: string) => {
    if (!confirm('Are you sure you want to delete this email? This action cannot be undone.')) {
      return;
    }

    try {
      await outreachService.deleteEmail(emailId);
      alert('Email deleted successfully!');
      await loadData();
    } catch (error) {
      console.error('Error deleting email:', error);
      alert('Failed to delete email');
    }
  };

  const handleRegenerateEmail = async () => {
    if (!draftEmail) return;

    setIsRegeneratingEmail(true);
    try {
      const lead = leads.find(l => l.id === draftEmail.leadId);
      if (!lead) {
        alert('Lead not found');
        return;
      }

      const prompt = `Generate a professional outreach email for a brand intelligence service.

Business Details:
- Name: ${lead.business_name}
- Industry: ${lead.industry}
- Location: ${lead.location}

Requirements:
- Subject line should be compelling and personalized
- Email body should be professional, conversational, and value-focused
- Mention specific insights about brand positioning and digital authority
- Include a soft call-to-action for a brief call
- Keep tone helpful, not salesy
- Maximum 150 words for body

Generate ONLY the email in this format:
SUBJECT: [subject line here]

BODY:
[email body here]`;

      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' + import.meta.env.VITE_GEMINI_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      });

      if (!response.ok) throw new Error('Failed to generate email');

      const data = await response.json();
      const generatedText = data.candidates[0].content.parts[0].text;

      const subjectMatch = generatedText.match(/SUBJECT:\s*(.+)/i);
      const bodyMatch = generatedText.match(/BODY:\s*([\s\S]+?)(?=\n\n|$)/i);

      if (subjectMatch && bodyMatch) {
        setDraftEmail({
          ...draftEmail,
          subject: subjectMatch[1].trim(),
          body: bodyMatch[1].trim()
        });
      } else {
        alert('Generated email format was unexpected. Please try again.');
      }
    } catch (error) {
      console.error('Error regenerating email:', error);
      alert('Failed to regenerate email. Please try again.');
    } finally {
      setIsRegeneratingEmail(false);
    }
  };

  const calculateMetrics = () => {
    const totalSent = emails.length;
    const delivered = emails.filter(e => ['delivered', 'opened', 'clicked', 'replied'].includes(e.status)).length;
    const opened = emails.filter(e => e.opened_at).length;
    const clicked = emails.filter(e => e.clicked_at).length;
    const replied = emails.filter(e => e.replied_at).length;

    return {
      totalSent,
      deliveryRate: totalSent > 0 ? ((delivered / totalSent) * 100).toFixed(1) : '0',
      openRate: totalSent > 0 ? ((opened / totalSent) * 100).toFixed(1) : '0',
      clickRate: totalSent > 0 ? ((clicked / totalSent) * 100).toFixed(1) : '0',
      replyRate: totalSent > 0 ? ((replied / totalSent) * 100).toFixed(1) : '0'
    };
  };

  const metrics = calculateMetrics();

  return (
    <div className="min-h-screen bg-black text-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">
          Client Scrubbing Intelligence Suite
        </h1>
        <p className="text-gray-400">Automated lead discovery, outreach, and inbox management</p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-4 mb-8 border-b border-gray-800">
        {[
          { id: 'discovery', label: 'Client Discovery', icon: Search },
          { id: 'outreach', label: 'Outreach Engine', icon: Send },
          { id: 'outbox', label: 'Sent Emails', icon: Mail },
          { id: 'inbox', label: 'Inbox Ops', icon: Inbox },
          { id: 'freelance', label: 'Freelance Gigs', icon: Briefcase },
          { id: 'analytics', label: 'Analytics', icon: BarChart3 }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-red-500 text-red-500'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      {activeTab === 'discovery' && (
        <div className="space-y-6">
          {/* Discovery Controls */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                  Prospect Finder Engine
                  <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-sm font-normal rounded-full flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Global Search
                  </span>
                </h2>
                <p className="text-gray-400">AI-powered lead discovery across 16 global markets</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleRefreshProspects}
                  className="flex items-center gap-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all"
                  title="Refresh leads list"
                >
                  <RefreshCw className="w-5 h-5" />
                  Refresh
                </button>
                <button
                  onClick={handleDiscoverProspects}
                  disabled={isDiscovering}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 rounded-lg transition-all"
                >
                  {isDiscovering ? (
                    <>
                      <Activity className="w-5 h-5 animate-pulse" />
                      Discovering...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      Discover Prospects
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-5 h-5 text-red-500" />
                  <span className="text-gray-400">Total Leads</span>
                </div>
                <p className="text-3xl font-bold">{leads.length}</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-green-500" />
                  <span className="text-gray-400">Qualified</span>
                </div>
                <p className="text-3xl font-bold">{leads.filter(l => l.status === 'qualified').length}</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-400">Contacted</span>
                </div>
                <p className="text-3xl font-bold">{leads.filter(l => l.status === 'contacted').length}</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                  <span className="text-gray-400">Avg. Score</span>
                </div>
                <p className="text-3xl font-bold">
                  {leads.length > 0
                    ? Math.round(leads.reduce((acc, l) => acc + (l.confidence_score || 0), 0) / leads.length)
                    : 0}
                </p>
              </div>
            </div>
          </div>

          {/* Leads List */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Discovered Leads</h3>
            <div className="space-y-3">
              {leads.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No leads discovered yet. Click "Discover Prospects" to start.</p>
                </div>
              ) : (
                leads.map(lead => (
                  <div
                    key={lead.id}
                    className="bg-black/50 border border-gray-800 rounded-lg p-4 hover:border-red-500/50 transition-all cursor-pointer"
                    onClick={() => handleAnalyzeLead(lead)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-lg font-bold">{lead.business_name}</h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            lead.status === 'new' ? 'bg-blue-500/20 text-blue-400' :
                            lead.status === 'contacted' ? 'bg-yellow-500/20 text-yellow-400' :
                            lead.status === 'qualified' ? 'bg-green-500/20 text-green-400' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {lead.status.toUpperCase()}
                          </span>
                          {lead.confidence_score && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-400">
                              {lead.confidence_score}% Match
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <span>{lead.industry}</span>
                          <span>•</span>
                          <span>{lead.location}</span>
                          {lead.contact_email && (
                            <>
                              <span>•</span>
                              <span>{lead.contact_email}</span>
                            </>
                          )}
                        </div>
                        {lead.summary && (
                          <p className="text-gray-400 text-sm mt-2">{lead.summary}</p>
                        )}
                        {lead.suggested_funnel && (
                          <div className="mt-2 flex items-center gap-2 text-sm">
                            <Zap className="w-4 h-4 text-yellow-500" />
                            <span className="text-yellow-400">Recommended: {lead.suggested_funnel}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {lead.status === 'new' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartCampaign(lead.id);
                            }}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-bold transition-all flex items-center gap-2"
                          >
                            <Send className="w-4 h-4" />
                            Start Campaign
                          </button>
                        )}
                        {lead.status === 'contacted' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartCampaign(lead.id);
                            }}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-bold transition-all flex items-center gap-2"
                          >
                            <RefreshCw className="w-4 h-4" />
                            Send Again
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'outreach' && (
        <div className="space-y-6">
          {/* Domain Health */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Domain Health - outreach@alphabrandai.com</h2>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Reputation Score</span>
                  <Shield className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-3xl font-bold text-green-400">{domainHealth?.reputation_score || 100}/100</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Authentication</span>
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div className="flex gap-2 mt-2">
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">SPF ✓</span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">DKIM ✓</span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">DMARC ✓</span>
                </div>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Bounce Rate</span>
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                </div>
                <p className="text-3xl font-bold text-yellow-400">
                  {domainHealth?.sent_count ?
                    ((domainHealth.bounced_count / domainHealth.sent_count) * 100).toFixed(1) : '0'}%
                </p>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-5 gap-4">
              <div className="bg-black/50 rounded-lg p-3 border border-gray-800 text-center">
                <Send className="w-5 h-5 text-blue-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{metrics.totalSent}</p>
                <p className="text-xs text-gray-400">Sent</p>
              </div>
              <div className="bg-black/50 rounded-lg p-3 border border-gray-800 text-center">
                <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{metrics.deliveryRate}%</p>
                <p className="text-xs text-gray-400">Delivered</p>
              </div>
              <div className="bg-black/50 rounded-lg p-3 border border-gray-800 text-center">
                <Eye className="w-5 h-5 text-purple-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{metrics.openRate}%</p>
                <p className="text-xs text-gray-400">Opened</p>
              </div>
              <div className="bg-black/50 rounded-lg p-3 border border-gray-800 text-center">
                <MousePointer className="w-5 h-5 text-yellow-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{metrics.clickRate}%</p>
                <p className="text-xs text-gray-400">Clicked</p>
              </div>
              <div className="bg-black/50 rounded-lg p-3 border border-gray-800 text-center">
                <Reply className="w-5 h-5 text-red-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{metrics.replyRate}%</p>
                <p className="text-xs text-gray-400">Replied</p>
              </div>
            </div>
          </div>

          {/* Recent Emails */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Recent Outreach Emails</h3>
            <div className="space-y-3">
              {emails.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Mail className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No emails sent yet. Start a campaign to begin outreach.</p>
                </div>
              ) : (
                emails.slice(0, 10).map(email => (
                  <div key={email.id} className="bg-black/50 border border-gray-800 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-bold">{email.to_email}</span>
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            email.status === 'replied' ? 'bg-green-500/20 text-green-400' :
                            email.status === 'opened' ? 'bg-blue-500/20 text-blue-400' :
                            email.status === 'sent' ? 'bg-yellow-500/20 text-yellow-400' :
                            email.status === 'bounced' ? 'bg-red-500/20 text-red-400' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {email.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400">{email.subject}</p>
                        {email.sent_at && (
                          <p className="text-xs text-gray-500 mt-1">
                            Sent: {new Date(email.sent_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'inbox' && (
        <div className="space-y-6">
          {/* Inbox Stats */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Inbox Operations</h2>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Inbox className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-400">Total Messages</span>
                </div>
                <p className="text-3xl font-bold">{inboxMessages.length}</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-gray-400">Positive Interest</span>
                </div>
                <p className="text-3xl font-bold">
                  {inboxMessages.filter(m => m.intent === 'positive_interest').length}
                </p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span className="text-gray-400">Auto-Responded</span>
                </div>
                <p className="text-3xl font-bold">
                  {inboxMessages.filter(m => m.auto_response_sent).length}
                </p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <span className="text-gray-400">Needs Review</span>
                </div>
                <p className="text-3xl font-bold">
                  {inboxMessages.filter(m => m.requires_escalation && !m.handled_at).length}
                </p>
              </div>
            </div>
          </div>

          {/* Messages List */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Recent Inbox Messages</h3>
            <div className="space-y-3">
              {inboxMessages.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Inbox className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No inbox messages yet.</p>
                </div>
              ) : (
                inboxMessages.slice(0, 10).map(message => (
                  <div key={message.id} className="bg-black/50 border border-gray-800 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold">{message.from_email}</span>
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            message.intent === 'positive_interest' ? 'bg-green-500/20 text-green-400' :
                            message.intent === 'info_request' ? 'bg-blue-500/20 text-blue-400' :
                            message.intent === 'objection' ? 'bg-yellow-500/20 text-yellow-400' :
                            message.intent === 'opt_out' ? 'bg-red-500/20 text-red-400' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {message.intent?.replace('_', ' ').toUpperCase()}
                          </span>
                          {message.auto_response_sent && (
                            <span className="px-2 py-1 rounded text-xs bg-purple-500/20 text-purple-400">
                              Auto-Responded
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium mb-1">{message.subject}</p>
                        <p className="text-sm text-gray-400 line-clamp-2">
                          {message.body_text || message.body_html}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(message.received_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'outbox' && (
        <div className="space-y-6">
          {/* Filter and Sort Controls */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Sent Emails Outbox</h2>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-2">Filter by Business:</label>
                <select
                  value={selectedBusinessFilter}
                  onChange={(e) => setSelectedBusinessFilter(e.target.value)}
                  className="w-full px-4 py-2 bg-black/50 border border-gray-700 rounded-lg text-white focus:border-red-500 focus:outline-none"
                >
                  <option value="all">All Businesses</option>
                  {Array.from(new Set(leads.map(l => l.business_name))).map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-2">Sort by:</label>
                <select
                  value={emailSortBy}
                  onChange={(e) => setEmailSortBy(e.target.value as any)}
                  className="w-full px-4 py-2 bg-black/50 border border-gray-700 rounded-lg text-white focus:border-red-500 focus:outline-none"
                >
                  <option value="date">Date (Newest First)</option>
                  <option value="business">Business Name (A-Z)</option>
                  <option value="status">Status</option>
                </select>
              </div>
            </div>
          </div>

          {/* Emails Grouped by Business */}
          <div className="space-y-6">
            {(() => {
              const filteredEmails = emails.filter(email => {
                if (selectedBusinessFilter === 'all') return true;
                const lead = leads.find(l => l.id === email.lead_id);
                return lead?.business_name === selectedBusinessFilter;
              });

              const sortedEmails = [...filteredEmails].sort((a, b) => {
                if (emailSortBy === 'date') {
                  return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
                } else if (emailSortBy === 'business') {
                  const leadA = leads.find(l => l.id === a.lead_id);
                  const leadB = leads.find(l => l.id === b.lead_id);
                  return (leadA?.business_name || '').localeCompare(leadB?.business_name || '');
                } else if (emailSortBy === 'status') {
                  return a.status.localeCompare(b.status);
                }
                return 0;
              });

              const emailsByBusiness = sortedEmails.reduce((acc, email) => {
                const lead = leads.find(l => l.id === email.lead_id);
                const businessName = lead?.business_name || 'Unknown Business';
                if (!acc[businessName]) acc[businessName] = [];
                acc[businessName].push({ email, lead });
                return acc;
              }, {} as Record<string, Array<{ email: OutreachEmail; lead?: Lead }>>);

              return Object.entries(emailsByBusiness).map(([businessName, emailData]) => (
                <div key={businessName} className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-red-500" />
                      {businessName}
                    </h3>
                    <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-bold">
                      {emailData.length} email{emailData.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {emailData[0].lead && (
                    <div className="mb-4 p-3 bg-black/30 rounded-lg border border-gray-800">
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {emailData[0].lead.contact_email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Tag className="w-4 h-4" />
                          {emailData[0].lead.industry}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {emailData[0].lead.location}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    {emailData.map(({ email }) => (
                      <div key={email.id} className="bg-black/50 rounded-lg p-4 border border-gray-800 hover:border-red-500/30 transition-all">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                email.status === 'sent' ? 'bg-blue-500/20 text-blue-400' :
                                email.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                                email.status === 'opened' ? 'bg-yellow-500/20 text-yellow-400' :
                                email.status === 'clicked' ? 'bg-purple-500/20 text-purple-400' :
                                email.status === 'replied' ? 'bg-pink-500/20 text-pink-400' :
                                email.status === 'bounced' ? 'bg-red-500/20 text-red-400' :
                                'bg-gray-500/20 text-gray-400'
                              }`}>
                                {email.status.toUpperCase()}
                              </span>
                              <span className="text-xs text-gray-500">
                                Touch #{email.touch_number}
                              </span>
                              <span className="text-xs text-gray-500">
                                {new Date(email.created_at || '').toLocaleString()}
                              </span>
                            </div>
                            <h4 className="text-white font-bold mb-2">{email.subject}</h4>
                            <p className="text-gray-400 text-sm line-clamp-2">{email.body_text}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteEmail(email.id)}
                            className="ml-4 p-2 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white rounded-lg transition-all"
                            title="Delete email"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Email Stats */}
                        <div className="flex items-center gap-4 text-xs text-gray-500 pt-3 border-t border-gray-800">
                          {email.sent_at && (
                            <span className="flex items-center gap-1">
                              <Send className="w-3 h-3" />
                              Sent: {new Date(email.sent_at).toLocaleString()}
                            </span>
                          )}
                          {email.opened_at && (
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3 text-yellow-500" />
                              Opened: {new Date(email.opened_at).toLocaleString()}
                            </span>
                          )}
                          {email.replied_at && (
                            <span className="flex items-center gap-1">
                              <Reply className="w-3 h-3 text-green-500" />
                              Replied: {new Date(email.replied_at).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ));
            })()}

            {emails.length === 0 && (
              <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-12 text-center">
                <Mail className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                <p className="text-gray-400 text-lg">No emails sent yet.</p>
                <p className="text-gray-500 text-sm mt-2">Start a campaign from the Client Discovery tab to send your first email.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'freelance' && (
        <div className="space-y-6">
          {/* Discovery Controls */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                  Freelance Opportunity Finder
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 text-sm font-normal rounded-full flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Multi-Platform
                  </span>
                </h2>
                <p className="text-gray-400">Discover branding gigs on Fiverr, Upwork, Freelancer, and more</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleRefreshProspects}
                  className="flex items-center gap-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all"
                >
                  <RefreshCw className="w-5 h-5" />
                  Refresh
                </button>
                <button
                  onClick={handleDiscoverFreelanceOpportunities}
                  disabled={isDiscoveringOpportunities}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 rounded-lg transition-all"
                >
                  {isDiscoveringOpportunities ? (
                    <>
                      <Activity className="w-5 h-5 animate-pulse" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      Find Opportunities
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-5 h-5 text-green-500" />
                  <span className="text-gray-400">Total Opportunities</span>
                </div>
                <p className="text-3xl font-bold">{freelanceOpportunities.length}</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-400">New</span>
                </div>
                <p className="text-3xl font-bold">{freelanceOpportunities.filter(o => o.status === 'new').length}</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Send className="w-5 h-5 text-yellow-500" />
                  <span className="text-gray-400">Applied</span>
                </div>
                <p className="text-3xl font-bold">{freelanceOpportunities.filter(o => o.status === 'applied').length}</p>
              </div>
              <div className="bg-black/50 rounded-lg p-4 border border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                  <span className="text-gray-400">Avg. Match</span>
                </div>
                <p className="text-3xl font-bold">
                  {freelanceOpportunities.length > 0
                    ? Math.round(freelanceOpportunities.reduce((acc, o) => acc + (o.match_score || 0), 0) / freelanceOpportunities.length)
                    : 0}%
                </p>
              </div>
            </div>
          </div>

          {/* Opportunities List */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Active Opportunities</h3>
            <div className="space-y-3">
              {freelanceOpportunities.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Briefcase className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No opportunities found yet. Click "Find Opportunities" to start.</p>
                </div>
              ) : (
                freelanceOpportunities.map(opportunity => (
                  <div
                    key={opportunity.id}
                    className="bg-black/50 border border-gray-800 rounded-lg p-4 hover:border-green-500/50 transition-all cursor-pointer"
                    onClick={() => handleViewOpportunity(opportunity)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-lg font-bold">{opportunity.title}</h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            opportunity.platform === 'fiverr' ? 'bg-green-500/20 text-green-400' :
                            opportunity.platform === 'upwork' ? 'bg-blue-500/20 text-blue-400' :
                            opportunity.platform === 'freelancer' ? 'bg-purple-500/20 text-purple-400' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {opportunity.platform.toUpperCase()}
                          </span>
                          {opportunity.match_score && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-500/20 text-yellow-400">
                              {opportunity.match_score}% Match
                            </span>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm mb-2 line-clamp-2">{opportunity.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            ${opportunity.budget_min}-${opportunity.budget_max}
                          </span>
                          {opportunity.client_country && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {opportunity.client_country}
                              </span>
                            </>
                          )}
                          {opportunity.deadline && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                Due: {new Date(opportunity.deadline).toLocaleDateString()}
                              </span>
                            </>
                          )}
                        </div>
                        {opportunity.keywords_matched && opportunity.keywords_matched.length > 0 && (
                          <div className="mt-2 flex items-center gap-2">
                            <Tag className="w-4 h-4 text-blue-400" />
                            <div className="flex gap-2">
                              {opportunity.keywords_matched.map((keyword, idx) => (
                                <span key={idx} className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded">
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {opportunity.status === 'new' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApplyToOpportunity(opportunity.id);
                            }}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-bold transition-all flex items-center gap-2"
                          >
                            <Send className="w-4 h-4" />
                            Apply
                          </button>
                        )}
                        {opportunity.url && (
                          <a
                            href={opportunity.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-bold transition-all flex items-center gap-2"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Campaign Performance</h3>
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Active Campaigns</span>
                  <span className="text-2xl font-bold">0</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Completed</span>
                  <span className="text-2xl font-bold">0</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Success Rate</span>
                  <span className="text-2xl font-bold text-green-400">0%</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Conversion Metrics</h3>
                <DollarSign className="w-6 h-6 text-yellow-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Calls Booked</span>
                  <span className="text-2xl font-bold">0</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Deals Closed</span>
                  <span className="text-2xl font-bold">0</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Revenue</span>
                  <span className="text-2xl font-bold text-yellow-400">$0</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Response Time</h3>
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Avg. Response</span>
                  <span className="text-2xl font-bold">&lt; 2 min</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Auto-Handled</span>
                  <span className="text-2xl font-bold text-blue-400">
                    {inboxMessages.filter(m => m.auto_response_sent).length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Manual Review</span>
                  <span className="text-2xl font-bold">
                    {inboxMessages.filter(m => m.requires_escalation).length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Analytics */}
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/20 rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Email Performance Breakdown</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm text-gray-400 mb-3">By Status</h4>
                <div className="space-y-2">
                  {['sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced'].map(status => {
                    const count = emails.filter(e => e.status === status).length;
                    const percentage = emails.length > 0 ? (count / emails.length) * 100 : 0;
                    return (
                      <div key={status} className="flex items-center gap-3">
                        <div className="w-24 text-sm capitalize">{status}</div>
                        <div className="flex-1 bg-gray-800 rounded-full h-2">
                          <div
                            className="bg-red-500 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <div className="w-12 text-right text-sm">{count}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-sm text-gray-400 mb-3">Inbox Intent Distribution</h4>
                <div className="space-y-2">
                  {['positive_interest', 'info_request', 'objection', 'opt_out', 'unknown'].map(intent => {
                    const count = inboxMessages.filter(m => m.intent === intent).length;
                    const percentage = inboxMessages.length > 0 ? (count / inboxMessages.length) * 100 : 0;
                    return (
                      <div key={intent} className="flex items-center gap-3">
                        <div className="w-24 text-sm capitalize">{intent.replace('_', ' ')}</div>
                        <div className="flex-1 bg-gray-800 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <div className="w-12 text-right text-sm">{count}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lead Detail Modal */}
      {showLeadDetail && selectedLead && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8 z-50">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-red-500/50 rounded-lg p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">{selectedLead.business_name}</h2>
              <button
                onClick={() => setShowLeadDetail(false)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {selectedLead.brand_fit_scores && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-red-400">Brand Fit Analysis</h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(selectedLead.brand_fit_scores).map(([key, value]) => (
                    <div key={key} className="bg-black/50 rounded-lg p-4 border border-gray-800">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400 capitalize">{key}</span>
                        <span className="text-2xl font-bold">{value}/100</span>
                      </div>
                      <div className="bg-gray-800 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full transition-all"
                          style={{ width: `${value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {selectedLead.suggested_funnel && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-5 h-5 text-red-500" />
                      <span className="font-bold text-red-400">Recommended Strategy</span>
                    </div>
                    <p className="text-white">{selectedLead.suggested_funnel}</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  handleStartCampaign(selectedLead.id);
                }}
                className={`flex-1 px-6 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${
                  selectedLead.status === 'contacted'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {selectedLead.status === 'contacted' ? (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    Send Follow-Up Email
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Start Outreach Campaign
                  </>
                )}
              </button>
              <button
                onClick={() => setShowLeadDetail(false)}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-bold transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Composer Modal - Premium Design */}
      {showEmailComposer && draftEmail && (() => {
        const lead = leads.find(l => l.id === draftEmail.leadId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => {
              setShowEmailComposer(false);
              setDraftEmail(null);
            }} />

            {/* Modal */}
            <div className="relative bg-gradient-to-br from-gray-950 via-gray-900 to-black border border-red-500/30 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl shadow-red-500/20 animate-in slide-in-from-bottom-4 duration-300">
              {/* Glow Effects */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50" />
              <div className="absolute -top-40 -right-40 w-80 h-80 bg-red-500/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-red-500/10 rounded-full blur-3xl" />

              {/* Header */}
              <div className="relative border-b border-red-500/20 p-8 bg-gradient-to-b from-red-950/20 to-transparent">
                <button
                  onClick={() => {
                    setShowEmailComposer(false);
                    setDraftEmail(null);
                  }}
                  className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                >
                  <X size={24} />
                </button>

                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                    <Mail className="text-red-500" size={32} />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-white mb-2">
                      Review Campaign Email
                    </h2>
                    <p className="text-gray-400 text-sm">
                      AI-personalized outreach for <span className="text-red-400 font-semibold">{lead?.business_name}</span>
                    </p>
                  </div>
                </div>

                {/* Lead Info Pills */}
                {lead && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    <div className="px-3 py-1.5 bg-black/40 border border-gray-800 rounded-full text-xs text-gray-400 flex items-center gap-2">
                      <Briefcase className="w-3 h-3" />
                      {lead.industry}
                    </div>
                    <div className="px-3 py-1.5 bg-black/40 border border-gray-800 rounded-full text-xs text-gray-400 flex items-center gap-2">
                      <MapPin className="w-3 h-3" />
                      {lead.location}
                    </div>
                    <div className="px-3 py-1.5 bg-black/40 border border-gray-800 rounded-full text-xs text-gray-400 flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      {lead.contact_email}
                    </div>
                  </div>
                )}
              </div>

              {/* Email Form */}
              <div className="relative p-8 overflow-y-auto max-h-[calc(90vh-280px)]">
                <div className="space-y-6">
                  {/* Subject Line */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                      Subject Line
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={draftEmail.subject}
                        onChange={(e) => setDraftEmail({ ...draftEmail, subject: e.target.value })}
                        className="w-full px-5 py-4 bg-black/40 border border-gray-800 rounded-xl text-white text-lg font-medium placeholder-gray-600 focus:border-red-500/50 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
                        placeholder="Enter subject line..."
                      />
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-500/0 via-red-500/5 to-red-500/0 pointer-events-none opacity-0 hover:opacity-100 transition-opacity" />
                    </div>
                  </div>

                  {/* Message Body */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                      Email Body
                    </label>
                    <div className="relative">
                      <textarea
                        value={draftEmail.body}
                        onChange={(e) => setDraftEmail({ ...draftEmail, body: e.target.value })}
                        rows={18}
                        className="w-full px-5 py-4 bg-black/40 border border-gray-800 rounded-xl text-white leading-relaxed placeholder-gray-600 focus:border-red-500/50 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all resize-none"
                        placeholder="Enter message..."
                      />
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-500/0 via-red-500/5 to-red-500/0 pointer-events-none opacity-0 hover:opacity-100 transition-opacity" />
                    </div>
                  </div>

                  {/* Stats Bar */}
                  <div className="flex items-center gap-6 px-4 py-3 bg-black/30 border border-gray-800 rounded-xl">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-gray-400">{draftEmail.body.split(/\s+/).filter(w => w.length > 0).length} words</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-gray-400">{draftEmail.body.length} characters</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                      <span className="text-gray-400">Touch #1</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="relative border-t border-red-500/20 p-6 bg-gradient-to-t from-red-950/20 to-transparent">
                <div className="flex gap-4">
                  <button
                    onClick={handleRegenerateEmail}
                    disabled={isRegeneratingEmail}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed rounded-xl font-bold transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <RefreshCw className={`w-5 h-5 ${isRegeneratingEmail ? 'animate-spin' : ''}`} />
                    {isRegeneratingEmail ? 'Generating...' : 'AI Regenerate'}
                  </button>
                  <button
                    onClick={handleSendEmail}
                    className="flex-1 px-8 py-4 bg-gradient-to-r from-red-600 via-red-500 to-red-600 hover:from-red-700 hover:via-red-600 hover:to-red-700 rounded-xl font-bold transition-all flex items-center justify-center gap-3 text-lg shadow-lg shadow-red-500/30 hover:shadow-red-500/50 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Send className="w-5 h-5" />
                    Send Email
                  </button>
                  <button
                    onClick={() => {
                      setShowEmailComposer(false);
                      setDraftEmail(null);
                    }}
                    className="px-8 py-4 bg-gray-900 hover:bg-gray-800 border border-gray-700 hover:border-gray-600 rounded-xl font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
