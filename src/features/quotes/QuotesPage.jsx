
import { useEffect, useState } from 'react';
import {
  Search,
  FileText,
  Eye,
  X,
  Clock,
  User,
  Mail,
  Phone,
  Package,
  MessageSquare,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatDate';

const statuses = [
  'new',
  'contacted',
  'in-progress',
  'completed',
  'cancelled',
];

const QuotesPage = () => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [editData, setEditData] = useState({
    status: 'new',
    adminNotes: '',
  });

  const fetchQuotes = async () => {
    try {
      setLoading(true);

      const response = await api.get(API_ENDPOINTS.QUOTES.LIST);
      setQuotes(response.data.quotes || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load quote requests.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  const filteredQuotes = quotes.filter((quote) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      quote.customerName,
      quote.email,
      quote.phone,
      quote.productName,
      quote.categoryName,
    ].some((value) => value?.toLowerCase().includes(searchText));

    const matchesStatus =
      statusFilter === 'all' || quote.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openQuote = (quote) => {
    setSelectedQuote(quote);

    setEditData({
      status: quote.status || 'new',
      adminNotes: quote.adminNotes || '',
    });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!selectedQuote) return;

    try {
      setUpdating(true);

      const response = await api.patch(
        API_ENDPOINTS.QUOTES.UPDATE(selectedQuote._id),
        editData
      );

      const updatedQuote = response.data.quote || {
        ...selectedQuote,
        ...editData,
      };

      setQuotes((current) =>
        current.map((quote) =>
          quote._id === selectedQuote._id ? updatedQuote : quote
        )
      );

      setSelectedQuote(updatedQuote);

      toast.success('Quote request updated successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to update quote request.'
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading quote requests..." />;
  }

  return (
    <div>
      <PageHeader
        title="Quote Requests"
        description="Review and manage customer memorial pricing enquiries."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard label="Total Requests" value={quotes.length} />
        <SummaryCard
          label="New Requests"
          value={quotes.filter((item) => item.status === 'new').length}
        />
        <SummaryCard
          label="Completed"
          value={quotes.filter((item) => item.status === 'completed').length}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer or product..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#a37547]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#a37547]"
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.replace('-', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#faf8f5] text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Product</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredQuotes.length > 0 ? (
                filteredQuotes.map((quote) => (
                  <tr key={quote._id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800">
                        {quote.customerName}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {quote.email}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {quote.phone}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-700">
                        {quote.productName || 'General enquiry'}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {quote.categoryName || 'No category'}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(quote.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={quote.status} />
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openQuote(quote)}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#a37547] hover:bg-[#f5eee5]"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <FileText size={38} className="mx-auto text-gray-300" />
                    <p className="mt-3 text-sm text-gray-500">
                      No quote requests found.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-400">
          Showing {filteredQuotes.length} of {quotes.length} requests
        </div>
      </div>

      {selectedQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#471d2c]">
                  Quote Request Details
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Submitted {formatDate(selectedQuote.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedQuote(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem
                  icon={User}
                  label="Customer"
                  value={selectedQuote.customerName}
                />
                <DetailItem
                  icon={Mail}
                  label="Email"
                  value={selectedQuote.email}
                />
                <DetailItem
                  icon={Phone}
                  label="Phone"
                  value={selectedQuote.phone}
                />
                <DetailItem
                  icon={Package}
                  label="Product"
                  value={selectedQuote.productName || 'General enquiry'}
                />
              </div>

              <div className="mt-5 rounded-xl bg-[#faf8f5] p-5">
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a37547]">
                  <MessageSquare size={15} />
                  Customer Message
                </p>

                <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                  {selectedQuote.message || 'No additional message provided.'}
                </p>
              </div>

              <form onSubmit={handleUpdate} className="mt-7 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Request Status
                  </label>

                  <select
                    value={editData.status}
                    onChange={(event) =>
                      setEditData((current) => ({
                        ...current,
                        status: event.target.value,
                      }))
                    }
                    className="form-input"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replace('-', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Internal Admin Notes
                  </label>

                  <textarea
                    value={editData.adminNotes}
                    onChange={(event) =>
                      setEditData((current) => ({
                        ...current,
                        adminNotes: event.target.value,
                      }))
                    }
                    rows={4}
                    placeholder="Add private notes about this request..."
                    className="form-input resize-y"
                  />
                </div>

                <div className="flex justify-end border-t border-gray-100 pt-5">
                  <button
                    type="submit"
                    disabled={updating}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#471d2c] px-6 py-3 text-sm font-semibold text-white hover:bg-[#60283c] disabled:opacity-60"
                  >
                    <Save size={17} />
                    {updating ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ label, value }) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-[#471d2c]">{value}</p>
  </div>
);

const StatusBadge = ({ status = 'new' }) => {
  const styles = {
    new: 'bg-blue-50 text-blue-700',
    contacted: 'bg-amber-50 text-amber-700',
    'in-progress': 'bg-purple-50 text-purple-700',
    completed: 'bg-green-50 text-green-700',
    cancelled: 'bg-red-50 text-red-700',
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
        styles[status] || styles.new
      }`}
    >
      {status.replace('-', ' ')}
    </span>
  );
};

const DetailItem = ({ icon: Icon, label, value }) => (
  <div className="rounded-xl border border-gray-100 p-4">
    <div className="flex items-center gap-2 text-xs text-gray-400">
      <Icon size={15} />
      {label}
    </div>
    <p className="mt-2 break-words text-sm font-semibold text-gray-700">
      {value || 'Not provided'}
    </p>
  </div>
);

export default QuotesPage;
