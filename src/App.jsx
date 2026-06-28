import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  TrendingUp, 
  Briefcase, 
  Mail, 
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Trash2
} from 'lucide-react';
import * as api from './api';
import UserTable from './components/UserTable';
import UserForm from './components/UserForm';
import FilterPopup from './components/FilterPopup';
import Pagination from './components/Pagination';
import NotificationToast from './components/NotificationToast';

export default function App() {
  // --- State Variables ---
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Sorting
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(5);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null); // Used for delete confirmation modal

  // Toast Notifications
  const [notifications, setNotifications] = useState([]);

  // --- Helper: Department Mapper ---
  const mapCompanyToDepartment = (companyName) => {
    if (!companyName) return 'Engineering';
    const depts = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Design'];
    let hash = 0;
    for (let i = 0; i < companyName.length; i++) {
      hash = companyName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return depts[Math.abs(hash) % depts.length];
  };

  // --- Helper: Show Notification ---
  const triggerToast = (type, title, message) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    setNotifications((prev) => [...prev, { id, type, title, message }]);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((toast) => toast.id !== id));
  };

  // --- API Actions ---
  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getUsers();
      // Format incoming data to split firstName/lastName and assign department
      const formattedUsers = data.map((u) => {
        const nameParts = u.name ? u.name.split(' ') : ['User', ''];
        const firstName = nameParts[0] || 'User';
        const lastName = nameParts.slice(1).join(' ') || '';
        const department = u.company ? mapCompanyToDepartment(u.company.name) : 'Engineering';
        
        return {
          id: u.id,
          firstName,
          lastName,
          email: u.email || '',
          department,
        };
      });
      setUsers(formattedUsers);
      triggerToast('success', 'Data Loaded', 'Successfully synchronized data with server.');
    } catch (err) {
      setError(err.message || 'Failed to fetch users. Please check your connection.');
      triggerToast('error', 'Sync Failed', 'Could not load users from JSONPlaceholder API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Submit Handler for Add & Edit
  const handleFormSubmit = async (payload) => {
    try {
      if (editingUser) {
        // Edit User
        const updated = await api.updateUser(editingUser.id, payload);
        setUsers((prev) =>
          prev.map((u) => (u.id === editingUser.id ? { ...u, ...updated } : u))
        );
        triggerToast(
          'success',
          'User Updated',
          `${payload.firstName} ${payload.lastName}'s details were updated.`
        );
      } else {
        // Add User
        const created = await api.createUser(payload);
        
        // JSONPlaceholder always returns id: 11. To prevent client key collisions,
        // we assign the next available sequential ID.
        const nextId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
        const newUser = {
          ...payload,
          id: nextId,
        };
        
        setUsers((prev) => [newUser, ...prev]);
        triggerToast(
          'success',
          'User Added',
          `${payload.firstName} ${payload.lastName} was created successfully.`
        );
      }
      setIsFormOpen(false);
      setEditingUser(null);
    } catch (err) {
      triggerToast(
        'error',
        'Operation Failed',
        err.message || 'An error occurred while saving the user details.'
      );
      throw err; // Propagate to let form spinner stop
    }
  };

  // Delete Action
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await api.deleteUser(userToDelete.id);
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      triggerToast(
        'success',
        'User Deleted',
        `${userToDelete.firstName} ${userToDelete.lastName} was removed.`
      );
    } catch (err) {
      triggerToast(
        'error',
        'Delete Failed',
        `Could not delete ${userToDelete.firstName}: ${err.message}`
      );
    } finally {
      setUserToDelete(null);
    }
  };

  // --- Filtering & Sorting & Searching Logic ---

  // Unique departments currently present in database
  const availableDepartments = useMemo(() => {
    const depts = users.map((u) => u.department).filter(Boolean);
    return Array.from(new Set(depts)).sort();
  }, [users]);

  // Handle individual header click sorting
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Apply search query, filters, and sorting
  const processedUsers = useMemo(() => {
    let result = [...users];

    // 1. Global Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (u) =>
          u.firstName.toLowerCase().includes(q) ||
          u.lastName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q)
      );
    }

    // 2. Advanced Column Filters
    if (filters.firstName.trim()) {
      const q = filters.firstName.toLowerCase().trim();
      result = result.filter((u) => u.firstName.toLowerCase().includes(q));
    }
    if (filters.lastName.trim()) {
      const q = filters.lastName.toLowerCase().trim();
      result = result.filter((u) => u.lastName.toLowerCase().includes(q));
    }
    if (filters.email.trim()) {
      const q = filters.email.toLowerCase().trim();
      result = result.filter((u) => u.email.toLowerCase().includes(q));
    }
    if (filters.department) {
      const q = filters.department.toLowerCase();
      result = result.filter((u) => u.department.toLowerCase() === q);
    }

    // 3. Sort Configuration
    if (sortConfig.key) {
      result.sort((a, b) => {
        let valA = a[sortConfig.key];
        let valB = b[sortConfig.key];

        // Format to string if it's string type for safe comparison
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [users, searchQuery, filters, sortConfig]);

  // Adjust pagination if page exceeds bounds (e.g. filtering results down)
  const totalItems = processedUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Get current page records
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * limit;
    return processedUsers.slice(startIndex, startIndex + limit);
  }, [processedUsers, currentPage, limit]);

  // Check how many column filters are active
  const activeFiltersCount = useMemo(() => {
    return Object.values(filters).filter((val) => val !== '').length;
  }, [filters]);

  const handleClearFilters = () => {
    setFilters({
      firstName: '',
      lastName: '',
      email: '',
      department: '',
    });
    triggerToast('info', 'Filters Cleared', 'All column filters have been reset.');
  };

  // --- Statistics calculations ---
  const stats = useMemo(() => {
    const total = users.length;
    const departmentsCount = availableDepartments.length;
    const domainCount = new Set(
      users.map((u) => u.email.split('@')[1]).filter(Boolean)
    ).size;

    return { total, departmentsCount, domainCount };
  }, [users, availableDepartments]);

  // --- Edit modal click handler ---
  const handleEditClick = (user) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  // --- Add modal click handler ---
  const handleAddClick = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  return (
    <div className="app-container">
      {/* BRAND & HEADER SECTION */}
      <header className="app-header">
        <div className="brand-section">
          <h1>
            <Users size={32} style={{ color: 'var(--primary)' }} />
            UserCore Portal
          </h1>
          <p>Mock Management Dashboard powered by JSONPlaceholder REST API</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            className="btn btn-secondary" 
            onClick={loadUsers} 
            disabled={loading}
            title="Re-sync data with the server"
            style={{ padding: '0.75rem' }}
          >
            <RefreshCw size={18} className={loading ? 'spin-animation' : ''} />
          </button>
          <button className="btn btn-primary" onClick={handleAddClick}>
            <UserPlus size={18} /> Add User
          </button>
        </div>
      </header>

      {/* STATISTICS CARDS */}
      <div className="stats-row">
        <div className="stat-card glass-panel">
          <div className="stat-icon">
            <Users size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-val">{stats.total}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon blue">
            <Briefcase size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-val">{stats.departmentsCount}</div>
            <div className="stat-label">Departments</div>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon green">
            <Mail size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-val">{stats.domainCount}</div>
            <div className="stat-label">Email Domains</div>
          </div>
        </div>
      </div>

      {/* ERROR MESSAGE PANEL */}
      {error && (
        <div className="glass-panel error-panel">
          <AlertCircle className="error-panel-icon" />
          <h2>Synchronization Error</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={loadUsers}>
            Retry Sync
          </button>
        </div>
      )}

      {/* MAIN DATA SECTION */}
      {!error && (
        <>
          {/* SEARCH & FILTERS BAR */}
          <div className="toolbar-card glass-panel">
            <div className="search-filter-group">
              <div className="search-wrapper">
                <Search className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Quick search by name, email, department..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // Reset to page 1 on new search
                  }}
                />
              </div>
              
              <div className="filter-btn-wrapper">
                <button
                  className={`btn ${activeFiltersCount > 0 ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Filter size={18} />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="filter-badge">{activeFiltersCount}</span>
                  )}
                </button>
                
                <FilterPopup
                  filters={filters}
                  onFilterChange={(newFilters) => {
                    setFilters(newFilters);
                    setCurrentPage(1); // Reset to page 1 on filter
                  }}
                  onClear={handleClearFilters}
                  isOpen={isFilterOpen}
                  onClose={() => setIsFilterOpen(false)}
                  departments={availableDepartments}
                  matchCount={processedUsers.length}
                  totalCount={users.length}
                />
              </div>
            </div>
            
            {activeFiltersCount > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={handleClearFilters}>
                Clear All Filters
              </button>
            )}
          </div>

          {/* MAIN DATATABLE PANEL */}
          <div className="content-card glass-panel">
            {loading ? (
              <div className="empty-state" style={{ padding: '6rem 2rem' }}>
                <RefreshCw className="empty-state-icon spin-animation" />
                <h3>Loading User Directory</h3>
                <p>Establishing mock connection and fetching resources from JSONPlaceholder...</p>
              </div>
            ) : (
              <>
                <UserTable
                  users={paginatedUsers}
                  sortConfig={sortConfig}
                  onSort={handleSort}
                  onEdit={handleEditClick}
                  onDeleteInitiate={setUserToDelete}
                />
                
                <Pagination
                  currentPage={currentPage}
                  totalItems={totalItems}
                  limit={limit}
                  onPageChange={setCurrentPage}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setCurrentPage(1); // Reset to page 1 on limit change
                  }}
                />
              </>
            )}
          </div>
        </>
      )}

      {/* USER FORM MODAL (ADD / EDIT) */}
      <UserForm
        user={editingUser}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* DELETE CONFIRMATION MODAL */}
      {userToDelete && (
        <div className="modal-overlay" onClick={() => setUserToDelete(null)}>
          <div 
            className="modal-content modal-delete-confirm glass-panel" 
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="delete-icon-wrapper">
              <Trash2 size={28} />
            </div>
            <div className="modal-body" style={{ padding: '0 1.5rem 1.5rem' }}>
              <h3 className="delete-title">Confirm Deletion</h3>
              <p className="delete-msg">
                Are you sure you want to permanently delete this user? This action will simulate a server request and remove them from your view.
              </p>
              <div className="delete-user-details">
                {userToDelete.firstName} {userToDelete.lastName}
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400, marginTop: '0.25rem' }}>
                  {userToDelete.email}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setUserToDelete(null)}>
                  No, Cancel
                </button>
                <button className="btn btn-primary" style={{ backgroundColor: 'var(--danger)', boxShadow: '0 4px 12px var(--danger-glow)' }} onClick={handleConfirmDelete}>
                  Yes, Delete User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOASTER */}
      <NotificationToast 
        notifications={notifications} 
        removeNotification={removeNotification} 
      />

      {/* CSS Utility Spinner class injection */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
