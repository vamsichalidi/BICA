import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Eye, Search, FileText, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

const PAYMENT_COLORS = {
  pending:  'bg-yellow-100 text-yellow-700',
  paid:     'bg-green-100 text-green-700',
  failed:   'bg-red-100 text-red-700',
  refunded: 'bg-purple-100 text-purple-700',
};

const ORDER_COLORS = {
  created:     'bg-gray-100 text-gray-700',
  booked:      'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  completed:   'bg-green-100 text-green-700',
  cancelled:   'bg-red-100 text-red-700',
};

export default function AdminServiceOrders() {
  const qc = useQueryClient();
  const vehicleMode = localStorage.getItem('vehicleMode') || 'car';
  const [search, setSearch] = useState('');
  const [filterPayment, setFilterPayment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [detail, setDetail] = useState(null);
  const [generatingId, setGeneratingId] = useState(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['serviceOrders', vehicleMode],
    queryFn: () => base44.entities.UnifiedOrder.list('-created_date', 200),
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['serviceOrderCustomers'],
    queryFn: () => base44.entities.Customer.list('-created_date', 500),
    staleTime: 60000,
  });

  const customerMap = Object.fromEntries(customers.map(c => [c.id, c]));

  const updateOrder = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UnifiedOrder.update(id, data),
    onSuccess: () => qc.invalidateQueries(['serviceOrders']),
  });

  const filtered = orders.filter(o => {
    const matchVehicle = (o.vehicle_type || 'car') === vehicleMode;
    const matchPayment = filterPayment === 'all' || o.paymentStatus === filterPayment;
    const matchStatus  = filterStatus === 'all'  || o.orderStatus === filterStatus;
    const q = search.toLowerCase();
    const cust = customerMap[o.customerId];
    const custStr = cust ? `${cust.fullName} ${cust.phone} ${cust.email}` : o.customerId;
    const matchSearch  = !q || [o.orderNo, custStr].some(v => v?.toLowerCase().includes(q));
    return matchVehicle && matchPayment && matchStatus && matchSearch;
  });

  const generateReceipt = async (order) => {
    setGeneratingId(order.id);
    try {
      const result = await base44.functions.invoke('generateReceiptPdf', { orderId: order.id });
      if (result?.ok) {
        toast.success('Receipt PDF generated!');
        qc.invalidateQueries(['serviceOrders']);
        // Update detail if open
        if (detail?.id === order.id) {
          setDetail(prev => ({ ...prev, receiptPdfUrl: result.receiptPdfUrl }));
        }
      } else {
        toast.error(result?.error || 'Failed to generate receipt');
      }
    } catch (e) {
      toast.error('Error: ' + e.message);
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <AdminLayout currentPage="AdminServiceOrders">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">
          {vehicleMode === 'bike' ? 'Bike Service Orders' : 'Car Service Orders'}
        </h1>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order no, customer…" className="pl-9 h-9" />
          </div>
          <Select value={filterPayment} onValueChange={setFilterPayment}>
            <SelectTrigger className="w-40 h-9"><SelectValue placeholder="Payment" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payments</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-44 h-9"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="created">Created</SelectItem>
              <SelectItem value="booked">Booked</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-[#003A70]" />
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead className="bg-[#F4F4F4] border-b">
                  <tr>
                    {['Order No','Date','Customer','Phone','Total','Payment','Status',''].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[#6B6B6B]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-[#6B6B6B]">No service orders found</td></tr>
                  ) : filtered.map(o => {
                    const cust = customerMap[o.customerId];
                    return (
                      <tr key={o.id} className="border-t border-gray-100 hover:bg-[#F4F4F4]/50">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-[#003A70]">{o.orderNo}</td>
                        <td className="px-4 py-3 text-xs text-[#6B6B6B]">
                          {new Date(o.created_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-[#1A1A1A]">{cust?.fullName || '—'}</td>
                        <td className="px-4 py-3 text-xs text-[#6B6B6B]">{cust?.phone || '—'}</td>
                        <td className="px-4 py-3 font-bold text-[#003A70]">₹{(o.totalAmount || 0).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3">
                          <select
                            value={o.paymentStatus}
                            onChange={e => updateOrder.mutate({ id: o.id, data: { paymentStatus: e.target.value } })}
                            className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${PAYMENT_COLORS[o.paymentStatus]}`}
                          >
                            {['pending','paid','failed','refunded'].map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={o.orderStatus}
                            onChange={e => updateOrder.mutate({ id: o.id, data: { orderStatus: e.target.value } })}
                            className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${ORDER_COLORS[o.orderStatus]}`}
                          >
                            {['created','booked','in_progress','completed','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDetail(o)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                  </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="font-bold text-[#003A70]">{detail.orderNo}</h2>
              <button onClick={() => setDetail(null)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>

            <div className="p-5 space-y-2 text-sm">
              {[
                ['Order No',     detail.orderNo],
                ['Customer',     customerMap[detail.customerId]?.fullName || detail.customerId],
                ['Phone',        customerMap[detail.customerId]?.phone || '—'],
                ['Email',        customerMap[detail.customerId]?.email || '—'],
                ['Cart ID',      detail.cartId],
                ['Subtotal',     `₹${(detail.subtotal || 0).toLocaleString('en-IN')}`],
                ['Total',        `₹${(detail.totalAmount || 0).toLocaleString('en-IN')}`],
                ['Currency',     detail.currency],
                ['Payment',      detail.paymentStatus],
                ['Status',       detail.orderStatus],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-4">
                  <span className="text-[#6B6B6B] w-28 shrink-0">{label}</span>
                  <span className="font-medium flex-1">{value}</span>
                </div>
              ))}

              {/* Receipt PDF section */}
              <div className="pt-4 border-t space-y-3">
                {detail.receiptPdfUrl ? (
                  <a
                    href={detail.receiptPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[#003A70] font-medium text-sm hover:underline"
                  >
                    <FileText className="w-4 h-4" />
                    View Receipt PDF
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-xs text-[#6B6B6B]">No receipt PDF generated yet.</p>
                )}

                <Button
                  onClick={() => generateReceipt(detail)}
                  disabled={generatingId === detail.id}
                  className="w-full bg-[#003A70] hover:bg-[#002a55] text-white"
                >
                  {generatingId === detail.id ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating…</>
                  ) : (
                    <><FileText className="w-4 h-4 mr-2" /> Generate Receipt PDF</>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}