import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [activeNoteText, setActiveNoteText] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const navigate = useNavigate();

  const fetchLeads = async () => {
    const token = localStorage.getItem('crm_token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const { data } = await axios.get('http://localhost:5000/api/leads', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeads(data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        localStorage.removeItem('crm_token');
        navigate('/login');
      }
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    const token = localStorage.getItem('crm_token');
    try {
      await axios.put(`http://localhost:5000/api/leads/${id}`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNote = async (id) => {
    if (!activeNoteText[id]) return;
    const token = localStorage.getItem('crm_token');
    try {
      await axios.put(`http://localhost:5000/api/leads/${id}`, { noteText: activeNoteText[id] }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setActiveNoteText({ ...activeNoteText, [id]: "" });
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('crm_token');
    navigate('/login');
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          lead.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalLeads = leads.length;
  const convertedLeads = leads.filter(l => l.status === 'converted').length;
  const conversionRate = totalLeads ? ((convertedLeads / totalLeads) * 100).toFixed(1) : 0;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Mini CRM Admin</h1>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>

      <div className="analytics-cards">
        <div className="card">
          <h3>Total Leads</h3>
          <p className="card-val">{totalLeads}</p>
        </div>
        <div className="card">
          <h3>Converted</h3>
          <p className="card-val">{convertedLeads}</p>
        </div>
        <div className="card">
          <h3>Conversion Rate</h3>
          <p className="card-val">{conversionRate}%</p>
        </div>
      </div>

      <div className="controls-bar">
        <input 
          type="text" 
          placeholder="Search by name or email..." 
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select 
          value={filterStatus} 
          onChange={e => setFilterStatus(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="converted">Converted</option>
        </select>
      </div>

      <div className="table-wrapper">
        <table className="lead-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Source</th>
              <th>Status</th>
              <th>History / Notes</th>
              <th>Add Follow-up</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map((lead) => (
              <tr key={lead._id}>
                <td>
                  <strong>{lead.name}</strong><br/>
                  <small className="date-small">{new Date(lead.createdAt).toLocaleDateString()}</small>
                </td>
                <td>{lead.email}</td>
                <td><span className="source-badge">{lead.source}</span></td>
                <td>
                  <select 
                    value={lead.status} 
                    onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                    className={`status-select status-${lead.status}`}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                  </select>
                </td>
                <td>
                  <ul className="notes-list">
                    {lead.notes.map((note, index) => (
                      <li key={index}>
                        <small>{new Date(note.createdAt).toLocaleDateString()}</small>: {note.text}
                      </li>
                    ))}
                  </ul>
                </td>
                <td>
                  <div className="note-input-group">
                    <input 
                      type="text" 
                      placeholder="Type note..." 
                      value={activeNoteText[lead._id] || ""}
                      onChange={(e) => setActiveNoteText({ ...activeNoteText, [lead._id]: e.target.value })}
                    />
                    <button onClick={() => handleAddNote(lead._id)}>Save</button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredLeads.length === 0 && (
              <tr>
                <td colSpan="6" className="no-data">No leads found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
