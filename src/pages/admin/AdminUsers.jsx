import { useEffect, useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { FiSearch, FiUserCheck, FiUserX, FiShield } from 'react-icons/fi';
import { adminAPI } from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

const ROLE_TABS = [
  { value: '', label: 'All Users' },
  { value: 'customer', label: '👤 Customers' },
  { value: 'owner', label: '🏪 Owners' },
  { value: 'admin', label: '🛡️ Admins' },
];

const ROLE_BADGE = {
  customer: 'badge-blue',
  owner:    'badge-saffron',
  admin:    'bg-purple-100 text-purple-800 badge',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getUsers({ role: role || undefined, page, limit: 20, search: search || undefined });
      setUsers(data.data || []);
      setPagination(data.pagination || {});
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [role, page, search]);

  useEffect(() => { setPage(1); }, [role, search]);
  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await adminAPI.toggleUserStatus(id);
      setUsers(p => p.map(u => u._id === id ? { ...u, isActive: data.isActive } : u));
      toast.success(data.isActive ? 'User activated' : 'User deactivated');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleRoleChange = async (id, newRole) => {
    if (!confirm(`Change this user's role to "${newRole}"?`)) return;
    try {
      await adminAPI.updateUserRole(id, newRole);
      setUsers(p => p.map(u => u._id === id ? { ...u, role: newRole } : u));
      toast.success('Role updated!');
    } catch { toast.error('Failed to update role'); }
  };

  return (
    <>
      <Helmet><title>Manage Users — Admin</title></Helmet>
      <div className="page-container py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-stone-800">👥 Users</h1>
          <p className="text-stone-500 mt-1">Manage accounts, roles and access</p>
        </div>

        {/* Role tabs */}
        <div className="flex gap-2 flex-wrap mb-5">
          {ROLE_TABS.map(t => (
            <button key={t.value} onClick={() => setRole(t.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all
                ${role === t.value ? 'bg-saffron-500 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:border-saffron-300'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-5 max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" className="input pl-9 text-sm" />
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-10 text-center"><div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-stone-400"><p className="text-4xl mb-3">👥</p><p>No users found</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200">
                    {['User', 'Email', 'Role', 'Joined', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-semibold text-stone-600 text-xs uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map(u => (
                    <tr key={u._id} className={`hover:bg-stone-50/50 transition-colors ${!u.isActive ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {u.avatar
                            ? <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                            : <div className="w-8 h-8 rounded-full bg-saffron-100 flex items-center justify-center text-saffron-700 font-bold text-sm">{u.name?.[0]}</div>
                          }
                          <span className="font-medium text-stone-800">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-500">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`${ROLE_BADGE[u.role]} capitalize`}>{u.role}</span>
                      </td>
                      <td className="px-4 py-3 text-stone-400 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleToggleStatus(u._id)}
                            className={`p-1.5 rounded-lg transition-colors ${u.isActive ? 'bg-red-50 hover:bg-red-100 text-red-500' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}
                            title={u.isActive ? 'Deactivate' : 'Activate'}>
                            {u.isActive ? <FiUserX size={13} /> : <FiUserCheck size={13} />}
                          </button>
                          {u.role !== 'admin' && (
                            <select value={u.role}
                              onChange={e => handleRoleChange(u._id, e.target.value)}
                              className="text-xs border border-stone-200 rounded-lg px-2 py-1 bg-white text-stone-600 cursor-pointer hover:border-saffron-300 transition-colors">
                              <option value="customer">Customer</option>
                              <option value="owner">Owner</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                          {u.role === 'admin' && (
                            <span className="flex items-center gap-1 text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-lg">
                              <FiShield size={11} /> Admin
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <Pagination page={page} pages={pagination.pages || 1} onChange={p => { setPage(p); window.scrollTo({ top: 0 }); }} />
      </div>
    </>
  );
}
