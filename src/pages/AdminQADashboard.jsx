import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AdminLayout from '@/components/admin/AdminLayout';
import QATestRunner from '@/components/qa/QATestRunner.jsx';
import QAManualChecklist from '@/components/qa/QAManualChecklist.jsx';
import QAReportPanel from '@/components/qa/QAReportPanel.jsx';
import QATestModeToggle from '@/components/qa/QATestModeToggle.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, FlaskConical, ClipboardList, FileText } from 'lucide-react';

export default function AdminQADashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [testResults, setTestResults] = useState([]);
  const [lastRunTime, setLastRunTime] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const u = await base44.auth.me();
        if (!u || u.role !== 'admin') {
          navigate(createPageUrl('Home'));
          return;
        }
        setUser(u);
      } catch {
        navigate(createPageUrl('Home'));
      } finally {
        setAuthChecked(true);
      }
    };
    checkAuth();
  }, [navigate]);

  if (!authChecked) return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F4F4]">
      <div className="text-[#003A70] font-semibold">Checking access...</div>
    </div>
  );

  if (!user) return null;

  const passed = testResults.filter(r => r.status === 'pass').length;
  const failed = testResults.filter(r => r.status === 'fail').length;
  const total = testResults.length;

  return (
    <AdminLayout currentPageName="AdminQADashboard">
      <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#003A70] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1A1A1A]">QA / Test Dashboard</h1>
              <p className="text-sm text-[#6B6B6B]">Admin-only: system validation & data sync verification</p>
            </div>
          </div>
          <QATestModeToggle />
        </div>

        {/* Summary Cards */}
        {total > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Checks', value: total, color: 'text-[#003A70]', bg: 'bg-blue-50' },
              { label: 'Passed', value: passed, color: 'text-green-700', bg: 'bg-green-50' },
              { label: 'Failed', value: failed, color: 'text-red-600', bg: 'bg-red-50' },
              { label: 'Last Run', value: lastRunTime ? new Date(lastRunTime).toLocaleTimeString() : '—', color: 'text-gray-600', bg: 'bg-gray-50' },
            ].map(c => (
              <div key={c.label} className={`${c.bg} rounded-xl p-4 text-center`}>
                <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
                <div className="text-xs text-[#6B6B6B] mt-1">{c.label}</div>
              </div>
            ))}
          </div>
        )}

        <Tabs defaultValue="automated">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="automated" className="flex items-center gap-2 text-xs sm:text-sm">
              <FlaskConical className="w-4 h-4" /> Automated Tests
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex items-center gap-2 text-xs sm:text-sm">
              <ClipboardList className="w-4 h-4" /> Manual Checklist
            </TabsTrigger>
            <TabsTrigger value="report" className="flex items-center gap-2 text-xs sm:text-sm">
              <FileText className="w-4 h-4" /> QA Report
            </TabsTrigger>
          </TabsList>

          <TabsContent value="automated" className="mt-4">
            <QATestRunner
              onResultsUpdate={(results) => {
                setTestResults(results);
                setLastRunTime(Date.now());
              }}
            />
          </TabsContent>

          <TabsContent value="manual" className="mt-4">
            <QAManualChecklist />
          </TabsContent>

          <TabsContent value="report" className="mt-4">
            <QAReportPanel testResults={testResults} lastRunTime={lastRunTime} />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}