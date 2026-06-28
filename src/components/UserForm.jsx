import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';

const DEPARTMENTS = [
  'Engineering',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Design'
];

export default function UserForm({
  user, // If editing, this contains the user object; otherwise null/empty
  isOpen,
  onClose,
  onSubmit,
}) {
  const isEditMode = !!user;

  // Form Fields
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    customDepartment: '',
  });

  // Validation Errors state
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load user data into form on Edit
  useEffect(() => {
    if (isOpen) {
      if (user) {
        const isPredefinedDept = DEPARTMENTS.includes(user.department);
        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          department: isPredefinedDept ? user.department : (user.department ? 'Other' : ''),
          customDepartment: isPredefinedDept ? '' : (user.department || ''),
        });
      } else {
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          department: '',
          customDepartment: '',
        });
      }
      setErrors({});
      setIsSubmitted(false);
      setIsSubmitting(false);
    }
  }, [user, isOpen]);

  // Run validations
  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'firstName':
        if (!value.trim()) {
          error = 'First name is required';
        } else if (value.trim().length < 2) {
          error = 'First name must be at least 2 characters';
        }
        break;
      case 'lastName':
        if (!value.trim()) {
          error = 'Last name is required';
        }
        break;
      case 'email':
        if (!value.trim()) {
          error = 'Email is required';
        } else {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value.trim())) {
            error = 'Please enter a valid email address';
          }
        }
        break;
      case 'department':
        if (!value) {
          error = 'Please select a department';
        }
        break;
      case 'customDepartment':
        if (formData.department === 'Other' && !value.trim()) {
          error = 'Please enter your custom department';
        }
        break;
      default:
        break;
    }
    
    return error;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      
      // Real-time validation after user starts typing
      if (isSubmitted || errors[name]) {
        const fieldError = validateField(name, value);
        setErrors((prevErrors) => ({ ...prevErrors, [name]: fieldError }));
      }
      
      // If department changed, re-validate custom department
      if (name === 'department') {
        const customErr = value === 'Other' ? 'Please enter your custom department' : '';
        setErrors((prevErrors) => ({ 
          ...prevErrors, 
          department: validateField('department', value),
          customDepartment: customErr 
        }));
      }

      return updated;
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitted(true);

    // Validate all fields
    const formErrors = {};
    Object.keys(formData).forEach((key) => {
      // Don't validate customDepartment unless department is 'Other'
      if (key === 'customDepartment' && formData.department !== 'Other') return;
      const error = validateField(key, formData[key]);
      if (error) {
        formErrors[key] = error;
      }
    });

    setErrors(formErrors);

    // Check if form is valid
    const isValid = Object.values(formErrors).every((x) => !x);
    if (!isValid) return;

    setIsSubmitting(true);
    
    // Resolve final department
    const finalDepartment = formData.department === 'Other' 
      ? formData.customDepartment.trim() 
      : formData.department;

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      department: finalDepartment,
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      // Error handling is managed by main page, but we stop loading here
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content glass-panel" 
        onClick={(e) => e.stopPropagation()} // Prevent click through to backdrop
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-header">
          <h3 id="modal-title">{isEditMode ? 'Edit User Details' : 'Add New User'}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleFormSubmit} noValidate>
          <div className="modal-body">
            
            {/* First Name Field */}
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                className={`form-control ${errors.firstName ? 'error-border' : ''}`}
                placeholder="e.g. Jane"
                value={formData.firstName}
                onChange={handleInputChange}
                required
              />
              {errors.firstName && (
                <span className="validation-error">
                  <AlertCircle size={14} /> {errors.firstName}
                </span>
              )}
            </div>

            {/* Last Name Field */}
            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                className={`form-control ${errors.lastName ? 'error-border' : ''}`}
                placeholder="e.g. Doe"
                value={formData.lastName}
                onChange={handleInputChange}
                required
              />
              {errors.lastName && (
                <span className="validation-error">
                  <AlertCircle size={14} /> {errors.lastName}
                </span>
              )}
            </div>

            {/* Email Field */}
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                className={`form-control ${errors.email ? 'error-border' : ''}`}
                placeholder="e.g. jane.doe@company.com"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
              {errors.email && (
                <span className="validation-error">
                  <AlertCircle size={14} /> {errors.email}
                </span>
              )}
            </div>

            {/* Department Dropdown */}
            <div className="form-group">
              <label htmlFor="department">Department</label>
              <select
                id="department"
                name="department"
                className={`form-control ${errors.department ? 'error-border' : ''}`}
                value={formData.department}
                onChange={handleInputChange}
                required
              >
                <option value="" disabled>Select Department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
                <option value="Other">Other / Custom...</option>
              </select>
              {errors.department && (
                <span className="validation-error">
                  <AlertCircle size={14} /> {errors.department}
                </span>
              )}
            </div>

            {/* Custom Department Text Input (Conditional) */}
            {formData.department === 'Other' && (
              <div className="form-group" style={{ marginTop: '-0.5rem', paddingLeft: '0.5rem', borderLeft: '2px solid var(--secondary)' }}>
                <label htmlFor="customDepartment">Specify Department</label>
                <input
                  id="customDepartment"
                  name="customDepartment"
                  type="text"
                  className={`form-control ${errors.customDepartment ? 'error-border' : ''}`}
                  placeholder="e.g. Customer Support"
                  value={formData.customDepartment}
                  onChange={handleInputChange}
                  required
                />
                {errors.customDepartment && (
                  <span className="validation-error">
                    <AlertCircle size={14} /> {errors.customDepartment}
                  </span>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : (isEditMode ? 'Update User' : 'Add User')}
              </button>
            </div>
            
          </div>
        </form>
      </div>
    </div>
  );
}
