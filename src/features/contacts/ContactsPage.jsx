
import { useEffect, useState } from 'react';
import {
  Search,
  MessageSquare,
  Eye,
  Trash2,
  X,
  User,
  Mail,
  Phone,
  Clock,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatDate';

const statuses = ['new', 'read', 'replied', 'closed'];

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedContact, setSelectedContact] = useState(null);
  const [deletingContact, setDeletingContact] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editData, setEditData] = useState({
    status: 'new',
    adminNotes: '',
  });

  const fetchContacts = async () => {
    try {
      setLoading(true);

      const response = await api.get(API_ENDPOINTS.CONTACTS.LIST);
      setContacts(response.data.contacts || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load contact messages.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const filteredContacts = contacts.filter((contact) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      contact.name,
      contact.email,
      contact.phone,
      contact.subject,
      contact.message,
    ].some((value) => value?.toLowerCase().includes(searchText));

    const matchesStatus =
      statusFilter === 'all' || contact.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openContact = (contact) => {
    setSelectedContact(contact);

    setEditData({
      status: contact.status || 'new',
      adminNotes: contact.adminNotes || '',
    });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!selectedContact) return;

    try {
      setUpdating(true);

      const response = await api.patch(
        API_ENDPOINTS.CONTACTS.UPDATE(selectedContact._id),
        editData
      );

      const updatedContact = response.data.contact || {
        ...selectedContact,
        ...editData,
      };

      setContacts((current) =>
        current.map((contact) =>
          contact._id === selectedContact._id
            ? updatedContact
            : contact
        )
      );

      setSelectedContact(updatedContact);

      toast.success('Contact message updated successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to update contact message.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingContact) return;

    try {
      setDeleting(true);

      await api.delete(
        API_ENDPOINTS.CONTACTS.DELETE(deletingContact._id)
      );

      setContacts((current) =>
        current.filter((contact) => contact._id !== deletingContact._id)
      );

      if (selectedContact?._id === deletingContact._id) {
        setSelectedContact(null);
      }

      setDeletingContact(null);
      toast.success('Contact message deleted successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to delete contact message.'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading contact messages..." />;
  }

  return (
    <div>
      <PageHeader
        title="Contact Messages"
        description="Manage messages and enquiries received from customers."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <SummaryCard label="Total Messages" value={contacts.length} />
        <SummaryCard
          label="New"
          value={contacts.filter((item) => item.status === 'new').length}
        />
        <SummaryCard
          label="Replied"
          value={contacts.filter((item) => item.status === 'replied').length}
        />
        <SummaryCard
          label="Closed"
          value={contacts.filter((item) => item.status === 'closed').length}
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
              placeholder="Search messages..."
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
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#faf8f5] text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Subject</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <tr key={contact._id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800">
                        {contact.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {contact.email}
                      </p>
                    </td>

                    <td className="max-w-xs px-6 py-4">
                      <p className="truncate text-sm font-medium text-gray-700">
                        {contact.subject || 'General enquiry'}
                      </p>
                      <p className="mt-1 truncate text-xs text-gray-400">
                        {contact.message}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(contact.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={contact.status} />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openContact(contact)}
                          className="rounded-lg p-2 text-[#a37547] hover:bg-[#f5eee5]"
                          aria-label="View contact message"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingContact(contact)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label="Delete contact message"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <MessageSquare
                      size={38}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      No contact messages found.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-400">
          Showing {filteredContacts.length} of {contacts.length} messages
        </div>
      </div>

      {selectedContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#471d2c]">
                  Contact Message
                </h2>

                <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={12} />
                  {formatDate(selectedContact.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close message"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem
                  icon={User}
                  label="Customer"
                  value={selectedContact.name}
                />

                <DetailItem
                  icon={Mail}
                  label="Email"
                  value={selectedContact.email}
                />

                <DetailItem
                  icon={Phone}
                  label="Phone"
                  value={selectedContact.phone}
                />

                <DetailItem
                  icon={MessageSquare}
                  label="Subject"
                  value={selectedContact.subject || 'General enquiry'}
                />
              </div>

              <div className="mt-5 rounded-xl bg-[#faf8f5] p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#a37547]">
                  Customer Message
                </p>

                <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                  {selectedContact.message}
                </p>
              </div>

              <form onSubmit={handleUpdate} className="mt-7 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Message Status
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
                        {status}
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
                    placeholder="Add private notes about this message..."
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

      <ConfirmDialog
        open={Boolean(deletingContact)}
        title="Delete contact message?"
        message={`Are you sure you want to delete the message from "${deletingContact?.name || ''}"? This action cannot be undone.`}
        confirmText="Delete Message"
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeletingContact(null)}
        isLoading={deleting}
      />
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
    read: 'bg-amber-50 text-amber-700',
    replied: 'bg-green-50 text-green-700',
    closed: 'bg-gray-100 text-gray-600',
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
        styles[status] || styles.new
      }`}
    >
      {status}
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

export default ContactsPage;
