import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabase';
import {
    FaBuilding, FaChevronDown, FaTruck, FaUser, FaRoute,
    FaMoneyBillWave, FaBoxOpen, FaCalendarAlt, FaFileInvoice,
    FaCreditCard, FaStickyNote, FaSync, FaEye, FaCheckCircle,
    FaHourglassHalf, FaChartLine, FaSearch, FaEdit
} from 'react-icons/fa';
import './HomePage.css';

export default function HomePage() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedCompanies, setExpandedCompanies] = useState({});
    const [sortBy, setSortBy] = useState('date'); // 'date', 'status', 'company'
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('group'); // 'group' or 'list'

    useEffect(() => {
        fetchEntries();
        
        // Check if coming back from edit with refresh flag
        const shouldRefresh = sessionStorage.getItem('refreshEntries');
        if (shouldRefresh === 'true') {
            sessionStorage.removeItem('refreshEntries');
            fetchEntries();
        }
    }, []);

    const fetchEntries = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('entries')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setEntries(data || []);
            
            // Initialize all companies as collapsed (false)
            const initialExpandedState = {};
            if (data && data.length > 0) {
                data.forEach(entry => {
                    const company = entry.company_name || entry.transport_company_name || 'Unknown';
                    // Set all to false (closed) by default
                    if (initialExpandedState[company] === undefined) {
                        initialExpandedState[company] = false;
                    }
                });
            }
            setExpandedCompanies(initialExpandedState);
        } catch (err) {
            console.error('Error fetching entries:', err);
        } finally {
            setLoading(false);
        }
    };

    // Filter entries by search term
    const filterEntries = (items) => {
        if (!searchTerm.trim()) return items;
        const term = searchTerm.toLowerCase();
        return items.filter(entry =>
            (entry.company_name || '').toLowerCase().includes(term) ||
            (entry.transport_company_name || '').toLowerCase().includes(term) ||
            (entry.vehicle_number || entry.vehicle_no || '').toLowerCase().includes(term) ||
            (entry.driver_name || '').toLowerCase().includes(term) ||
            (entry.trip_no || '').toLowerCase().includes(term) ||
            (entry.bill_no || '').toLowerCase().includes(term)
        );
    };

    // Sort entries
    const sortEntries = (items) => {
        const filtered = filterEntries(items);
        return [...filtered].sort((a, b) => {
            if (sortBy === 'date') {
                const dateA = a.trip_date || a.entry_date || '';
                const dateB = b.trip_date || b.entry_date || '';
                return dateB.localeCompare(dateA);
            }
            if (sortBy === 'status') {
                const statusOrder = { 'Pending': 0, 'pending': 0, 'Paid': 1, 'paid': 1 };
                const sA = statusOrder[a.payment_status] ?? 2;
                const sB = statusOrder[b.payment_status] ?? 2;
                if (sA !== sB) return sA - sB;
                const dateA = a.trip_date || a.entry_date || '';
                const dateB = b.trip_date || b.entry_date || '';
                return dateB.localeCompare(dateA);
            }
            if (sortBy === 'company') {
                const companyA = a.company_name || a.transport_company_name || '';
                const companyB = b.company_name || b.transport_company_name || '';
                return companyA.localeCompare(companyB);
            }
            return 0;
        });
    };

    // Group entries by company_name
    const groupByCompany = (items) => {
        const filtered = filterEntries(items);
        const grouped = filtered.reduce((acc, entry) => {
            const company = entry.company_name || entry.transport_company_name || 'Unknown';
            if (!acc[company]) acc[company] = [];
            acc[company].push(entry);
            return acc;
        }, {});

        const sortedGroups = Object.keys(grouped).sort();
        return sortedGroups.map(company => ({ company, entries: grouped[company] }));
    };

    const toggleCompany = (name) => {
        setExpandedCompanies((prev) => ({
            ...prev,
            [name]: !prev[name],
        }));
    };

    const getStatusClass = (status) => {
        if (!status) return '';
        return status.toLowerCase() === 'paid' ? 'status-paid' : 'status-pending';
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch {
            return dateStr;
        }
    };

    const totalFreight = entries.reduce((sum, e) => sum + (parseFloat(e.fare_amount || e.freight || 0)), 0);
    const totalPaid = entries.filter(e => e.payment_status?.toLowerCase() === 'paid')
        .reduce((sum, e) => sum + (parseFloat(e.fare_amount || e.freight || 0)), 0);
    const totalPending = totalFreight - totalPaid;
    const paidCount = entries.filter(e => e.payment_status?.toLowerCase() === 'paid').length;
    const pendingCount = entries.filter(e => e.payment_status?.toLowerCase() === 'pending').length;
    const uniqueCompanies = new Set(entries.map(e => e.company_name || e.transport_company_name || 'Unknown')).size;

    if (loading) {
        return (
            <div className="home-loading">
                <div className="spinner"></div>
                <p>Loading entries...</p>
            </div>
        );
    }

    if (entries.length === 0) {
        return (
            <div className="home-empty">
                <FaBoxOpen className="empty-icon" />
                <h2>No Entries Yet</h2>
                <p>Tap the <strong>Add</strong> button below to create your first entry.</p>
            </div>
        );
    }

    const sortedEntries = sortEntries(entries);
    const groupedData = groupByCompany(entries);

    return (
        <div className="home-page">
            {/* Quick Actions Bar */}
            <div className="quick-actions-bar">
                <p className="quick-subtitle">Track & manage all your transport entries</p>
                <button className="hero-refresh" onClick={fetchEntries} title="Refresh">
                    <FaSync />
                </button>
            </div>

            {/* Stats Dashboard */}
            <div className="stats-dashboard">
                <div className="stat-card stat-card-primary">
                    <div className="stat-icon"><FaChartLine /></div>
                    <div className="stat-info">
                        <span className="stat-value-large">₹{totalFreight.toLocaleString('en-IN')}</span>
                        <span className="stat-label">Total Amount</span>
                    </div>
                </div>
                <div className="stat-grid">
                    <div className="stat-card stat-card-success">
                        <div className="stat-icon"><FaCheckCircle /></div>
                        <div className="stat-info">
                            <span className="stat-value">₹{totalPaid.toLocaleString('en-IN')}</span>
                            <span className="stat-label">Paid</span>
                            <span className="stat-badge success">{paidCount} entries</span>
                        </div>
                    </div>
                    <div className="stat-card stat-card-warning">
                        <div className="stat-icon"><FaHourglassHalf /></div>
                        <div className="stat-info">
                            <span className="stat-value">₹{totalPending.toLocaleString('en-IN')}</span>
                            <span className="stat-label">Pending</span>
                            <span className="stat-badge warning">{pendingCount} entries</span>
                        </div>
                    </div>
                    <div className="stat-card stat-card-info">
                        <div className="stat-icon"><FaBuilding /></div>
                        <div className="stat-info">
                            <span className="stat-value">{uniqueCompanies}</span>
                            <span className="stat-label">Companies</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Controls */}
            <div className="controls-section">
                <div className="search-wrapper">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search by company, vehicle, driver, trip or bill number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                        <button className="search-clear" onClick={() => setSearchTerm('')}>×</button>
                    )}
                </div>
                <div className="view-toggle">
                    <button
                        className={`toggle-btn ${viewMode === 'group' ? 'active' : ''}`}
                        onClick={() => setViewMode('group')}
                    >
                        <FaBuilding /> Group
                    </button>
                    <button
                        className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                        onClick={() => setViewMode('list')}
                    >
                        <FaTruck /> List
                    </button>
                </div>
            </div>

            {/* Sort Bar */}
            <div className="sort-bar">
                <span className="sort-label">Sort by:</span>
                <div className="sort-options">
                    <button
                        className={`sort-option ${sortBy === 'date' ? 'active' : ''}`}
                        onClick={() => setSortBy('date')}
                    >
                        <FaCalendarAlt /> Date
                    </button>
                    <button
                        className={`sort-option ${sortBy === 'status' ? 'active' : ''}`}
                        onClick={() => setSortBy('status')}
                    >
                        <FaCreditCard /> Status
                    </button>
                    <button
                        className={`sort-option ${sortBy === 'company' ? 'active' : ''}`}
                        onClick={() => setSortBy('company')}
                    >
                        <FaBuilding /> Company
                    </button>
                </div>
                <div className="sort-results">
                    {filterEntries(entries).length} result{filterEntries(entries).length !== 1 ? 's' : ''}
                </div>
            </div>

            {/* Main Content */}
            <div className="main-content">
                {viewMode === 'group' ? (
                    // Grouped View
                    <div className="company-list">
                        {groupedData.map(({ company, entries: companyEntries }) => {
                            const sortedCompanyEntries = sortEntries(companyEntries);
                            const isExpanded = expandedCompanies[company] || false; // Default to false if undefined
                            const companyTotal = companyEntries.reduce((sum, e) => sum + (parseFloat(e.fare_amount || e.freight || 0)), 0);
                            const companyPaid = companyEntries.filter(e => e.payment_status?.toLowerCase() === 'paid').length;

                            return (
                                <div key={company} className="company-group-card">
                                    <button
                                        className={`company-header ${isExpanded ? 'expanded' : ''}`}
                                        onClick={() => toggleCompany(company)}
                                    >
                                        <div className="company-header-left">
                                            <div className="company-avatar">
                                                <FaBuilding />
                                            </div>
                                            <div className="company-details">
                                                <span className="company-name">{company}</span>
                                                <div className="company-stats-row">
                                                    <span className="company-stat">{companyEntries.length} trips</span>
                                                    <span className="company-stat">₹{companyTotal.toLocaleString('en-IN')}</span>
                                                    <span className="company-stat paid-stat">{companyPaid} paid</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="company-header-right">
                                            <FaChevronDown className={`chevron ${isExpanded ? 'rotated' : ''}`} />
                                        </div>
                                    </button>

                                    {isExpanded && (
                                        <div className="entries-container">
                                            {sortedCompanyEntries.map((entry) => (
                                                <EntryCard key={entry.id} entry={entry} formatDate={formatDate} getStatusClass={getStatusClass} showEdit />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    // List View
                    <div className="list-view">
                        {sortedEntries.map((entry) => (
                            <EntryCard key={entry.id} entry={entry} formatDate={formatDate} getStatusClass={getStatusClass} showEdit />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// Separate Entry Card Component for better organization
function EntryCard({ entry, formatDate, getStatusClass, showEdit }) {
    const [expanded, setExpanded] = useState(false);
    const navigate = useNavigate();

    const handleEdit = (e) => {
        e.stopPropagation();
        // Store the entry data in sessionStorage to pass to the edit form
        sessionStorage.setItem('editEntryData', JSON.stringify(entry));
        // Set a flag to refresh the homepage when coming back
        sessionStorage.setItem('refreshEntries', 'true');
        // Navigate to add page with edit mode flag
        navigate('/dashboard/add', { state: { editMode: true, editEntry: entry } });
    };

    // Get vehicle number from various possible field names
    const vehicleNumber = entry.vehicle_number || entry.vehicle_no || '—';

    return (
        <div className={`entry-card ${expanded ? 'expanded' : ''}`}>
            <div className="entry-card-header" onClick={() => setExpanded(!expanded)}>
                <div className="entry-card-left">
                    <div className="entry-vehicle-badge">
                        <FaTruck className="vehicle-icon" />
                        <span className="vehicle-number">{vehicleNumber}</span>
                    </div>
                    <div className="entry-route-preview">
                        <span className="route-from">{entry.from_location || entry.route_from || '—'}</span>
                        <span className="route-arrow">→</span>
                        <span className="route-to">{entry.to_location || entry.route_to || '—'}</span>
                    </div>
                </div>
                <div className="entry-card-right">
                    <span className={`entry-status-badge ${getStatusClass(entry.payment_status)}`}>
                        {entry.payment_status || '—'}
                    </span>
                    <span className="entry-freight">₹{parseFloat(entry.fare_amount || entry.freight || 0).toLocaleString('en-IN')}</span>
                    <FaChevronDown className={`card-chevron ${expanded ? 'rotated' : ''}`} />
                </div>
            </div>

            {expanded && (
                <div className="entry-card-body">
                    {/* Edit Action */}
                    {showEdit && (
                        <div className="entry-actions">
                            <button className="edit-btn" onClick={handleEdit}>
                                <FaEdit /> Edit Entry
                            </button>
                        </div>
                    )}

                    {/* Bill Information Section */}
                    <div className="bill-section">
                        <h4 className="section-title">
                            <FaFileInvoice className="section-icon" />
                            Bill Information
                        </h4>
                        <div className="bill-grid">
                            <div className="bill-field">
                                <label>Bill Number</label>
                                <div className="bill-value highlight">{entry.bill_no || '—'}</div>
                            </div>
                            <div className="bill-field">
                                <label>Trip Number</label>
                                <div className="bill-value">{entry.trip_no || '—'}</div>
                            </div>
                            <div className="bill-field">
                                <label>Trip Date</label>
                                <div className="bill-value">{formatDate(entry.trip_date || entry.entry_date)}</div>
                            </div>
                            <div className="bill-field">
                                <label>Billing Date</label>
                                <div className="bill-value">{formatDate(entry.billing_date)}</div>
                            </div>
                            <div className="bill-field">
                                <label>Payment Received Date</label>
                                <div className="bill-value">{formatDate(entry.payment_received_date)}</div>
                            </div>
                            <div className="bill-field">
                                <label>Freight Amount</label>
                                <div className="bill-value amount">₹{parseFloat(entry.fare_amount || entry.freight || 0).toLocaleString('en-IN')}</div>
                            </div>
                        </div>
                    </div>

                    {/* Trip Details Section - Updated with Vehicle Number */}
                    <div className="trip-section">
                        <h4 className="section-title">
                            <FaRoute className="section-icon" />
                            Trip Details
                        </h4>
                        <div className="trip-grid">
                            <div className="trip-field">
                                <label>Vehicle Number</label>
                                <div className="trip-value highlight">{vehicleNumber}</div>
                            </div>
                            <div className="trip-field">
                                <label>Driver Name</label>
                                <div className="trip-value">{entry.driver_name || '—'}</div>
                            </div>
                            <div className="trip-field">
                                <label>From Location</label>
                                <div className="trip-value">{entry.from_location || entry.route_from || '—'}</div>
                            </div>
                            <div className="trip-field">
                                <label>To Location</label>
                                <div className="trip-value">{entry.to_location || entry.route_to || '—'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Additional Info Section */}
                    {(entry.notes || entry.additional_info) && (
                        <div className="notes-section">
                            <h4 className="section-title">
                                <FaStickyNote className="section-icon" />
                                Additional Notes
                            </h4>
                            <p className="notes-text">{entry.notes || entry.additional_info}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}