import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabase';
import {
    FaBuilding, FaChevronDown, FaTruck, FaRoute,
    FaBoxOpen, FaCalendarAlt, FaFileInvoice,
    FaCreditCard, FaStickyNote, FaSync, FaCheckCircle,
    FaHourglassHalf, FaChartLine, FaSearch, FaEdit, FaTimes
} from 'react-icons/fa';
import './HomePage.css';

export default function HomePage() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedCompanies, setExpandedCompanies] = useState({});
    const [sortBy, setSortBy] = useState('date');
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('group');
    const [selectedEntry, setSelectedEntry] = useState(null); // for popup

    useEffect(() => {
        fetchEntries();
        const shouldRefresh = sessionStorage.getItem('refreshEntries');
        if (shouldRefresh === 'true') {
            sessionStorage.removeItem('refreshEntries');
            fetchEntries();
        }
    }, []);

    // Close popup on Escape key
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape') setSelectedEntry(null);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    // Lock body scroll when popup is open
    useEffect(() => {
        if (selectedEntry) {
            document.body.style.overflow = 'hidden';
            document.body.classList.add('popup-open');
        } else {
            document.body.style.overflow = '';
            document.body.classList.remove('popup-open');
        }
        return () => { 
            document.body.style.overflow = ''; 
            document.body.classList.remove('popup-open');
        };
    }, [selectedEntry]);

    const fetchEntries = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('entries')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setEntries(data || []);

            const initialExpandedState = {};
            if (data && data.length > 0) {
                data.forEach(entry => {
                    const company = entry.company_name || entry.transport_company_name || 'Unknown';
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

    const filterEntries = useCallback((items) => {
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
    }, [searchTerm]);

    const sortEntries = useCallback((items) => {
        const filtered = filterEntries(items);
        return [...filtered].sort((a, b) => {
            if (sortBy === 'date') {
                const dateA = a.trip_date || a.entry_date || '';
                const dateB = b.trip_date || b.entry_date || '';
                return dateB.localeCompare(dateA);
            }
            if (sortBy === 'status') {
                const statusOrder = { 'not paid': 0, 'pending': 0, 'some problem': 1, 'paid': 2 };
                const sA = statusOrder[a.payment_status?.toLowerCase()] ?? 3;
                const sB = statusOrder[b.payment_status?.toLowerCase()] ?? 3;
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
    }, [filterEntries, sortBy]);

    const groupByCompany = useCallback((items) => {
        const filtered = filterEntries(items);
        const grouped = filtered.reduce((acc, entry) => {
            const company = entry.company_name || entry.transport_company_name || 'Unknown';
            if (!acc[company]) acc[company] = [];
            acc[company].push(entry);
            return acc;
        }, {});
        return Object.keys(grouped).sort().map(company => ({ company, entries: grouped[company] }));
    }, [filterEntries]);

    const toggleCompany = (name) => {
        setExpandedCompanies((prev) => ({ ...prev, [name]: !prev[name] }));
    };

    const getStatusClass = (status) => {
        if (!status) return '';
        const lower = status.toLowerCase();
        if (lower === 'paid') return 'status-paid';
        if (lower === 'some problem') return 'status-problem';
        return 'status-pending';
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        try {
            return new Date(dateStr).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    const totalFreight = entries.reduce((sum, e) => sum + parseFloat(e.fare_amount || e.freight || 0), 0);
    const totalPaid = entries.filter(e => e.payment_status?.toLowerCase() === 'paid')
        .reduce((sum, e) => sum + parseFloat(e.fare_amount || e.freight || 0), 0);
    const totalPending = totalFreight - totalPaid;
    const paidCount = entries.filter(e => e.payment_status?.toLowerCase() === 'paid').length;
    const pendingCount = entries.filter(e => {
        const s = e.payment_status?.toLowerCase();
        return s === 'pending' || s === 'not paid' || s === 'some problem';
    }).length;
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
                            <span className="stat-badge success">{paidCount}</span>
                        </div>
                    </div>
                    <div className="stat-card stat-card-warning">
                        <div className="stat-icon"><FaHourglassHalf /></div>
                        <div className="stat-info">
                            <span className="stat-value">₹{totalPending.toLocaleString('en-IN')}</span>
                            <span className="stat-label">Pending</span>
                            <span className="stat-badge warning">{pendingCount}</span>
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
                    <div className="company-list">
                        {groupedData.map(({ company, entries: companyEntries }) => {
                            const sortedCompanyEntries = sortEntries(companyEntries);
                            const isExpanded = expandedCompanies[company] || false;
                            const companyTotal = companyEntries.reduce(
                                (sum, e) => sum + parseFloat(e.fare_amount || e.freight || 0), 0
                            );
                            const companyPaid = companyEntries.filter(
                                e => e.payment_status?.toLowerCase() === 'paid'
                            ).length;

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
                                                <EntryRow
                                                    key={entry.id}
                                                    entry={entry}
                                                    formatDate={formatDate}
                                                    getStatusClass={getStatusClass}
                                                    onViewDetails={() => setSelectedEntry(entry)}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="list-view">
                        {sortedEntries.map((entry) => (
                            <EntryRow
                                key={entry.id}
                                entry={entry}
                                formatDate={formatDate}
                                getStatusClass={getStatusClass}
                                onViewDetails={() => setSelectedEntry(entry)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Detail Popup */}
            {selectedEntry && (
                <EntryDetailPopup
                    entry={selectedEntry}
                    formatDate={formatDate}
                    getStatusClass={getStatusClass}
                    onClose={() => setSelectedEntry(null)}
                />
            )}
        </div>
    );
}

/* ─────────────────────────────────────────
   Entry Row — flat clickable row, no expand
───────────────────────────────────────── */
function EntryRow({ entry, formatDate, getStatusClass, onViewDetails }) {
    const vehicleNumber = entry.vehicle_number || entry.vehicle_no || '—';

    return (
        <div className="entry-card" onClick={onViewDetails} role="button" tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onViewDetails()}
        >
            <div className="entry-card-header">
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
                    <span className="entry-freight">
                        ₹{parseFloat(entry.fare_amount || entry.freight || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="entry-view-hint">View →</span>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────
   Entry Detail Popup
───────────────────────────────────────── */
function EntryDetailPopup({ entry, formatDate, getStatusClass, onClose }) {
    const navigate = useNavigate();
    const vehicleNumber = entry.vehicle_number || entry.vehicle_no || '—';

    const handleEdit = () => {
        sessionStorage.setItem('editEntryData', JSON.stringify(entry));
        sessionStorage.setItem('refreshEntries', 'true');
        navigate('/dashboard/add', { state: { editMode: true, editEntry: entry } });
    };

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="popup-sheet" onClick={(e) => e.stopPropagation()}>

                {/* Popup Header */}
                <div className="popup-header">
                    <div className="popup-header-left">
                        <div className="popup-vehicle">
                            <FaTruck className="popup-truck-icon" />
                            <span className="popup-vehicle-number">{vehicleNumber}</span>
                        </div>
                        <span className={`entry-status-badge ${getStatusClass(entry.payment_status)}`}>
                            {entry.payment_status || '—'}
                        </span>
                    </div>
                    <div className="popup-header-right">
                        <button className="popup-edit-btn" onClick={handleEdit} title="Edit entry">
                            <FaEdit />
                            <span>Edit</span>
                        </button>
                        <button className="popup-close-btn" onClick={onClose} title="Close">
                            <FaTimes />
                        </button>
                    </div>
                </div>

                {/* Freight amount + route */}
                <div className="popup-hero">
                    <span className="popup-amount">
                        ₹{parseFloat(entry.fare_amount || entry.freight || 0).toLocaleString('en-IN')}
                    </span>
                    <div className="popup-route">
                        <span className="popup-route-from">{entry.from_location || entry.route_from || '—'}</span>
                        <span className="popup-route-arrow">→</span>
                        <span className="popup-route-to">{entry.to_location || entry.route_to || '—'}</span>
                    </div>
                </div>

                <div className="popup-divider" />

                {/* Bill Information */}
                <div className="popup-section">
                    <h4 className="popup-section-title">
                        <FaFileInvoice className="popup-section-icon" />
                        Bill Information
                    </h4>
                    <div className="popup-field-grid">
                        <div className="popup-field">
                            <label>Bill Number</label>
                            <div className="popup-value mono">{entry.bill_no || '—'}</div>
                        </div>
                        <div className="popup-field">
                            <label>Trip Number</label>
                            <div className="popup-value mono">{entry.trip_no || '—'}</div>
                        </div>
                        <div className="popup-field">
                            <label>Trip Date</label>
                            <div className="popup-value">{formatDate(entry.trip_date || entry.entry_date)}</div>
                        </div>
                        <div className="popup-field">
                            <label>Billing Date</label>
                            <div className="popup-value">{formatDate(entry.billing_date)}</div>
                        </div>
                        <div className="popup-field">
                            <label>Payment Advice No</label>
                            <div className="popup-value mono">{entry.payment_advice_number || '—'}</div>
                        </div>
                        <div className="popup-field">
                            <label>Payment Received</label>
                            <div className="popup-value">{formatDate(entry.payment_received_date)}</div>
                        </div>
                        <div className="popup-field">
                            <label>Freight Amount</label>
                            <div className="popup-value amount">
                                ₹{parseFloat(entry.fare_amount || entry.freight || 0).toLocaleString('en-IN')}
                            </div>
                        </div>
                        {entry.remarks && (
                            <div className="popup-field" style={{ gridColumn: '1 / -1' }}>
                                <label>Remarks</label>
                                <div className="popup-value">{entry.remarks}</div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="popup-divider" />

                {/* Trip Details */}
                <div className="popup-section">
                    <h4 className="popup-section-title">
                        <FaRoute className="popup-section-icon" />
                        Trip Details
                    </h4>
                    <div className="popup-field-grid">
                        <div className="popup-field">
                            <label>Vehicle Number</label>
                            <div className="popup-value mono">{vehicleNumber}</div>
                        </div>
                        <div className="popup-field">
                            <label>Driver Name</label>
                            <div className="popup-value">{entry.driver_name || '—'}</div>
                        </div>
                        <div className="popup-field">
                            <label>From</label>
                            <div className="popup-value">{entry.from_location || entry.route_from || '—'}</div>
                        </div>
                        <div className="popup-field">
                            <label>To</label>
                            <div className="popup-value">{entry.to_location || entry.route_to || '—'}</div>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                {(entry.notes || entry.additional_info) && (
                    <>
                        <div className="popup-divider" />
                        <div className="popup-section">
                            <h4 className="popup-section-title">
                                <FaStickyNote className="popup-section-icon" />
                                Notes
                            </h4>
                            <p className="popup-notes">{entry.notes || entry.additional_info}</p>
                        </div>
                    </>
                )}

            </div>
        </div>
    );
}