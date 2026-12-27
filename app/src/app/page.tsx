'use client';

import React, { useState } from 'react';
import {
  Building2, Users, CheckSquare, Terminal, GitBranch,
  Cpu, Shield, Clock, Puzzle, Play, CheckCircle2, AlertCircle, RefreshCw,
  StopCircle, Settings as SettingsIcon, Activity
} from 'lucide-react';

export default function OfficeDashboard() {
  const [activeTab, setActiveTab] = useState<'office' | 'kanban' | 'agents' | 'routines' | 'plugins' | 'github' | 'settings'>('office');
  const [selectedOffice, setSelectedOffice] = useState('প্রধান অফিস (Main Office)');
  const [approvalQueue, setApprovalQueue] = useState([
    { id: 1, action: 'রিপোজটরিতে পুশ (Push to GitHub)', agent: 'কোডার এজেন্ট আলফা', status: 'pending' },
    { id: 2, action: 'নতুন প্লাগইন ইনস্টল (Install Plugin)', agent: 'সিস্টেম এজেন্ট', status: 'pending' },
  ]);

  const engines = [
    { name: 'Claude Code', status: 'সক্রিয় (Active)', model: 'Claude 3.5 Sonnet' },
    { name: 'OpenCode', status: 'সক্রিয় (Active)', model: 'OpenCode Standard' },
    { name: 'Antigravity CLI', status: 'প্রস্তুত (Ready)', model: 'Antigravity v2' },
    { name: 'Gemini API', status: 'সক্রিয় (Active)', model: 'Gemini 1.5 Pro' },
    { name: 'Codex CLI', status: 'প্রস্তুত (Ready)', model: 'OpenAI Codex' },
  ];

  const agents = [
    { id: 1, name: 'এআই সিইও (AI CEO)', type: 'CEO', status: 'কাজে ব্যস্ত (Busy)', task: 'কোম্পানি স্ট্র্যাটেজি নির্ধারণ' },
    { id: 2, name: 'কোডার এজেন্ট আলফা', type: 'Builder', status: 'বিল্ডিং (Building)', task: 'নেক্সটজেএস ইউআই কম্পোনেন্ট তৈরি' },
    { id: 3, name: 'টেস্টার এজেন্ট বিটা', type: 'Tester', status: 'অপেক্ষমাণ (Waiting)', task: 'কোড টেস্টিং ও কোয়ালিটি চেক' },
  ];

  // Settings state
  const [settingsEngineStatus, setSettingsEngineStatus] = useState<{
    claudeCode: { status: string; model: string; lastTest: string | null };
    openCode: { status: string; model: string; lastTest: string | null };
    antigravity: { status: string; model: string; lastTest: string | null };
    gemini: { status: string; model: string; lastTest: string | null };
    codex: { status: string; model: string; lastTest: string | null };
  } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ engine: string; model: string; message: string } | null>(null);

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
      await loadSettingsEngineStatus();
    }
  };

  const handleStop = async () => {
    const result = await window.api.engine.stop();
    setTestResult({ engine: 'Claude Code', model: 'Claude 3.5 Sonnet', message: 'বন্ধ করা হয়েছে (Stopped): ' + JSON.stringify(result) });
    await loadSettingsEngineStatus();
  };

  const loadSettingsEngineStatus = async () => {
    const status = await window.api.engine.getStatus();
    setSettingsEngineStatus(status as any);
  };

  const handleApprove = (id: number) => {
    setApprovalQueue(prev => prev.map(item => item.id === id ? { ...item, status: 'approved' } : item));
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
                    <span>{item.action}</span>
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
                    <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400">0</span>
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
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">সীমাহীন এআই এজেন্ট তালিকা</h3>
                <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow">
                  + নতুন এজেন্ট যোগ করুন
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {agents.map(agent => (
                  <div key={agent.id} className="bg-office-card border border-office-border rounded-xl p-5 shadow">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-base">{agent.name}</h4>
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded font-medium">{agent.type}</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-4">বর্তমান কাজ: <span className="text-slate-200">{agent.task}</span></p>
                    <div className="flex items-center justify-between pt-3 border-t border-office-border text-xs">
                      <span className="text-emerald-400 font-medium flex items-center gap-1">
                        <CheckCircle2 size={14} /> {agent.status}
                      </span>
                      <button className="text-blue-400 hover:underline">কনফিগার</button>
                    </div>
                  </div>
                ))}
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
                  ক্লাউড কোড তপস্যা ফিচারটি আপনার অনুমোদন ছাড়া কোনো পুশ, সেন্ড বা পেমেন্ট করবে না। তপস্যা শুধু ইঞ্জিনের সংযোগ যাচাই করে। 'বন্ধ করুন' বাটনটি শুধু সক্রিয় তপস্যা চলাকালীন কাজ করবে।
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
