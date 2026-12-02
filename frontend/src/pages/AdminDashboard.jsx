import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  UsersIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowRightOnRectangleIcon,
  UserGroupIcon,
  TrashIcon,
  PencilIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  Cog6ToothIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ChevronUpIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';

const API_BASE = 'http://127.0.0.1:8000/api';
const ITEMS_PER_PAGE = 10;

const AdminDashboard = () => {
  // ===== DATA =====
  const [stats, setStats] = useState({ total_users: 0, total_predictions: 0, total_admins: 0 });
  const [users, setUsers] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  // ===== EDIT =====
  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // ===== DELETE =====
  const [userToDelete, setUserToDelete] = useState(null);

  // ===== SEARCH / SORT / PAGINATION =====
  const [searchTerm, setSearchTerm] = useState('');
  const [userSort, setUserSort] = useState({ key: 'created_at', dir: 'desc' });
  const [predSort, setPredSort] = useState({ key: 'created_at', dir: 'desc' });
  const [userPage, setUserPage] = useState(0);
  const [predPage, setPredPage] = useState(0);

  // ===== SELECTION =====
  const [selectedUsers, setSelectedUsers] = useState(new Set());

  // ===== UI =====
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const navigate = useNavigate();
  const location = useLocation();

  // ===== EFFECTS =====

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchDashboardData();
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // ===== HELPERS =====

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
  });

  // ===== API =====

  const fetchDashboardData = async () => {
  try {
    const res = await fetch(`${API_BASE}/admin/stats`, { headers: getAuthHeaders() });
    if (!res.ok) {
      navigate('/admin/login');
      return;
    }
    const data = await res.json();
    setStats({
      total_users: data.total_users || 0,
      total_predictions: data.total_predictions || 0,
      total_admins: data.total_admins || 0,
    });

    // Fetch the FULL user list
    try {
      const usersRes = await fetch(`${API_BASE}/admin/users`, { headers: getAuthHeaders() });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData || []);
      }
    } catch (e) {
      console.error('Failed to load users:', e);
    }

    // Fetch the FULL predictions list 
    try {
      const predsRes = await fetch(`${API_BASE}/admin/predictions`, { headers: getAuthHeaders() });
      if (predsRes.ok) {
        const predsData = await predsRes.json();
        setPredictions(predsData || []);
      }
    } catch (e) {
      console.error('Failed to load predictions:', e);
    }
  } catch (error) {
    console.error('Error fetching data:', error);
    showToast('Failed to load dashboard data', 'error');
  } finally {
    setLoading(false);
  }
};

  const handleDeleteUser = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setStats((s) => ({ ...s, total_users: s.total_users - 1 }));
        setUserToDelete(null);
        setSelectedUsers((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
        showToast('User deleted successfully');
      } else {
        showToast('Failed to delete user', 'error');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showToast('Failed to delete user', 'error');
    }
  };

  const handleUpdateUser = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ name: editName, email: editEmail }),
      });
      if (res.ok) {
        setEditingUser(null);
        showToast('User updated successfully');
        fetchDashboardData();
      } else {
        showToast('Failed to update user', 'error');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      showToast('Failed to update user', 'error');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedUsers.size === 0) return;
    if (!window.confirm(`Delete ${selectedUsers.size} user(s)? This cannot be undone.`)) return;
    try {
      await Promise.all(
        Array.from(selectedUsers).map((id) =>
          fetch(`${API_BASE}/admin/users/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
          })
        )
      );
      const count = selectedUsers.size;
      setUsers((prev) => prev.filter((u) => !selectedUsers.has(u.id)));
      setStats((s) => ({ ...s, total_users: s.total_users - count }));
      setSelectedUsers(new Set());
      showToast(`${count} user(s) deleted`);
    } catch (error) {
      console.error('Error bulk deleting users:', error);
      showToast('Failed to delete some users', 'error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  // ===== DERIVED DATA =====

  const filteredUsers = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
    );
  }, [users, searchTerm]);

  const sortedUsers = useMemo(() => {
    const arr = [...filteredUsers];
    if (!userSort.key) return arr;
    arr.sort((a, b) => {
      const av = a[userSort.key];
      const bv = b[userSort.key];
      if (av == null) return 1;
      if (bv == null) return -1;
      if (av < bv) return userSort.dir === 'asc' ? -1 : 1;
      if (av > bv) return userSort.dir === 'asc' ? 1 : -1;
      return 0;
    });
    return arr;
  }, [filteredUsers, userSort]);

  const paginatedUsers = useMemo(() => {
    const start = userPage * ITEMS_PER_PAGE;
    return sortedUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedUsers, userPage]);

  const totalUserPages = Math.max(1, Math.ceil(sortedUsers.length / ITEMS_PER_PAGE));

  const sortedPredictions = useMemo(() => {
    const arr = [...predictions];
    if (!predSort.key) return arr;
    arr.sort((a, b) => {
      const av = a[predSort.key];
      const bv = b[predSort.key];
      if (av == null) return 1;
      if (bv == null) return -1;
      if (av < bv) return predSort.dir === 'asc' ? -1 : 1;
      if (av > bv) return predSort.dir === 'asc' ? 1 : -1;
      return 0;
    });
    return arr;
  }, [predictions, predSort]);

  const paginatedPredictions = useMemo(() => {
    const start = predPage * ITEMS_PER_PAGE;
    return sortedPredictions.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedPredictions, predPage]);

  const totalPredPages = Math.max(1, Math.ceil(sortedPredictions.length / ITEMS_PER_PAGE));

  // ===== SORT HANDLERS =====

  const makeSortHandler = (setter) => (key) => {
    setter((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
  };
  const handleUserSort = makeSortHandler(setUserSort);
  const handlePredSort = makeSortHandler(setPredSort);

  // ===== SELECTION =====

  const toggleUserSelection = (id) => {
    setSelectedUsers((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllOnPage = () => {
    const allSelected =
      paginatedUsers.length > 0 && paginatedUsers.every((u) => selectedUsers.has(u.id));
    setSelectedUsers((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        paginatedUsers.forEach((u) => next.delete(u.id));
      } else {
        paginatedUsers.forEach((u) => next.add(u.id));
      }
      return next;
    });
  };

  // ===== NAV =====

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: HomeIcon },
    { to: '/admin/users', label: 'Users', icon: UsersIcon },
    
  ];
  const isActive = (path) => location.pathname === path;

  // ===== LOADING =====

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ===== TOP BAR ===== */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 h-16">
        <div className="h-full px-4 md:px-6 flex items-center justify-between gap-4">

          {/* Left: hamburger + logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900 -ml-2"
              aria-label="Open menu"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>

            <Link
              to="/admin/dashboard"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="text-xl font-extrabold text-primary-600 hidden sm:inline">
                TextMind
              </span>
              <span className="text-xs bg-primary-100 text-primary-700 px-3 py-1 rounded-full font-medium hidden sm:inline">
                Admin
              </span>
            </Link>
          </div>

          {/* Right: back + logout */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden md:flex items-center gap-1 text-gray-500 hover:text-primary-600 transition-colors text-sm"
            >
              <span>←</span> Back to Site
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 md:px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-all text-sm"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ===== BODY ===== */}
      <div className="flex">

        {/* Mobile overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* ===== SIDEBAR ===== */}
        <aside
          className={`
            w-64 shrink-0 bg-white border-r border-gray-200 flex-col
            fixed top-16 bottom-0 z-50
            transition-transform duration-300
            ${mobileMenuOpen ? 'flex translate-x-0' : 'hidden lg:flex'}
            lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0
          `}
        >
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-6 lg:hidden">
              <span className="text-lg font-bold text-primary-600">Menu</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-gray-500 hover:text-gray-700"
                aria-label="Close menu"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1 flex-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-sm ${
                      isActive(item.to)
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* ===== MAIN ===== */}
        <main className="flex-1 p-4 md:p-6 min-w-0">

          {/* Page header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Overview of users and predictions across TextMind.
            </p>
          </div>

          {/* ===== STATS CARDS ===== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <StatCard
              icon={UsersIcon}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
              label="Total Users"
              value={stats.total_users}
              footer="Active users"
              dotColor="bg-green-500"
            />
            <StatCard
              icon={DocumentTextIcon}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
              label="Total Predictions"
              value={stats.total_predictions}
              footer="Analyzed texts"
              dotColor="bg-blue-500"
            />
            <StatCard
              icon={UserGroupIcon}
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
              label="Total Admins"
              value={stats.total_admins}
              footer="Administrators"
              dotColor="bg-purple-500"
            />
          </div>

          {/* ===== SEARCH BAR ===== */}
          <div className="bg-white rounded-xl border border-gray-200 p-3 mb-4 flex items-center gap-3">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setUserPage(0);
              }}
              className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
            />
            <span className="text-xs text-gray-400 whitespace-nowrap">
              {filteredUsers.length} found
            </span>
          </div>

          {/* ===== BULK ACTIONS ===== */}
          {selectedUsers.size > 0 && (
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-3 mb-4 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-sm font-medium text-primary-700">
                {selectedUsers.size} user{selectedUsers.size > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedUsers(new Set())}
                  className="text-sm px-3 py-1.5 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-white/60 transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="text-sm px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <TrashIcon className="w-4 h-4" />
                  Delete Selected
                </button>
              </div>
            </div>
          )}

          {/* ===== USERS TABLE ===== */}
          <div className="bg-white rounded-xl border border-gray-200 mb-6 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <UsersIcon className="w-5 h-5 text-primary-600" />
                Users
              </h2>
              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                {filteredUsers.length} total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="w-10 py-3 px-4">
                      <input
                        type="checkbox"
                        checked={
                          paginatedUsers.length > 0 &&
                          paginatedUsers.every((u) => selectedUsers.has(u.id))
                        }
                        onChange={toggleAllOnPage}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                    </th>
                    <SortHeader label="User" sortKey="name" current={userSort} onSort={handleUserSort} />
                    <SortHeader label="Email" sortKey="email" current={userSort} onSort={handleUserSort} />
                    <SortHeader label="Joined" sortKey="created_at" current={userSort} onSort={handleUserSort} />
                    <SortHeader label="Predictions" sortKey="prediction_count" current={userSort} onSort={handleUserSort} />
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-gray-400">
                        <UsersIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                        <p className="font-medium">No users found</p>
                        <p className="text-sm">
                          {searchTerm ? 'Try a different search term' : 'Users will appear here after they sign up'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedUsers.has(user.id)}
                            onChange={() => toggleUserSelection(user.id)}
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {user.name?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <span className="font-medium text-gray-900">{user.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-500">{user.email}</td>
                        <td className="py-3 px-4 text-gray-500">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-block bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full text-xs font-medium">
                            {user.prediction_count || 0}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingUser(user);
                                setEditName(user.name);
                                setEditEmail(user.email);
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit user"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setUserToDelete(user)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete user"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {sortedUsers.length > 0 && (
              <Pagination
                page={userPage}
                totalPages={totalUserPages}
                totalItems={sortedUsers.length}
                onPrev={() => setUserPage((p) => Math.max(0, p - 1))}
                onNext={() => setUserPage((p) => Math.min(totalUserPages - 1, p + 1))}
                onPage={(p) => setUserPage(p)}
              />
            )}
          </div>

          {/* ===== PREDICTIONS TABLE ===== */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5 text-primary-600" />
                Predictions
              </h2>
              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                {predictions.length} total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <SortHeader label="User" sortKey="user_name" current={predSort} onSort={handlePredSort} />
                    <SortHeader label="Module & Label" sortKey="module" current={predSort} onSort={handlePredSort} />
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Text Preview</th>
                    <SortHeader label="Score" sortKey="score" current={predSort} onSort={handlePredSort} />
                    <SortHeader label="Level" sortKey="level" current={predSort} onSort={handlePredSort} />
                    <SortHeader label="Date" sortKey="created_at" current={predSort} onSort={handlePredSort} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedPredictions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-gray-400">
                        <DocumentTextIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                        <p className="font-medium">No predictions yet</p>
                        <p className="text-sm">
                          Predictions will appear here after users run analyses
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedPredictions.map((pred) => (
                      <tr key={pred.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3 px-4 font-medium text-gray-900">{pred.user_name}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className={`capitalize px-2.5 py-1 rounded-full text-xs font-medium ${
                                pred.module === 'emotion'
                                  ? 'bg-red-50 text-red-600'
                                  : pred.module === 'sentiment'
                                  ? 'bg-blue-50 text-blue-600'
                                  : pred.module === 'toxicity'
                                  ? 'bg-purple-50 text-purple-600'
                                  : 'bg-primary-50 text-primary-600'
                              }`}
                            >
                              {pred.module}
                            </span>
                            {pred.label && (
                              <span className="text-xs font-semibold text-gray-600 capitalize">
                                {pred.label.replace(/_/g, ' ')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600 max-w-[200px] truncate" title={pred.text}>
                          {pred.text || "—"}
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{pred.score}%</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              pred.level === 'High'
                                ? 'bg-red-100 text-red-700'
                                : pred.level === 'Moderate'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {pred.level}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-500">
                          {pred.created_at ? new Date(pred.created_at).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {sortedPredictions.length > 0 && (
              <Pagination
                page={predPage}
                totalPages={totalPredPages}
                totalItems={sortedPredictions.length}
                onPrev={() => setPredPage((p) => Math.max(0, p - 1))}
                onNext={() => setPredPage((p) => Math.min(totalPredPages - 1, p + 1))}
                onPage={(p) => setPredPage(p)}
              />
            )}
          </div>

        </main>
      </div>

      {/* ===== EDIT MODAL ===== */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary-100 rounded-lg">
                <PencilIcon className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Edit User</h2>
                <p className="text-sm text-gray-500">Editing {editingUser.name}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                  placeholder="Enter name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                  placeholder="Enter email"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleUpdateUser}
                  className="flex-1 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditingUser(null)}
                  className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== DELETE MODAL ===== */}
      {userToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <TrashIcon className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Delete User</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-gray-900">{userToDelete.name}</span>{' '}
              <span className="text-gray-400">({userToDelete.email})</span>? This action
              cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDeleteUser(userToDelete.id)}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
              >
                Delete User
              </button>
              <button
                onClick={() => setUserToDelete(null)}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== TOASTS ===== */}
      <div className="fixed bottom-4 right-4 z-[100] space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-md text-sm font-medium min-w-[240px] ${
              toast.type === 'error'
                ? 'bg-red-50/95 border-red-200 text-red-700'
                : 'bg-white/95 border-gray-200 text-gray-800'
            }`}
          >
            {toast.type === 'error' ? (
              <ExclamationCircleIcon className="w-5 h-5 text-red-500 flex-shrink-0" />
            ) : (
              <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
};

// ===== SUB-COMPONENTS =====

const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, footer, dotColor }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all">
    <div className="flex items-center gap-4">
      <div className={`p-3 ${iconBg} rounded-xl`}>
        <Icon className={`w-6 h-6 ${iconColor}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 leading-tight">{value}</p>
      </div>
    </div>
    <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
      <span className={`w-2 h-2 ${dotColor} rounded-full`}></span>
      {footer}
    </div>
  </div>
);

const SortHeader = ({ label, sortKey, current, onSort }) => {
  const isActive = current.key === sortKey;
  return (
    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider select-none">
      <button
        onClick={() => onSort(sortKey)}
        className="flex items-center gap-1 hover:text-gray-700 transition-colors"
      >
        {label}
        <span className="flex flex-col -space-y-1">
          <ChevronUpIcon
            className={`w-3 h-3 ${
              isActive && current.dir === 'asc' ? 'text-primary-600' : 'text-gray-300'
            }`}
          />
          <ChevronDownIcon
            className={`w-3 h-3 ${
              isActive && current.dir === 'desc' ? 'text-primary-600' : 'text-gray-300'
            }`}
          />
        </span>
      </button>
    </th>
  );
};

const Pagination = ({ page, totalPages, totalItems, onPrev, onNext, onPage }) => {
  const start = page * ITEMS_PER_PAGE + 1;
  const end = Math.min((page + 1) * ITEMS_PER_PAGE, totalItems);

  const pages = [];
  const maxButtons = 5;
  let startPage = Math.max(0, page - Math.floor(maxButtons / 2));
  const endPage = Math.min(totalPages - 1, startPage + maxButtons - 1);
  if (endPage - startPage < maxButtons - 1) {
    startPage = Math.max(0, endPage - maxButtons + 1);
  }
  for (let i = startPage; i <= endPage; i++) pages.push(i);

  return (
    <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between gap-4 flex-wrap">
      <span className="text-xs text-gray-500">
        Showing <span className="font-medium text-gray-700">{start}–{end}</span> of{' '}
        <span className="font-medium text-gray-700">{totalItems}</span>
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={onPrev}
          disabled={page === 0}
          className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`min-w-[32px] px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              p === page ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {p + 1}
          </button>
        ))}
        <button
          onClick={onNext}
          disabled={page >= totalPages - 1}
          className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;