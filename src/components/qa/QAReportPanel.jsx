import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Copy, CheckCircle2, XCircle, Clock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FIX_SUGGESTIONS = {
  missing_images: 'Go to Admin > Product Readiness and upload images for flagged products.',
  placeholder_fallback: 'Check productImageUtils.js — DEFAULT_PRODUCT_IMAGE_URL must be a valid data URI or URL.',
  storefront_active_only: 'Review Admin > Products and deactivate products that should not be visible.',
  no_broken_images: 'Go to Admin > Products and fix or remove products with invalid image URLs.',
  products_from_db: 'Go to Admin > Products and add at least one active product.',
  combos_from_db: 'Go to Admin > Service Combos and add combo configs + pricing rules.',
  data_validation: 'Fix products/combos with empty names or missing prices in Admin.',
  negative_prices: 'Go to Admin > Products and set valid prices (> ₹0) for flagged products.',
  route_links: 'Check navigation component imports for invalid page names.',
  garages_exist: 'Go to Admin > Garages and add at least one active garage.',
  create_product: 'Check database write permissions and entity schema.',
  update_price: 'Run "Create Test Product" first, then retry price update.',
  toggle_visibility: 'Run "Create Test Product" first, then retry visibility toggle.',
  cleanup: 'Manually delete QA test records from Admin > Products if needed.',
};

export default function QAReportPanel({ testResults, lastRunTime }) {
  const [copied, setCopied] = useState(false);

  const { data: recentEvents = [], refetch } = useQuery({
    queryKey: ['appEvents'],
    queryFn: () => base44.entities.AppEvents.list('-timestamp', 50),
  });

  const failures = testResults.filter(r => r.status === 'fail');
  const passes = testResults.filter(r => r.status === 'pass');

  const generateReport = () => {
    const lines = [
      '═══════════════════════════════════════',
      '     BICA QA REPORT',
      `     Generated: ${new Date().toLocaleString()}`,
      lastRunTime ? `     Last Test Run: ${new Date(lastRunTime).toLocaleString()}` : '',
      '═══════════════════════════════════════',
      '',
      `SUMMARY: ${passes.length} PASSED, ${failures.length} FAILED, ${testResults.length} TOTAL`,
      '',
    ];

    if (failures.length > 0) {
      lines.push('── FAILURES ──────────────────────────');
      failures.forEach((f, i) => {
        lines.push(`${i + 1}. [FAIL] ${f.label}`);
        lines.push(`   Component: ${f.component || 'Unknown'}`);
        lines.push(`   Error: ${f.message}`);
        lines.push(`   Fix: ${FIX_SUGGESTIONS[f.id] || 'Check admin panel and entity data.'}`);
        lines.push('');
      });
    } else {
      lines.push('✅ All automated tests passed!');
      lines.push('');
    }

    if (passes.length > 0) {
      lines.push('── PASSED ────────────────────────────');
      passes.forEach(p => lines.push(`✓ ${p.label}`));
      lines.push('');
    }

    lines.push('── NOTES ─────────────────────────────');
    lines.push('• Complete the Manual Checklist tab for full QA coverage.');
    lines.push('• Always run QA after admin changes to pricing/products/combos.');
    lines.push('• Enable Test Mode before running test data creation tests.');
    lines.push('═══════════════════════════════════════');

    return lines.join('\n');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Report Actions */}
      <div className="flex gap-3">
        <Button onClick={handleCopy} className="gap-2 bg-[#003A70] hover:bg-[#002855] text-white">
          {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy QA Report'}
        </Button>
        <Button variant="outline" onClick={() => refetch()} className="gap-2">
          <RefreshCw className="w-4 h-4" /> Refresh Logs
        </Button>
      </div>

      {/* Failures Summary */}
      {testResults.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <h3 className="font-semibold text-sm text-[#1A1A1A]">Test Results Summary</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {testResults.map(r => (
              <div key={r.id} className="flex items-start gap-3 px-4 py-3">
                {r.status === 'pass'
                  ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                  : <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#1A1A1A]">{r.label}</p>
                  <p className={`text-xs mt-0.5 ${r.status === 'fail' ? 'text-red-600' : 'text-[#6B6B6B]'}`}>
                    {r.message}
                  </p>
                  {r.status === 'fail' && FIX_SUGGESTIONS[r.id] && (
                    <p className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded mt-1">
                      💡 {FIX_SUGGESTIONS[r.id]}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {testResults.length === 0 && (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center text-[#6B6B6B]">
          <p className="text-sm">Run automated tests first to see the report here.</p>
        </div>
      )}

      {/* Recent Event Logs */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
          <h3 className="font-semibold text-sm text-[#1A1A1A]">Recent Event Logs (AppEvents)</h3>
          <span className="text-xs text-[#6B6B6B]">{recentEvents.length} entries</span>
        </div>
        <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
          {recentEvents.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-[#6B6B6B]">No events logged yet.</div>
          ) : recentEvents.slice(0, 30).map(ev => (
            <div key={ev.id} className="flex items-start gap-3 px-4 py-2.5">
              {ev.success
                ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                : <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#003A70]">{ev.eventType}</span>
                  {ev.entityType && <span className="text-xs text-[#6B6B6B]">· {ev.entityType}</span>}
                  {ev.isTestMode && <span className="text-xs bg-amber-100 text-amber-700 px-1 rounded">test</span>}
                </div>
                <p className="text-xs text-[#6B6B6B] truncate">{ev.message}</p>
              </div>
              <div className="flex items-center gap-1 text-xs text-[#6B6B6B] shrink-0">
                <Clock className="w-3 h-3" />
                {new Date(ev.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}