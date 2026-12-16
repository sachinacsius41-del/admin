
import { useEffect, useState } from 'react';
import {
  Package,
  Tags,
  FileText,
  MessageSquare,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatCard from '../../components/common/StatCard';
import { formatDate } from '../../utils/formatDate';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [recentQuotes, setRecentQuotes] = useState([]);
  const [recentContacts, setRecentContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get(API_ENDPOINTS.DASHBOARD.STATS);

        setStats(response.data.stats || {});
        setRecentQuotes(response.data.recentQuotes || []);
        setRecentContacts(response.data.recentContacts || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || 'Unable to load dashboard.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  const dashboardStats = [
    {
      title: 'Total Products',
      value: stats?.totalProducts ?? 0,
      description: `${stats?.activeProducts ?? 0} active products`,
      icon: Package,
      color: 'gold',
    },
    {
      title: 'Categories',
      value: stats?.totalCategories ?? 0,
      description: 'Available categories',
      icon: Tags,
      color: 'burgundy',
    },
    {
      title: 'Quote Requests',
      value: stats?.totalQuotes ?? 0,
      description: `${stats?.newQuotes ?? 0} new requests`,
      icon: FileText,
      color: 'blue',
    },
    {
      title: 'Contact Messages',
      value: stats?.totalContacts ?? 0,
      description: `${stats?.newContacts ?? 0} new messages`,
      icon: MessageSquare,
      color: 'green',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome to your JerMar Monuments administration workspace."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      <div className="mt-9 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent quote requests */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#471d2c]">
                Recent Quote Requests
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Latest customer enquiries
              </p>
            </div>

            <Link
              to="/quotes"
              className="flex items-center gap-1 text-sm font-semibold text-[#a37547] hover:text-[#471d2c]"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {recentQuotes.length > 0 ? (
              recentQuotes.map((quote) => (
                <div
                  key={quote._id}
                  className="flex items-center justify-between gap-4 px-6 py-5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {quote.customerName}
                    </p>
                    <p className="mt-1 truncate text-xs text-gray-400">
                      {quote.productName || quote.categoryName || 'General enquiry'}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={12} />
                      {formatDate(quote.createdAt)}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium capitalize text-amber-700">
                    {quote.status || 'new'}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState message="No quote requests yet." />
            )}
          </div>
        </section>

        {/* Recent contact messages */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#471d2c]">
                Recent Messages
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Latest contact form submissions
              </p>
            </div>

            <Link
              to="/contacts"
              className="flex items-center gap-1 text-sm font-semibold text-[#a37547] hover:text-[#471d2c]"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {recentContacts.length > 0 ? (
              recentContacts.map((contact) => (
                <div
                  key={contact._id}
                  className="flex items-center justify-between gap-4 px-6 py-5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {contact.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-gray-400">
                      {contact.subject || contact.email}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={12} />
                      {formatDate(contact.createdAt)}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium capitalize text-blue-700">
                    {contact.status || 'new'}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState message="No contact messages yet." />
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

const EmptyState = ({ message }) => (
  <div className="px-6 py-12 text-center text-sm text-gray-400">
    {message}
  </div>
);

export default DashboardPage;
