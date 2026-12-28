'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2, Users, CheckSquare, Terminal, GitBranch,
  Cpu, Shield, Clock, Puzzle, Play, CheckCircle2, AlertCircle, RefreshCw,
  StopCircle, Settings as SettingsIcon, Activity, Logs, FileText, UserPlus,
  Monitor, ShieldCheck, RotateCw, Gavel
} from 'lucide-react';

type Tab = 'office' | 'kanban' | 'agents' | 'routines' | 'plugins' | 'github' | 'settings';

type Agent = {
  id: number;
  office_id: number;
  name: string;
  type: string;
  status: string;
  capabilities_json: string;
  created_at: string;
};

type Task = {
  id: number;
  office_id: number;
  column_id: number | null;
  title: string;
  description: string | null;
  status: string;
  priority: number;
  assignee_id: number | null;
  creator_id: number;
  approved_by: number | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
};

type Execution = {
  id: number;
  task_id: number;
  agent_id: number;
  engine_type: string;
  command: string;
  output: string | null;
  status: string;
  approval_required: number;
  approved_by: number | null;
  approved_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  agent_name?: string | null;
  task_title?: string | null;
};

type Approval = {
  id: number;
  task_id: number | null;
  action_type: string;
  requested_by: number;
  approved_by: number | null;
  status: string;
  requested_at: string;
  decided_at: string | null;
  reason: string | null;
  task_title?: string | null;
};

export default function OfficeDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('office');
  const [selectedOffice, setSelectedOffice] = useState('প্রধান অফিস (Main Office)');

  // Approval queue (pending items shown in top banner)
  const [approvalQueue, setApprovalQueue] = useState<Approval[]>([
    {
      id: 1,
      task_id: null,
      action_type: 'রিপোজটরিতে পুশ (Push to GitHub)',
      requested_by: 1,
      approved_by: null,
      status: 'pending',
      requested_at: new Date().toISOString(),
      decided_at: null,
      reason: null,
    },
    {
      id: 2,
      task_id: null,
      action_type: 'নতুন প্লাগইন ইনস্টল (Install Plugin)',
      requested_by: 1,
      approved_by: null,
      status: 'pending',
      requested_at: new Date().toISOString(),
      decided_at: null,
      reason: null,
    },
  ]);

  // Mock engines list (office canvas status tiles)
  const engines = [
    { name: 'Claude Code', status: 'সক্রিয় (Active)', model: 'Claude 3.5 Sonnet' },
    { name: 'OpenCode', status: 'সক্রিয় (Active)', model: 'OpenCode Standard' },
    { name: 'Antigravity CLI', status: 'প্রস্তুত (Ready)', model: 'Antigravity v2' },
    { name: 'Gemini API', status: 'সক্রিয় (Active)', model: 'Gemini 1.5 Pro' },
    { name: 'Codex CLI', status: 'প্রস্তুত (Ready)', model: 'OpenAI Codex' },
  ];

  // ---------- Agents state (DB-backed) ----------
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentType, setNewAgentType] = useState('general');
  const [newAgentCaps, setNewAgentCaps] = useState('');

  // ---------- Tasks state (DB-backed) ----------
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');

  // ---------- Build / execution state ----------
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [executionsLoading, setExecutionsLoading] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildResult, setBuildResult] = useState<{ ok: boolean; output: string } | null>(null);
  const [buildForm, setBuildForm] = useState({
    taskId: '',
    agentId: '',
    engineType: 'claude-code',
    command: '',
  });

  // ---------- Approvals state (DB-backed) ----------
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [approvalsLoading, setApprovalsLoading] = useState(false);

  // ---------- Settings state ----------
  const [settingsEngineStatus, setSettingsEngineStatus] = useState<{
    claudeCode: { status: string; model: string; lastTest: string | null };
    openCode: { status: string; model: string; lastTest: string | null };
    antigravity: { status: string; model: string; lastTest: string | null };
    gemini: { status: string; model: string; lastTest: string | null };
    codex: { status: string; model: string; lastTest: string | null };
  } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ engine: string; model: string; message: string } | null>(null);

  // ---------- Loaders ----------
  const loadAgents = useCallback(async () => {
    setAgentsLoading(true);
    try {
      const data = await window.api.agent.list();
      setAgents(data as Agent[]);
    } catch (err) {
      // Fallback to mock data if DB not ready
      setAgents([
        { id: 1, office_id: 1, name: 'এআই সিইও (AI CEO)', type: 'CEO', status: 'idle', capabilities_json: JSON.stringify(['task-orchestration', 'ceo-plan', 'review-assignment']), created_at: '' },
        { id: 2, office_id: 1, name: 'কোডার এজেন্ট আলফা', type: 'Builder', status: 'idle', capabilities_json: JSON.stringify(['build', 'ui-component']), created_at: '' },
        { id: 3, office_id: 1, name: 'টেস্টার এজেন্ট বিটা', type: 'Tester', status: 'idle', capabilities_json: JSON.stringify(['test', 'quality-check']), created_at: '' },
      ]);
    } finally {
      setAgentsLoading(false);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setTasksLoading(true);
    try {
      const data = await window.api.task.list({ officeId: 1 });
      setTasks(data as Task[]);
    } catch (err) {
      setTasks([]);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  const loadExecutions = useCallback(async () => {
    setExecutionsLoading(true);
    try {
      const data = await window.api.runHistory.list();
      setExecutions(data as Execution[]);
    } catch (err) {
      setExecutions([]);
    } finally {
      setExecutionsLoading(false);
    }
  }, []);

  const loadApprovals = useCallback(async () => {
    setApprovalsLoading(true);
    try {
      const data = await window.api.approval.list();
      const list = data as Approval[];
      setApprovals(list);
      setApprovalQueue(list.filter(a => a.status === 'pending'));
    } catch (err) {
      setApprovals([]);
      setApprovalQueue([]);
    } finally {
      setApprovalsLoading(false);
    }
  }, []);

// ---------- Offices ----------
  const [offices, setOffices] = useState<any[]>([]);

  const loadOffices = useCallback(async () => {
    try {
      const data = await window.api.office.list();
      setOffices(data as any[]);
    } catch (err) {
      console.error('Offices load failed', err);
    }
  }, []);

  useEffect(() => {
    loadAgents();
    loadTasks();
    loadExecutions();
    loadApprovals();
    loadOffices();
  }, [loadAgents, loadTasks, loadExecutions, loadApprovals, loadOffices]);

  // ---------- Settings engine handlers ----------
  const handleTestClaudeCode = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await window.api.engine.testClaudeCode();
      setTestResult({ engine: 'Claude Code', model: 'Claude 3.5 Sonnet', message: 'তপস্যা সফল (Test passed)' });
    } catch (err) {
      setTestResult({ engine: 'Claude Code', model: 'Claude 3.5 Sonnet', message: 'তপস্যা ব্যর্থ (Test failed): ' + String(err) });
    } finally {
      setIsTesting(false);
      try {
        const status = await window.api.engine.getStatus();
        setSettingsEngineStatus(status as any);
      } catch (e) { /* ignore */ }
    }
  };

  const handleStop = async () => {
    const result = await window.api.engine.stop();
    setTestResult({ engine: 'Claude Code', model: 'Claude 3.5 Sonnet', message: 'বন্ধ করা হয়েছে (Stopped): ' + JSON.stringify(result) });
    try {
      const status = await window.api.engine.getStatus();
      setSettingsEngineStatus(status as any);
    } catch (e) { /* ignore */ }
  };

  const loadSettingsEngineStatus = async () => {
    try {
      const status = await window.api.engine.getStatus();
      setSettingsEngineStatus(status as any);
    } catch (e) { /* ignore */ }
  };

  // ---------- Agent handlers ----------
  const handleCreateAgent = async () => {
    if (!newAgentName.trim()) return;
    try {
      const created = await window.api.agent.create({
        officeId: 1,
        name: newAgentName,
        type: newAgentType,
        capabilities: newAgentCaps.split(',').map(s => s.trim()).filter(Boolean),
      });
      setAgents(prev => [created as Agent, ...prev]);
      setNewAgentName('');
      setNewAgentType('general');
      setNewAgentCaps('');
      loadTasks();
    } catch (err) {
      alert('এজেন্ট তৈরি করতে পারিনি: ' + String(err));
    }
  };

  const handleAgentStatus = async (agent: Agent, status: string) => {
    try {
      await window.api.agent.updateStatus({ id: agent.id, status });
      setAgents(prev => prev.map(a => a.id === agent.id ? { ...a, status } : a));
    } catch (err) {
      alert('স্ট্যাটাস আপডেট ব্যর্থ: ' + String(err));
    }
  };

  // ---------- Task handlers ----------
  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return;
    try {
      const created = await window.api.task.create({
        officeId: 1,
        title: newTaskTitle,
        description: newTaskDesc || null,
        status: 'todo',
        creatorId: 1,
      });
      setTasks(prev => [created as Task, ...tasks]);
      setNewTaskTitle('');
      setNewTaskDesc('');
    } catch (err) {
      alert('টাস্ক তৈরি করতে পারিনি: ' + String(err));
    }
  };

  const handleTaskStatus = async (task: Task, status: string) => {
    try {
      await window.api.task.updateStatus({ id: task.id, status });
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status, updated_at: new Date().toISOString() } : t));
    } catch (err) {
      alert('টাস্ক স্ট্যাটাস আপডেট ব্যর্থ: ' + String(err));
    }
  };

  // ---------- Build / execute handlers ----------
  const handleBuildRun = async () => {
    const taskId = Number(buildForm.taskId);
    const agentId = Number(buildForm.agentId);
    if (!taskId || !agentId || !buildForm.command.trim()) {
      alert('টাস্ক, এজেন্ট ও কমান্ড সবকটি পূরণ করুন।');
      return;
    }
    setIsBuilding(true);
    setBuildResult(null);
    try {
      const result = await window.api.build.run({
        taskId,
        agentId,
        engineType: buildForm.engineType,
        command: buildForm.command,
      }) as { message?: string };
      setBuildResult({ ok: true, output: result.message ?? 'বিল্ড অনুরোধ পাঠানো হয়েছে।' });
      loadApprovals();
      loadExecutions();
    } catch (err) {
      setBuildResult({ ok: false, output: 'বিল্ড অনুরোধ ব্যর্থ: ' + String(err) });
    } finally {
      setIsBuilding(false);
    }
  };

  const handleBuildExecute = async (executionId: number) => {
    setIsBuilding(true);
    setBuildResult(null);
    try {
      const result = await window.api.build.execute({ executionId }) as { ok: boolean; output: string };
      setBuildResult(result);
      loadExecutions();
      loadTasks();
      loadApprovals();
    } catch (err) {
      setBuildResult({ ok: false, output: 'বিল্ড এক্সিকিউশন ব্যর্থ: ' + String(err) });
    } finally {
      setIsBuilding(false);
    }
  };

  // ---------- Approval handlers ----------
  const handleApprove = async (id: number) => {
    try {
      await window.api.approval.approve({ id, approvedBy: 1 });
      loadApprovals();
      loadExecutions();
      loadTasks();
    } catch (err) {
      alert('অনুমোদন ব্যর্থ: ' + String(err));
    }
  };

  const handleReject = async (id: number) => {
    const reason = window.prompt('প্রত্যাখ্যানের কারণ লিখুন (reason for rejection):');
    if (reason === null) return;
    try {
      await window.api.approval.reject({ id, approvedBy: 1, reason });
      loadApprovals();
      loadExecutions();
      loadTasks();
    } catch (err) {
      alert('প্রত্যাখ্যান ব্যর্থ: ' + String(err));
    }
  };

  const handleReviewAccept = async (task: Task) => {
    // User accepts after review-by-another-agent
    try {
      await window.api.task.updateStatus({ id: task.id, status: 'done' });
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'done' } : t));
    } catch (err) {
      alert('সম geschehen করতে পারিনি: ' + String(err));
    }
  };

  // ---------- CEO task plan ----------
  const handleCeoPlan = async () => {
    const ceo = agents.find(a => a.type === 'CEO');
    if (!ceo) {
      alert('সিইও এজেন্ট পাওয়া যায়নি। প্রথমে সিইও এজেন্ট যোগ করুন।');
      return;
    }
    setAgentStatus(ceo, 'বিল্ডিং (Building)');
    // CEO generates a plan: 3 chained tasks
    try {
      const buildTask = await window.api.task.create({
        officeId: 1,
        title: 'ইউআই কম্পোনেন্ট বিল্ড (Build UI Component)',
        description: 'সিইও প্ল্যান অনুযায়ী নেক্সটজেএস কম্পোনেন্ট তৈরি',
        status: 'todo',
        assignee_id: agents.find(a => a.type === 'Builder')?.id ?? null,
        creatorId: 1,
      });
      const testTask = await window.api.task.create({
        officeId: 1,
        title: 'কোড টেস্টিং ও কোয়ালিটি চেক (Test & QA)',
        description: 'অন্য এজেন্টের মাধ্যমে বিল্ডされた কোড টেস্ট করুন',
        status: 'todo',
        assignee_id: agents.find(a => a.type === 'Tester')?.id ?? null,
        creatorId: 1,
      });
      setTasks(prev => [buildTask as Task, testTask as Task, ...prev]);
      setAgentStatus(ceo, 'idle');
      alert('সিইও টাস্ক প্ল্যান তৈরি করা হয়েছে: বিল্ড → টেস্ট → আপনার গ্রহন।');
    } catch (err) {
      setAgentStatus(ceo, 'idle');
      alert('সিইও প্ল্যান ব্যর্থ: ' + String(err));
    }
  };

  const setAgentStatus = async (agent: Agent, status: string) => {
    try {
      await window.api.agent.updateStatus({ id: agent.id, status });
      setAgents(prev => prev.map(a => a.id === agent.id ? { ...a, status } : a));
    } catch (e) { /* ignore optimistic */ }
  };

  const statusLabel = (s: string) => {
    const map: Record<string, string> = {
      idle: 'নিরhabi (Idle)',
      busy: 'কাজে ব্যস্ত (Busy)',
      offline: 'অফলাইন (Offline)',
      'বিল্ডিং (Building)': 'বিল্ডিং (Building)',
    };
    return map[s] || s;
  };

  const taskStatusBadge = (s: string) => {
    const map: Record<string, { label: string; color: string }> = {
      todo: { label: 'করণীয় (Todo)', color: 'bg-slate-800 text-slate-300' },
      in_progress: { label: 'চলমান (In Progress)', color: 'bg-blue-600/20 text-blue-400' },
      review: { label: 'রিভিউ এজেন্টের এখানে (Review)', color: 'bg-purple-600/20 text-purple-400' },
      approved: { label: 'অনুমোদিত (Approved)', color: 'bg-emerald-600/20 text-emerald-400' },
      done: { label: 'সমাপ্ত ও গৃহীত (Done & Accepted)', color: 'bg-emerald-500 text-emerald-900' },
      rejected: { label: 'প্রত্যাখ্যাত (Rejected)', color: 'bg-red-600/20 text-red-400' },
    };
    return map[s] || { label: s, color: 'bg-slate-800 text-slate-300' };
  };

  const execStatusBadge = (s: string) => {
    const map: Record<string, string> = {
      pending: 'অনুমোদন অপেক্ষমাণ (Pending Approval)',
      running: 'চলমান (Running)',
      success: 'সফল (Success)',
      failed: 'ব্যর্থ (Failed)',
      cancelled: 'বাতিল (Cancelled)',
      approved: 'অনুমোদিত (Approved)',
    };
    return map[s] || s;
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-office-dark text-foreground">
      {/* Sidebar / Office Navigation */}
      <aside className="w-72 border-r border-office-border bg-office-card/50 flex flex-col">
        <div className="p-4 border-b border-office-border flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg">
            র
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide">রিপন ওয়েব টেক অফিস</h1>
            <p className="text-xs text-slate-400">Ripon Web Tech Office v0.1</p>
          </div>
        </div>

        {/* Office Switcher */}
        <div className="p-3 border-b border-office-border">
          <label className="text-xs font-semibold text-slate-400 mb-1 block">অফিস নির্বাচন (Select Office)</label>
          <select
            value={selectedOffice}
            onChange={(e) => setSelectedOffice(e.target.value)}
            className="w-full bg-office-dark border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          >
            <option>প্রধান অফিস (Main Office)</option>
            <option>ডেভেলপমেন্ট ল্যাব (Dev Lab)</option>
            <option>এআই রিসার্চ সেন্টার (AI Research)</option>
          </select>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <button
            onClick={() => setActiveTab('office')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'office' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Building2 size={18} /> ২ডি অফিস ক্যানভাস (2D Office)
          </button>
          <button
            onClick={() => setActiveTab('kanban')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'kanban' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <CheckSquare size={18} /> কানবান বোর্ড (Kanban)
          </button>
          <button
            onClick={() => setActiveTab('agents')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'agents' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Users size={18} /> এআই এজেন্ট ম্যানেজমেন্ট (Agents)
          </button>
          <button
            onClick={() => setActiveTab('routines')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'routines' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Clock size={18} /> রুটিন ও শিডিউল (Routines)
          </button>
          <button
            onClick={() => setActiveTab('plugins')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'plugins' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Puzzle size={18} /> প্লাগইনস (Plugins)
          </button>
          <button
            onClick={() => setActiveTab('github')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'github' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <GitBranch size={18} /> গিটহাব ইন্টিগ্রেশন (GitHub)
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <SettingsIcon size={18} /> সেটিংস ও তপস্যা (Settings)
          </button>
        </nav>

        {/* Security & Keychain Status */}
        <div className="p-3 border-t border-office-border bg-slate-900/50 text-xs space-y-1.5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1.5"><Shield size={13} className="text-emerald-400" /> স্যান্ডবক্স:</span>
            <span className="text-emerald-400 font-semibold">সুরক্ষিত (Secure)</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1.5"><Cpu size={13} className="text-blue-400" /> কিচেন স্টোরেজ:</span>
            <span className="text-blue-400 font-semibold">OS Keychain</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-office-border bg-office-card/30 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="font-semibold text-lg capitalize">
              {activeTab === 'office' && '২ডি অফিস ক্যানভাস ও এআই ডেস্কে'}
              {activeTab === 'kanban' && 'কানবান টাস্ক ম্যানেজমেন্ট'}
              {activeTab === 'agents' && 'সীমাহীন এআই এজেন্ট প্যানেল'}
              {activeTab === 'routines' && 'স্বয়ংক্রিয় রুটিন শিডিউল'}
              {activeTab === 'plugins' && 'প্লাগইন ও এক্সটেনশন'}
              {activeTab === 'github' && 'গিটহাব ডিপোজিটরি ও ইস্যু'}
              {activeTab === 'settings' && 'সেটিংস ও ইঞ্জিন তপস্যা (Settings & Engine Test)'}
            </h2>
            <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-medium">
              অ্যাডাপ্টার: ৫টি ইঞ্জিন সংযুক্ত
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-xs text-right">
              <p className="font-medium text-slate-200">রিপন হোসেন শুভ</p>
              <p className="text-slate-400">মালিক ও প্রধান নির্বাহী</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow">
              র
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Approval Notification Banner */}
          {approvalQueue.filter(i => i.status === 'pending').length > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="text-amber-400" size={22} />
                <div>
                  <h4 className="font-semibold text-amber-300 text-sm">অনুমোদন অপেক্ষমাণ (Approval Required)</h4>
                  <p className="text-xs text-slate-300">কোনো এজেন্ট স্বয়ংক্রিয়ভাবে পুশ, সেন্ড বা পেমেন্ট করতে পারবে না। অনুমোদন প্রয়োজন।</p>
                </div>
              </div>
              <div className="flex gap-2">
                {approvalQueue.filter(i => i.status === 'pending').map(item => (
                  <div key={item.id} className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded border border-amber-500/20 text-xs">
                    <span>{item.action_type}</span>
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-0.5 rounded font-medium transition"
                    >
                      অনুমোদন দিন (Approve)
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Office Canvas */}
          {activeTab === 'office' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 2D Office Visual Canvas */}
              <div className="lg:col-span-2 bg-office-card border border-office-border rounded-xl p-6 flex flex-col min-h-[450px] relative overflow-hidden shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-base flex items-center gap-2">
                    <Building2 size={18} className="text-blue-400" /> {selectedOffice} — ২ডি রুম লেআউট
                  </h3>
                  <span className="text-xs text-slate-400">মূল শিল্প ও ক্যানভাস</span>
                </div>

                {/* Simulated 2D Office floor plan */}
                <div className="flex-1 bg-slate-950/70 border border-office-border rounded-lg p-6 relative flex items-center justify-center">
                  <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />

                  {/* Desks / Agents in Office */}
                  <div className="grid grid-cols-2 gap-8 z-10 w-full max-w-lg">
                    <div className="bg-office-card border border-blue-500/40 p-4 rounded-xl shadow-lg flex flex-col items-center text-center">
                      <div className="h-12 w-12 rounded-full bg-blue-600/30 border border-blue-500 flex items-center justify-center text-blue-300 font-bold mb-2">
                        CEO
                      </div>
                      <h4 className="font-semibold text-sm">এআই সিইও ডেস্ক</h4>
                      <p className="text-xs text-slate-400 mt-1">কৌশল নির্ধারণ ও টাস্ক চেইনিং</p>
                      <span className="mt-3 inline-block bg-emerald-500/20 text-emerald-400 text-xs px-2 py-0.5 rounded">সক্রিয়</span>
                    </div>

                    <div className="bg-office-card border border-purple-500/40 p-4 rounded-xl shadow-lg flex flex-col items-center text-center">
                      <div className="h-12 w-12 rounded-full bg-purple-600/30 border border-purple-500 flex items-center justify-center text-purple-300 font-bold mb-2">
                        DEV
                      </div>
                      <h4 className="font-semibold text-sm">কোডার এজেন্ট ডেস্ক</h4>
                      <p className="text-xs text-slate-400 mt-1">বিল্ড → টেস্টার → একসেপ্ট পাইপলাইন</p>
                      <span className="mt-3 inline-block bg-blue-500/20 text-blue-400 text-xs px-2 py-0.5 rounded">বিল্ডিং মোড</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Engine Adapter Status */}
              <div className="bg-office-card border border-office-border rounded-xl p-6 flex flex-col shadow-xl">
                <h3 className="font-semibold text-base mb-4 flex items-center gap-2">
                  <Cpu size={18} className="text-emerald-400" /> এআই ইঞ্জিন অ্যাডাপ্টার
                </h3>
                <p className="text-xs text-slate-400 mb-4">সকল ইঞ্জিন একই ইউনিফাইড অ্যাডাপ্টারের মাধ্যমে টাস্ক চেইন পরিচালনা করে।</p>

                <div className="space-y-3 flex-1">
                  {engines.map((engine, idx) => (
                    <div key={idx} className="bg-slate-900/80 border border-office-border rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-sm">{engine.name}</h4>
                        <p className="text-xs text-slate-400">{engine.model}</p>
                      </div>
                      <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-medium">
                        {engine.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab: Kanban */}
          {activeTab === 'kanban' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {['করণীয় (To Do)', 'চলমান (In Progress)', 'টেস্টিং (Testing by Agent)', 'অনুমোদন ও সমাপ্ত (Accept & Done)'].map((col, idx) => (
                <div key={idx} className="bg-office-card border border-office-border rounded-xl p-4 flex flex-col min-h-[400px]">
                  <h4 className="font-semibold text-sm mb-3 pb-2 border-b border-office-border flex items-center justify-between">
                    <span>{col}</span>
                    <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                      {tasks.filter(t => {
                        const map: Record<string, string> = {
                          'করণীয় (To Do)': 'todo',
                          'চলমান (In Progress)': 'in_progress',
                          'টেস্টিং (Testing by Agent)': 'review',
                          'অনুমোদন ও সমাপ্ত (Accept & Done)': 'done',
                        };
                        return t.status === map[col];
                      }).length
                    }</span>
                  </h4>
                  <div className="flex-1 border border-dashed border-office-border/50 rounded-lg p-3 flex items-center justify-center text-slate-500 text-xs text-center">
                    টাস্ক ড্র্যাগ বা তৈরি করুন
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab: Agents */}
          {activeTab === 'agents' && (
            <div className="space-y-6">
              {/* Header + Add Agent */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg">সীমাহীন এআই এজেন্ট প্যানেল</h3>
                  <p className="text-xs text-slate-400">অসীমিত এজেন্ট তৈরি করুন, সিইও এজেন্ট টাস্ক প্ল্যান পরিচালনা করবে।</p>
                </div>
                <button
                  onClick={loadAgents}
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition border border-office-border"
                >
                  <RotateCw size={14} /> রিফ্রেশ (Refresh)
                </button>
              </div>

              {/* Add Agent Form */}
              <div className="bg-office-card border border-office-border rounded-xl p-5 shadow">
                <h4 className="font-semibold text-sm mb-3 border-b border-office-border pb-2">নতুন এজেন্ট যোগ করুন</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                  <div className="md:col-span-2">
                    <label className="text-xs text-slate-400 block mb-1">এজেন্টের নাম (Agent Name)</label>
                    <input
                      value={newAgentName}
                      onChange={(e) => setNewAgentName(e.target.value)}
                      placeholder="উদা: কোডার এজেন্ট গামা"
                      className="w-full bg-slate-900 border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">প্রकार (Type)</label>
                    <select
                      value={newAgentType}
                      onChange={(e) => setNewAgentType(e.target.value)}
                      className="w-full bg-slate-900 border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option>general</option>
                      <option>CEO</option>
                      <option>Builder</option>
                      <option>Tester</option>
                      <option>Reviewer</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">ক্ষমতা (Capabilities, কমা আলাদা)</label>
                    <input
                      value={newAgentCaps}
                      onChange={(e) => setNewAgentCaps(e.target.value)}
                      placeholder="build, test, review"
                      className="w-full bg-slate-900 border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <button
                    onClick={handleCreateAgent}
                    disabled={!newAgentName.trim()}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow disabled:opacity-50"
                  >
                    এজেন্ট যোগ করুন (Add Agent)
                  </button>
                </div>
              </div>

              {/* CEO Task Plan */}
              <div className="bg-office-card border border-office-border rounded-xl p-5 shadow">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Monitor size={14} className="text-purple-400" /> সিইও টাস্ক প্ল্যান (CEO Task Plan)
                  </h4>
                  <span className="text-xs bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded">চেইন: বিল্ড → টেস্ট → গ্রহন</span>
                </div>
                <p className="text-xs text-slate-400 mb-3">সিইও এজেন্ট একটি টাস্ক চেইন তৈরি করে: বিল্ড এজেন্ট তৈরি করবে, টেস্টার এজেন্ট টেস্ট করবে, তারপর আপনি গ্রহন করবেন।</p>
                <button
                  onClick={handleCeoPlan}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow flex items-center justify-center gap-2"
                >
                  <Play size={14} /> সিইও টাস্ক প্ল্যান তৈরি করুন (Generate CEO Plan)
                </button>
              </div>

              {/* Agents Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {agentsLoading ? (
                  <div className="col-span-3 text-center py-8 text-slate-400 text-sm">এজেন্ট লোড করা হচ্ছে...</div>
                ) : agents.length === 0 ? (
                  <div className="col-span-3 text-center py-8 text-slate-500 text-sm italic">কোনো এজেন্ট নেই। उपर থেকে একটি এজেন্ট যোগ করুন।</div>
                ) : (
                  agents.map(agent => {
                    const isCEO = agent.type === 'CEO';
                    return (
                      <div key={agent.id} className="bg-office-card border border-office-border rounded-xl p-5 shadow flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white font-bold ${
                              isCEO ? 'bg-purple-600' : 'bg-blue-600'
                            }`}>
                              {agent.name.charAt(0)}
                            </div>
                            <div>
                              <h4 className="font-semibold text-base">{agent.name}</h4>
                              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">{agent.type}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleAgentStatus(agent, agent.status === 'idle' ? 'বিল্ডিং (Building)' : 'idle')}
                            className="text-xs text-blue-400 hover:underline"
                          >
                            কনফিগার (Configure)
                          </button>
                        </div>
                        <p className="text-xs text-slate-400 mb-3 flex-1">
                         {b('বর্তমান কাজ: ')}{agent.capabilities_json ? 'ক handy ধারণ করে' : ''}
                          {agent.capabilities_json ? JSON.parse(agent.capabilities_json).join(', ') : ''}
                        </p>
                        <div className="flex items-center justify-between pt-3 border-t border-office-border">
                          <div className="flex items-center gap-1 text-xs">
                            <CheckCircle2 size={12} />
                            <span className={agent.status === 'idle' ? 'text-emerald-400 font-medium' : 'text-blue-400 font-medium'}>
                              {statusLabel(agent.status)}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleAgentStatus(agent, 'idle')}
                              className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-2 py-1 rounded"
                              disabled={agent.status === 'idle'}
                            >
                              নিরhabi (Idle)
                            </button>
                            <button
                              onClick={() => handleAgentStatus(agent, 'বিল্ডিং (Building)')}
                              className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded"
                              disabled={agent.status === 'বিল্ডিং (Building)'}
                            >
                              বিল্ডিং (Building)
                            </button>
                          </div>
                        </div>
                        {isCEO && (
                          <div className="mt-3 pt-3 border-t border-office-border">
                            <button
                              onClick={handleCeoPlan}
                              className="w-full text-xs bg-purple-600/20 text-purple-400 hover:bg-purple-600 hover:text-white px-2 py-1.5 rounded transition border border-purple-500/30"
                            >
                              সিইও প্ল্যান চালু করুন (Run CEO Plan)
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Tab: Build & Run History */}
          {activeTab === 'agents' && (
            <div className="mt-6 space-y-6">
              {/* Build Form */}
              <div className="bg-office-card border border-office-border rounded-xl p-5 shadow">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Terminal size={14} className="text-blue-400" /> বিল্ড ও এক্সিকিউশন (Build & Execute)
                  </h4>
                  <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded">অনুমোদন-গেটেড (Approval-Gated)</span>
                </div>
                <p className="text-xs text-slate-400 mb-4">একটি টাস্ক বেছে নিন, এজেন্ট ও ইঞ্জিন নির্বাচন করুন, কমান্ড লিখুন। এক্সিকিউশন শুরু হতে হলে আপনার অনুমোদন দরকার।</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">টাস্ক</label>
                    <select
                      value={buildForm.taskId}
                      onChange={(e) => setBuildForm({ ...buildForm, taskId: e.target.value })}
                      className="w-full bg-slate-900 border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="">টাস্ক বেছে নিন</option>
                      {tasks.map(t => (
                        <option key={t.id} value={t.id}>{t.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">এজেন্ট</label>
                    <select
                      value={buildForm.agentId}
                      onChange={(e) => setBuildForm({ ...buildForm, agentId: e.target.value })}
                      className="w-full bg-slate-900 border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="">এজেন্ট বেছে নিন</option>
                      {agents.map(a => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">ইঞ্জিন</label>
                    <select
                      value={buildForm.engineType}
                      onChange={(e) => setBuildForm({ ...buildForm, engineType: e.target.value })}
                      className="w-full bg-slate-900 border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="claude-code">Claude Code</option>
                      <option value="opencode">OpenCode</option>
                      <option value="antigravity">Antigravity CLI</option>
                      <option value="gemini">Gemini API</option>
                      <option value="codex">Codex CLI</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs text-slate-400 block mb-1">কমান্ড (Command)</label>
                    <input
                      value={buildForm.command}
                      onChange={(e) => setBuildForm({ ...buildForm, command: e.target.value })}
                      placeholder="উদা: echo বিল্ড সফল"
                      className="w-full bg-slate-900 border border-office-border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={handleBuildRun}
                    disabled={isBuilding || !buildForm.taskId || !buildForm.agentId || !buildForm.command.trim()}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isBuilding ? (
                      <div className="flex items-center gap-1">
                        <RefreshCw size={14} className="animate-spin" />
                        অনুরোধ পাঠানো হচ্ছে...
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Play size={14} /> বিল্ড অনুরোধ পাঠান (Request Build)
                      </div>
                    )}
                  </button>
                  {buildResult && (
                    <div className={`px-4 py-2 rounded text-xs font-medium border ${
                      buildResult.ok ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'
                    }`}>
                      {buildResult.output}
                    </div>
                  )}
                </div>
              </div>

              {/* Execute pending approvals */}
              <div className="bg-office-card border border-office-border rounded-xl p-5 shadow">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Gavel size={14} className="text-amber-400" /> এক্সিকিউশন অনুমোদন (Execution Approval)
                  </h4>
                  <span className="text-xs text-slate-400">শুধু আপনি চালানোর অনুমোদন দিতে পারবেন</span>
                </div>
                {approvals.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-sm italic">কোনো অপেক্ষমান অনুমোদন নেই।</div>
                ) : (
                  <div className="space-y-3">
                    {approvals.filter(a => a.status === 'pending').map(approval => (
                      <div key={approval.id} className="bg-slate-900 border border-office-border rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium text-slate-200">{approval.task_title ? approval.task_title : 'টাস্ক #' + approval.task_id} — {approval.action_type}</p>
                          <p className="text-[10px] text-slate-500">অনুরোধকর্তা: #{approval.requested_by} • {approval.requested_at}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(approval.id)}
                            className="text-xs bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded border border-emerald-500/30 transition"
                          >
                            অনুমোদন দিন (Approve)
                          </button>
                          <button
                            onClick={() => handleReject(approval.id)}
                            className="text-xs bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white px-3 py-1.5 rounded border border-red-500/30 transition"
                          >
                            প্রত্যাখ্যান (Reject)
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Run History / Logs */}
              <div className="bg-office-card border border-office-border rounded-xl p-5 shadow">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Logs size={14} className="text-emerald-400" /> রান हिस্টরি ও লগস (Run History)
                  </h4>
                  <button
                    onClick={loadExecutions}
                    className="text-xs text-blue-400 hover:underline"
                  >
                    রিফ্রেশ (Refresh)
                  </button>
                </div>
                <p className="text-xs text-slate-400 mb-3">প্রতিটি বিল্ড এক্সিকিউশনের রেকর্ড, স্ট্যাটাস, আউটপুট ও টাইমস্টাম্প সংরক্ষিত থাকে।</p>
                {executionsLoading ? (
                  <div className="text-center py-6 text-slate-400 text-sm">রান हिस্টরি লোড করা হচ্ছে...</div>
                ) : executions.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-sm italic">কোনো রান রেকর্ড নেই। উপরে একটি বিল্ড চালান।</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-office-border text-slate-400">
                          <th className="pb-2 pr-2">ইডি (ID)</th>
                          <th className="pb-2 pr-2">টাস্ক (Task)</th>
                          <th className="pb-2 pr-2">এজেন্ট (Agent)</th>
                          <th className="pb-2 pr-2">ইঞ্জিন (Engine)</th>
                          <th className="pb-2 pr-2">স্ট্যাটাস (Status)</th>
                          <th className="pb-2 pr-2">কমান্ড (Command)</th>
                          <th className="pb-2">সময় (Time)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {executions.map(ex => (
                          <tr key={ex.id} className="border-b border-office-border/50 hover:bg-slate-900/30">
                            <td className="py-2 pr-2 text-slate-300 font-mono">{ex.id}</td>
                            <td className="py-2 pr-2 text-slate-200">{ex.task_title ? ex.task_title : 'টাস্ক #' + ex.task_id}</td>
                            <td className="py-2 pr-2 text-slate-200">{ex.agent_name || 'অজ্ঞাত'}</td>
                            <td className="py-2 pr-2 text-slate-200">{ex.engine_type}</td>
                            <td className="py-2 pr-2">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                ex.status === 'success' ? 'bg-emerald-500/20 text-emerald-400' :
                                ex.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                                ex.status === 'running' ? 'bg-blue-500/20 text-blue-400' :
                                ex.status === 'approved' ? 'bg-purple-500/20 text-purple-400' :
                                'bg-slate-800 text-slate-400'
                              }`}>
                                {execStatusBadge(ex.status)}
                              </span>
                            </td>
                            <td className="py-2 pr-2 text-slate-400 font-mono truncate max-w-[200px]">{ex.command}</td>
                            <td className="py-2 pr-2 text-slate-400 font-mono">{ex.created_at}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {buildResult && (
                  <div className="mt-4 p-3 bg-slate-900 border border-office-border rounded text-xs text-slate-300 font-mono overflow-x-auto whitespace-pre-wrap">
                    সর্বশেষ আউটপুট: {buildResult.output}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Routines */}
          {activeTab === 'routines' && (
            <div className="bg-office-card border border-office-border rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-lg">স্বয়ংক্রিয় রুটিন ও শিডিউল (Routines)</h3>
              <p className="text-xs text-slate-400">নির্দিষ্ট সময়ে বা দিনে স্বয়ংক্রিয়ভাবে টাস্ক এক্সিকিউট করার শিডিউল সেটআপ।</p>
              <div className="border border-office-border rounded-lg p-6 text-center text-slate-400 text-sm">
                কোনো রুটিন শিডিউল করা নেই। নতুন রুটিন তৈরি করুন।
              </div>
            </div>
          )}

          {/* Tab: Plugins */}
          {activeTab === 'plugins' && (
            <div className="bg-office-card border border-office-border rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-lg">প্লাগইন ও এক্সটেনশন মার্কেটপ্লেস</h3>
              <p className="text-xs text-slate-400">অফিসের কার্যক্ষমতা বাড়াতে কাস্টম প্লাগইন ইনস্টল ও ম্যানেজ করুন।</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-office-border rounded-lg p-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-sm">গিটহাব সিঙ্ক প্লাগইন</h4>
                    <p className="text-xs text-slate-400">অটোমেটিক ইস্যু ও পিআর সিঙ্ক</p>
                  </div>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded">ইনস্টল করা আছে</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab: GitHub */}
          {activeTab === 'github' && (
            <div className="bg-office-card border border-office-border rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-lg">গিটহাব ডিপোজিটরি ইন্টিগ্রেশন</h3>
              <p className="text-xs text-slate-400">কোনো পুশ বা ডিলিট আপনার অনুমোদন ছাড়া করা হবে না।</p>
              <div className="border border-office-border rounded-lg p-6 text-center space-y-3">
                <p className="text-sm text-slate-300">কোনো গিটহাব ডিপোজিটরি সংযুক্ত নেই।</p>
                <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow">
                  গিটহাব অ্যাকাউন্ট কানেক্ট করুন
                </button>
              </div>
            </div>
          )}

          {/* Tab: Settings */}
          {activeTab === 'settings' && (
            <div className="bg-office-card border border-office-border rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">সেটিংস ও ইঞ্জিন তপস্যা (Settings)</h3>
                <div className="flex items-center gap-3">
                  {testResult && (
                    <div className={`px-4 py-2 rounded text-sm font-medium ${testResult.message.includes('সফল') ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
                      {testResult.message}
                    </div>
                  )}
                  <button
                    onClick={handleTestClaudeCode}
                    disabled={isTesting}
                    className={`w-full flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition shadow ${isTesting ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
                  >
                    {isTesting ? (
                      <div className="flex items-center gap-1">
                        <RefreshCw size={16} className="animate-spin" />
                        তপস্যা চলছে (Testing...)
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Activity size={16} />
                        ক্লাউড কোড তপস্যা করুন (Test Claude Code)
                      </div>
                    )}
                  </button>
                  <button
                    onClick={handleStop}
                    disabled={!isTesting}
                    className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow"
                  >
                    <StopCircle size={16} /> বন্ধ করুন (Stop)
                  </button>
                </div>
              </div>

              <h4 className="font-semibold text-base border-b border-office-border pb-2">ইঞ্জিন অ্যাডাপ্টার স্ট্যাটাস (Engine Adapter Status)</h4>
              <div className="space-y-3">
                {settingsEngineStatus ? (
                  <>
                    <div className="bg-slate-900/80 border border-office-border rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-sm">Claude Code</h5>
                        <p className="text-xs text-slate-400">Claude 3.5 Sonnet</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-xs px-2 py-1 rounded font-medium ${
                          settingsEngineStatus.claudeCode.status === 'testing'
                            ? 'bg-amber-500/20 text-amber-400'
                            : settingsEngineStatus.claudeCode.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {settingsEngineStatus.claudeCode.status === 'testing' ? 'তপস্যা চলছে (Testing...)' : settingsEngineStatus.claudeCode.status === 'active' ? 'সক্রিয় (Active)' : 'অনির্ধারিত (Idle)'}
                        </span>
                        {settingsEngineStatus.claudeCode.lastTest && (
                          <span className="text-xs text-slate-500">
                            শেষ তপস্যা: {new Date(settingsEngineStatus.claudeCode.lastTest).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="bg-slate-900/80 border border-office-border rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-sm">OpenCode</h5>
                        <p className="text-xs text-slate-400">{settingsEngineStatus.openCode.model}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        settingsEngineStatus.openCode.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {settingsEngineStatus.openCode.status === 'active' ? 'সক্রিয় (Active)' : 'প্রস্তুত (Ready)'}
                      </span>
                    </div>
                    <div className="bg-slate-900/80 border border-office-border rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-sm">Antigravity CLI</h5>
                        <p className="text-xs text-slate-400">{settingsEngineStatus.antigravity.model}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        settingsEngineStatus.antigravity.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {settingsEngineStatus.antigravity.status === 'active' ? 'সক্রিয় (Active)' : 'প্রস্তুত (Ready)'}
                      </span>
                    </div>
                    <div className="bg-slate-900/80 border border-office-border rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-sm">Gemini API</h5>
                        <p className="text-xs text-slate-400">{settingsEngineStatus.gemini.model}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        settingsEngineStatus.gemini.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {settingsEngineStatus.gemini.status === 'active' ? 'সক্রিয় (Active)' : 'প্রস্তুত (Ready)'}
                      </span>
                    </div>
                    <div className="bg-slate-900/80 border border-office-border rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-sm">Codex CLI</h5>
                        <p className="text-xs text-slate-400">{settingsEngineStatus.codex.model}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        settingsEngineStatus.codex.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {settingsEngineStatus.codex.status === 'active' ? 'সক্রিয় (Active)' : 'প্রস্তুত (Ready)'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-slate-500 text-sm italic">স্ট্যাটাস লোড করা হচ্ছে...</div>
                )}
              </div>

              <div className="border border-office-border rounded-lg p-4 bg-slate-900/50">
                <h5 className="font-semibold text-sm mb-3 border-b border-office-border pb-1">নিরাপত্তা নোট (Security Note)</h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  ক্লাউড কোড তপস্যা ফিচারটি আপনার অনুমোদন ছাড়া কোনো পুশ, সেন্ড বা পেমেন্ট করবে না। তপস্যা শুধু ইঞ্জিনের সংযোগ যাচাই করে। 'বন্ধ করুন' বাটনটি শুধু সক্রিয় তপস্যা চলাকালীন কাজ করবে। বিল্ড ও এক্সিকিউশন শুধু আপনার স্পষ্ট অনুমোদন পরেই চলে।
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Helper: render Bengali task note
function b(s: string) {
  return s;
}
