import React from 'react';
import { Edit2, Trash2, ArrowUpDown, ArrowUp, ArrowDown, UserX } from 'lucide-react';

export default function UserTable({
  users,
  sortConfig,
  onSort,
  onEdit,
  onDeleteInitiate,
}) {
  // Generate initials for avatar
  const getInitials = (firstName = '', lastName = '') => {
    return `${firstName.charAt(0) || ''}${lastName.charAt(0) || ''}`.toUpperCase() || '?';
  };

  // Deterministic avatar color based on user name
  const getAvatarBg = (firstName = '', lastName = '') => {
    const combined = firstName + lastName;
    let hash = 0;
    for (let i = 0; i < combined.length; i++) {
      hash = combined.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      '#4f46e5', // indigo
      '#06b6d4', // cyan
      '#0d9488', // teal
      '#10b981', // emerald
      '#d97706', // amber
      '#db2777', // pink
      '#7c3aed', // violet
      '#2563eb', // blue
    ];
    return colors[Math.abs(hash) % colors.length];
  };

  // Get department class for badges
  const getDeptClass = (dept = '') => {
    const cleanDept = dept.toLowerCase().trim();
    if (cleanDept.includes('engineering') || cleanDept.includes('tech') || cleanDept.includes('dev')) {
      return 'dept-engineering';
    } else if (cleanDept.includes('marketing') || cleanDept.includes('pr') || cleanDept.includes('brand')) {
      return 'dept-marketing';
    } else if (cleanDept.includes('sales') || cleanDept.includes('business') || cleanDept.includes('market')) {
      return 'dept-sales';
    } else if (cleanDept.includes('hr') || cleanDept.includes('recruiting') || cleanDept.includes('people') || cleanDept.includes('human')) {
      return 'dept-hr';
    } else if (cleanDept.includes('finance') || cleanDept.includes('billing') || cleanDept.includes('accounting')) {
      return 'dept-finance';
    } else if (cleanDept.includes('design') || cleanDept.includes('ux') || cleanDept.includes('ui') || cleanDept.includes('creative')) {
      return 'dept-design';
    }
    return 'dept-default';
  };

  // Render sorting arrows
  const renderSortIndicator = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={14} className="sort-icon" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp size={14} className="sort-icon" style={{ color: 'var(--primary)' }} />
    ) : (
      <ArrowDown size={14} className="sort-icon" style={{ color: 'var(--primary)' }} />
    );
  };

  if (users.length === 0) {
    return (
      <div className="empty-state">
        <UserX className="empty-state-icon" />
        <h3>No Users Found</h3>
        <p>Try refining your search query or reset filters to see results.</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="user-table">
        <thead>
          <tr>
            <th onClick={() => onSort('id')} style={{ width: '80px' }}>
              <div className="th-content">
                ID {renderSortIndicator('id')}
              </div>
            </th>
            <th onClick={() => onSort('firstName')}>
              <div className="th-content">
                First Name {renderSortIndicator('firstName')}
              </div>
            </th>
            <th onClick={() => onSort('lastName')}>
              <div className="th-content">
                Last Name {renderSortIndicator('lastName')}
              </div>
            </th>
            <th onClick={() => onSort('email')}>
              <div className="th-content">
                Email {renderSortIndicator('email')}
              </div>
            </th>
            <th onClick={() => onSort('department')}>
              <div className="th-content">
                Department {renderSortIndicator('department')}
              </div>
            </th>
            <th style={{ width: '120px', cursor: 'default' }}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const initials = getInitials(user.firstName, user.lastName);
            const avatarBg = getAvatarBg(user.firstName, user.lastName);
            const deptClass = getDeptClass(user.department);
            
            return (
              <tr key={user.id}>
                <td data-label="ID" style={{ fontWeight: 600 }}>
                  #{user.id}
                </td>
                <td data-label="First Name">
                  <div className="user-identity">
                    <div 
                      className="avatar" 
                      style={{ backgroundColor: avatarBg }}
                    >
                      {initials}
                    </div>
                    <span className="user-name">{user.firstName}</span>
                  </div>
                </td>
                <td data-label="Last Name">
                  <span className="user-name">{user.lastName || '-'}</span>
                </td>
                <td data-label="Email" style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {user.email}
                </td>
                <td data-label="Department">
                  <span className={`dept-badge ${deptClass}`}>
                    {user.department || 'General'}
                  </span>
                </td>
                <td data-label="Actions">
                  <div className="action-buttons">
                    <button 
                      className="action-btn edit" 
                      onClick={() => onEdit(user)}
                      title={`Edit details of ${user.firstName}`}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      className="action-btn delete" 
                      onClick={() => onDeleteInitiate(user)}
                      title={`Delete ${user.firstName}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
