    import { useState, useEffect, useRef } from 'react';
    import { useLocation, useNavigate } from 'react-router-dom';
    import { supabase } from '../config/supabase';
    import { useAuth } from '../context/AuthContext';
    import {
        FaTruck, FaUser, FaPhone, FaMapMarkerAlt, FaBox,
        FaBuilding, FaCalendar, FaMoneyBillWave, FaCreditCard,
        FaStickyNote, FaPlusCircle, FaCheckCircle, FaTimes,
        FaInfoCircle, FaSave, FaArrowLeft, FaEdit
    } from 'react-icons/fa';
    import './AddEntryPage.css';

    const initialForm = {
        trip_no: '',
        trip_date: new Date().toISOString().split('T')[0],
        vehicle_no: '',
        from_location: '',
        to_location: '',
        freight: '',
        driver_name: '',
        transport_company_name: '',
        bill_no: '',
        payment_advice_number: '',
        payment_received_date: '',
        payment_status: 'Not Paid',
        remarks: '',
        billing_date: '',
    };

    export default function AddEntryPage() {
        const { user } = useAuth();
        const location = useLocation();
        const navigate = useNavigate();
        const [form, setForm] = useState(initialForm);
        const [companies, setCompanies] = useState([]);
        const [showAddCompany, setShowAddCompany] = useState(false);
        const [newCompany, setNewCompany] = useState({ name: '', contact: '' });
        const [submitting, setSubmitting] = useState(false);
        const [success, setSuccess] = useState(false);
        const [error, setError] = useState('');
        const [fieldErrors, setFieldErrors] = useState({});
        const [isEditMode, setIsEditMode] = useState(false);
        const [editId, setEditId] = useState(null);
        const [paymentAdviceVerified, setPaymentAdviceVerified] = useState(false);
        const formRef = useRef(null);

        useEffect(() => {
            fetchCompanies();
            // Scroll to top on mount
            window.scrollTo(0, 0);
            
            // Check for edit mode
            checkEditMode();
            
            // Cleanup function to reset edit mode when component unmounts
            return () => {
                // Only reset if we're not navigating to another edit
                if (!location.state?.editMode) {
                    resetEditMode();
                }
            };
        }, []);

        const resetEditMode = () => {
            setIsEditMode(false);
            setEditId(null);
            setPaymentAdviceVerified(false);
            setForm(initialForm);
            // Reset page title
            const titleElement = document.querySelector('.add-title');
            if (titleElement) {
                titleElement.textContent = 'Create New Entry';
            }
            const subtitleElement = document.querySelector('.add-subtitle');
            if (subtitleElement) {
                subtitleElement.textContent = 'Fill in the details to add a freight entry';
            }
        };

        const checkEditMode = () => {
            // Check navigation state
            const editMode = location.state?.editMode;
            const editEntry = location.state?.editEntry;
            
            // Also check sessionStorage as backup
            const storedEditEntry = sessionStorage.getItem('editEntryData');
            
            if (editMode && editEntry) {
                populateFormForEdit(editEntry);
            } else if (storedEditEntry) {
                const parsedEntry = JSON.parse(storedEditEntry);
                populateFormForEdit(parsedEntry);
                sessionStorage.removeItem('editEntryData');
            } else {
                // Make sure we're in create mode if no edit data
                resetEditMode();
            }
        };

        const populateFormForEdit = (entry) => {
            console.log('Populating form with entry:', entry);
            
            // Get the company name - check all possible field names
            const companyName = entry.company_name || 
                            entry.transport_company_name || 
                            entry.transportCompanyName ||
                            '';
            
            setForm({
                trip_no: entry.trip_no || '',
                trip_date: entry.trip_date || new Date().toISOString().split('T')[0],
                vehicle_no: entry.vehicle_number || entry.vehicle_no || '',
                from_location: entry.from_location || entry.route_from || '',
                to_location: entry.to_location || entry.route_to || '',
                freight: entry.fare_amount || entry.freight || '',
                driver_name: entry.driver_name || '',
                transport_company_name: companyName,
                bill_no: entry.bill_no || '',
                payment_advice_number: entry.payment_advice_number || '',
                payment_received_date: entry.payment_received_date || '',
                payment_status: entry.payment_status || 'Not Paid',
                remarks: entry.remarks || '',
                billing_date: entry.billing_date || '',
            });
            
            if (entry.payment_advice_number) {
                setPaymentAdviceVerified(true);
            }
            
            setEditId(entry.id);
            setIsEditMode(true);
            
            // Update page title
            const titleElement = document.querySelector('.add-title');
            if (titleElement) {
                titleElement.textContent = 'Edit Entry';
            }
            const subtitleElement = document.querySelector('.add-subtitle');
            if (subtitleElement) {
                subtitleElement.textContent = 'Update the freight entry details';
            }
        };

        const fetchCompanies = async () => {
            try {
                const { data, error } = await supabase
                    .from('companies')
                    .select('*')
                    .order('name');
                if (error) throw error;
                const list = data || [];
                setCompanies(list);
            } catch (err) {
                console.error('Error fetching companies:', err);
            }
        };

        const handleCompanySelect = (e) => {
            const value = e.target.value;
            if (value === '__add__') {
                setShowAddCompany(true);
                setForm((prev) => ({ ...prev, transport_company_name: '' }));
            } else {
                setShowAddCompany(false);
                setForm((prev) => ({ ...prev, transport_company_name: value }));
            }
        };

        const handleChange = (e) => {
            const { name, value } = e.target;
            setForm((prev) => ({ ...prev, [name]: value }));
            // Clear field error when user starts typing
            if (fieldErrors[name]) {
                setFieldErrors(prev => ({ ...prev, [name]: '' }));
            }
        };

        const validateForm = () => {
            const errors = {};
            if (!form.trip_no.trim()) errors.trip_no = 'Trip number is required';
            if (!form.vehicle_no.trim()) errors.vehicle_no = 'Vehicle number is required';
            if (!form.driver_name.trim()) errors.driver_name = 'Driver name is required';
            if (!form.transport_company_name) errors.transport_company_name = 'Company is required';

            setFieldErrors(errors);
            return Object.keys(errors).length === 0;
        };

        const handleAddCompany = async () => {
            if (!newCompany.name.trim()) {
                setError('Please enter a company name');
                return;
            }

            try {
                const { data, error } = await supabase
                    .from('companies')
                    .insert([
                        {
                            name: newCompany.name.trim(),
                            contact: newCompany.contact.trim() || null
                        },
                    ])
                    .select();

                if (error) throw error;

                const newCompanies = [...companies, ...(data || [])].sort((a, b) => a.name.localeCompare(b.name));
                setCompanies(newCompanies);
                setForm((prev) => ({ ...prev, transport_company_name: newCompany.name.trim() }));
                setNewCompany({ name: '', contact: '' });
                setShowAddCompany(false);
                setError('');

                // Show success message for company addition
                alert('Company added successfully!');
            } catch (err) {
                setError('Failed to add company: ' + err.message);
            }
        };

        const handleSubmit = async (e) => {
            e.preventDefault();
            setError('');

            if (!validateForm()) {
                // Scroll to first error
                const firstErrorField = Object.keys(fieldErrors)[0];
                const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
                if (errorElement) {
                    errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    errorElement.focus();
                }
                return;
            }

            setSubmitting(true);

            try {
                const freightValue = form.freight ? parseFloat(String(form.freight).replace(/,/g, '')) : null;

                if (isEditMode && editId) {
                    // UPDATE existing record
                    const { error: updateError } = await supabase
                        .from('entries')
                        .update({
                            trip_no: form.trip_no.trim(),
                            trip_date: form.trip_date,
                            vehicle_no: form.vehicle_no.trim(),
                            from_location: form.from_location,
                            to_location: form.to_location,
                            freight: freightValue,
                            driver_name: form.driver_name.trim(),
                            transport_company_name: form.transport_company_name,
                            bill_no: form.bill_no?.trim() || null,
                            payment_advice_number: form.payment_advice_number?.trim() || null,
                            payment_received_date: form.payment_received_date || null,
                            payment_status: form.payment_status,
                            remarks: form.remarks?.trim() || null,
                            billing_date: form.billing_date || null,
                            company_name: form.transport_company_name,
                            vehicle_number: form.vehicle_no,
                            fare_amount: freightValue,
                    
                        })
                        .eq('id', editId);

                    if (updateError) throw updateError;
                    
                    setSuccess(true);
                    // Reset edit mode after successful update
                    setTimeout(() => {
                        setSuccess(false);
                        resetEditMode(); // Reset to create mode
                        // Navigate back to home after showing success message
                        navigate('/dashboard/home');
                    }, 1500);
                } else {
                    // INSERT new record
                    const payload = {
                        trip_no: form.trip_no.trim(),
                        trip_date: form.trip_date,
                        vehicle_no: form.vehicle_no.trim(),
                        from_location: form.from_location,
                        to_location: form.to_location,
                        freight: freightValue,
                        driver_name: form.driver_name.trim(),
                        transport_company_name: form.transport_company_name,
                        bill_no: form.bill_no?.trim() || null,
                        payment_advice_number: form.payment_advice_number?.trim() || null,
                        payment_received_date: form.payment_received_date || null,
                        payment_status: form.payment_status,
                        remarks: form.remarks?.trim() || null,
                        billing_date: form.billing_date || null,
                        company_name: form.transport_company_name,
                        vehicle_number: form.vehicle_no,
                        fare_amount: freightValue,
                        entry_date: form.trip_date,
                    
                    };

                    const { error: insertError } = await supabase.from('entries').insert([payload]);
                    if (insertError) throw insertError;

                    setSuccess(true);
                    // Reset form to initial state for new entry
                    setForm({
                        ...initialForm,
                        trip_date: new Date().toISOString().split('T')[0]
                    });
                    setPaymentAdviceVerified(false);
                    setFieldErrors({});

                    // Auto-hide success message after 3 seconds
                    setTimeout(() => setSuccess(false), 3000);
                }

                // Scroll to top to show success message
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } catch (err) {
                setError('Failed to save entry: ' + err.message);
            } finally {
                setSubmitting(false);
            }
        };

        const resetForm = () => {
            if (isEditMode) {
                if (window.confirm('Are you sure you want to cancel editing? All changes will be lost.')) {
                    resetEditMode();
                    navigate('/dashboard/home');
                }
            } else {
                if (window.confirm('Are you sure you want to reset the form? All entered data will be lost.')) {
                    setForm({
                        ...initialForm,
                        trip_date: new Date().toISOString().split('T')[0]
                    });
                    setPaymentAdviceVerified(false);
                    setFieldErrors({});
                    setError('');
                    setShowAddCompany(false);
                    setNewCompany({ name: '', contact: '' });
                }
            }
        };

        const goBack = () => {
            if (isEditMode) {
                resetEditMode();
            }
            navigate('/dashboard/home');
        };

        return (
            <div className="add-page">
                <div className="add-header">
                
                    <div>
                        <h1 className="add-title">{isEditMode ? 'Edit Entry' : 'Create New Entry'}</h1>
                        <p className="add-subtitle">
                            {isEditMode ? 'Update the freight entry details' : 'Fill in the details to add a freight entry'}
                        </p>
                    </div>
                </div>

                {success && (
                    <div className="add-success">
                        <FaCheckCircle />
                        <span>{isEditMode ? 'Entry updated successfully! Redirecting...' : 'Entry saved successfully! You can add another entry.'}</span>
                    </div>
                )}

                {error && (
                    <div className="add-error">
                        <FaTimes />
                        <span>{error}</span>
                    </div>
                )}

                <form className="add-form" onSubmit={handleSubmit} ref={formRef}>
                    {/* Company Selection Section */}
                    <div className="form-section full-width">
                        <label className="form-label">
                            <FaBuilding className="label-icon" />
                            Transport Company <span className="required">*</span>
                        </label>
                        <div className="company-select-row">
                            <select
                                name="transport_company_name"
                                value={form.transport_company_name}
                                onChange={handleCompanySelect}
                                className={`form-select ${fieldErrors.transport_company_name ? 'error' : ''}`}
                                required
                            >
                                <option value="">Select a company</option>
                                <option value="__add__">➕ Add new company...</option>
                                {companies.map((c) => (
                                    <option key={c.id} value={c.name}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                className="add-company-btn"
                                onClick={() => setShowAddCompany(!showAddCompany)}
                                title="Add new company"
                            >
                                {showAddCompany ? <FaTimes /> : <FaPlusCircle />}
                            </button>
                        </div>
                        {fieldErrors.transport_company_name && (
                            <div className="error-message">
                                <FaInfoCircle /> {fieldErrors.transport_company_name}
                            </div>
                        )}

                        {showAddCompany && (
                            <div className="add-company-form">
                                <input
                                    type="text"
                                    placeholder="Company name *"
                                    value={newCompany.name}
                                    onChange={(e) => setNewCompany((p) => ({ ...p, name: e.target.value }))}
                                    className="form-input"
                                    autoFocus
                                />
                                <input
                                    type="text"
                                    placeholder="Contact info (optional)"
                                    value={newCompany.contact}
                                    onChange={(e) => setNewCompany((p) => ({ ...p, contact: e.target.value }))}
                                    className="form-input"
                                />
                                <button
                                    type="button"
                                    className="save-company-btn"
                                    onClick={handleAddCompany}
                                    disabled={!newCompany.name.trim()}
                                >
                                    <FaSave /> Save Company
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Dynamic Form Fields Grid */}
                    <div className="form-sections-grid">
                        {/* Trip Information */}
                        <div className="form-section">
                            <label className="form-label">
                                <FaStickyNote className="label-icon" />
                                Trip Number <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                name="trip_no"
                                value={form.trip_no}
                                onChange={handleChange}
                                placeholder="e.g., TRIP-001"
                                className={`form-input ${fieldErrors.trip_no ? 'error' : ''}`}
                                required
                            />
                            {fieldErrors.trip_no && <div className="error-message">{fieldErrors.trip_no}</div>}
                        </div>

                        <div className="form-section">
                            <label className="form-label">
                                <FaCalendar className="label-icon" />
                                Trip Date
                            </label>
                            <input
                                type="date"
                                name="trip_date"
                                value={form.trip_date}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                        {/* Vehicle Information */}
                        <div className="form-section">
                            <label className="form-label">
                                <FaTruck className="label-icon" />
                                Vehicle Number <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                name="vehicle_no"
                                value={form.vehicle_no}
                                onChange={handleChange}
                                placeholder="TN 00 AB 0000"
                                className={`form-input ${fieldErrors.vehicle_no ? 'error' : ''}`}
                                required
                            />
                            {fieldErrors.vehicle_no && <div className="error-message">{fieldErrors.vehicle_no}</div>}
                        </div>

                        <div className="form-section">
                            <label className="form-label">
                                <FaUser className="label-icon" />
                                Driver Name <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                name="driver_name"
                                value={form.driver_name}
                                onChange={handleChange}
                                placeholder="Full name"
                                className={`form-input ${fieldErrors.driver_name ? 'error' : ''}`}
                                required
                            />
                            {fieldErrors.driver_name && <div className="error-message">{fieldErrors.driver_name}</div>}
                        </div>

                        {/* Route Information */}
                        <div className="form-section">
                            <label className="form-label">
                                <FaMapMarkerAlt className="label-icon" />
                                From Location
                            </label>
                            <input
                                type="text"
                                name="from_location"
                                value={form.from_location}
                                onChange={handleChange}
                                placeholder="Pickup location"
                                className="form-input"
                            />
                        </div>

                        <div className="form-section">
                            <label className="form-label">
                                <FaMapMarkerAlt className="label-icon" />
                                To Location
                            </label>
                            <input
                                type="text"
                                name="to_location"
                                value={form.to_location}
                                onChange={handleChange}
                                placeholder="Delivery location"
                                className="form-input"
                            />
                        </div>

                        {/* Billing Information */}
                        <div className="form-section">
                            <label className="form-label">
                                <FaStickyNote className="label-icon" />
                                Bill Number
                            </label>
                            <input
                                type="text"
                                name="bill_no"
                                value={form.bill_no}
                                onChange={handleChange}
                                placeholder="Invoice/Bill number"
                                className="form-input"
                            />
                        </div>

                        <div className="form-section">
                            <label className="form-label">
                                <FaCalendar className="label-icon" />
                                Billing Date
                            </label>
                            <input
                                type="date"
                                name="billing_date"
                                value={form.billing_date}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                        {/* Payment Information */}
                        <div className="form-section">
                            <label className="form-label">
                                <FaMoneyBillWave className="label-icon" />
                                Amount (₹)
                            </label>
                            <input
                                type="number"
                                name="freight"
                                value={form.freight}
                                onChange={handleChange}
                                placeholder="0.00"
                                step="0.01"
                                className="form-input"
                            />
                        </div>

                        <div className="form-section">
                            <label className="form-label">
                                <FaCalendar className="label-icon" />
                                Payment Received Date
                            </label>
                            <input
                                type="date"
                                name="payment_received_date"
                                value={form.payment_received_date}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                        {/* Payment Advice Number */}
                        <div className="form-section full-width">
                            <label className="form-label">
                                <FaStickyNote className="label-icon" />
                                Payment Advice Number
                            </label>
                            <div className="payment-advice-row" style={{ display: 'flex', gap: '10px' }}>
                                <input
                                    type="text"
                                    name="payment_advice_number"
                                    value={form.payment_advice_number}
                                    onChange={handleChange}
                                    placeholder="Enter Payment Advice Number"
                                    className="form-input"
                                    style={{ flex: 1 }}
                                    disabled={paymentAdviceVerified}
                                />
                                {!paymentAdviceVerified && (
                                    <button 
                                        type="button" 
                                        className="verify-btn"
                                        onClick={() => {
                                            if (!form.payment_advice_number?.trim()) {
                                                alert("Please enter a payment advice number");
                                                return;
                                            }
                                            if (window.confirm("Is the payment advice number correct?")) {
                                                setPaymentAdviceVerified(true);
                                            }
                                        }}
                                        style={{ padding: '0 20px', borderRadius: '8px', background: '#3b82f6', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                                    >
                                        Verify
                                    </button>
                                )}
                                {paymentAdviceVerified && (
                                    <button
                                        type="button"
                                        onClick={() => setPaymentAdviceVerified(false)}
                                        style={{ padding: '0 20px', borderRadius: '8px', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                                    >
                                        Edit
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Conditional Payment Block */}
                        {paymentAdviceVerified && (
                            <>
                                {/* Payment Status - Full Width */}
                                <div className="form-section full-width">
                                    <label className="form-label">
                                        <FaCreditCard className="label-icon" />
                                        Payment Status
                                    </label>
                                    <div className="payment-toggle">
                                        <button
                                            type="button"
                                            className={`toggle-btn ${form.payment_status === 'Paid' ? 'active paid' : ''}`}
                                            onClick={() => setForm((p) => ({ ...p, payment_status: 'Paid' }))}
                                        >
                                            <FaCheckCircle /> Paid
                                        </button>
                                        <button
                                            type="button"
                                            className={`toggle-btn ${form.payment_status === 'Not Paid' ? 'active pending' : ''}`}
                                            onClick={() => setForm((p) => ({ ...p, payment_status: 'Not Paid' }))}
                                        >
                                            <FaTimes /> Not Paid
                                        </button>
                                        <button
                                            type="button"
                                            className={`toggle-btn ${form.payment_status === 'Some Problem' ? 'active problem' : ''}`}
                                            onClick={() => setForm((p) => ({ ...p, payment_status: 'Some Problem' }))}
                                            style={{ 
                                                background: form.payment_status === 'Some Problem' ? '#f59e0b' : '', 
                                                color: form.payment_status === 'Some Problem' ? 'white' : '',
                                                borderColor: form.payment_status === 'Some Problem' ? '#f59e0b' : '' 
                                            }}
                                        >
                                            <FaInfoCircle /> Some Problem
                                        </button>
                                    </div>
                                </div>
                                
                                {/* Remarks */}
                                <div className="form-section full-width">
                                    <label className="form-label">
                                        <FaStickyNote className="label-icon" />
                                        Remarks (Max 100 chars)
                                    </label>
                                    <input
                                        type="text"
                                        name="remarks"
                                        value={form.remarks}
                                        onChange={handleChange}
                                        maxLength={100}
                                        placeholder="Add remarks (max 100 characters)"
                                        className="form-input"
                                    />
                                    <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#6b7280', marginTop: '4px' }}>
                                        {form.remarks?.length || 0}/100
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Form Actions */}
                    <div className="form-actions">
                        <button
                            type="button"
                            className="reset-btn"
                            onClick={resetForm}
                            disabled={submitting}
                        >
                            {isEditMode ? 'Cancel' : 'Reset Form'}
                        </button>
                        <button
                            type="submit"
                            className="submit-entry-btn"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <span className="btn-spinner"></span>
                                    {isEditMode ? 'Updating...' : 'Saving...'}
                                </>
                            ) : (
                                <>
                                    <FaSave /> {isEditMode ? 'Update Entry' : 'Save Entry'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        );
    }