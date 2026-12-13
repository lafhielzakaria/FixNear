import { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import Map from '../components/Map';
import { getAddress } from '../services/locationService';
const  baseUrl = "http://localhost:3000/api";
export default function SitePage() {
  const [form, setForm] = useState({ name: '', address: '' });
  const [selectedSector, setSelectedSector] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [sites, setSites] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [addressLoading, setAddressLoading] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState(null);

  async function loadSites() {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${baseUrl}/sites`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (response.ok) {
      const data = await response.json();
      setSites(data.sites || []);
    }
  }
  useEffect(() => { loadSites(); }, []);

  async function handleSectorSelection(sector, location) {
    setSelectedSector(sector);
    setSelectedLocation(location);

    if (sector) {
      setMessage(`Sector selected: ${sector.name}`);
      setMessageType('success');

      const [longitude, latitude] = location.coordinates;
      setAddressLoading(true);

      try {
        const address = await getAddress(longitude, latitude);
        setForm(current => ({ ...current, address }));
      } catch (err) {
        setMessage(err.message);
        setMessageType('error');
      } finally {
        setAddressLoading(false);
      }
    } else {
      setForm(current => ({ ...current, address: '' }));
      setMessage('You should create your site inside a sector.');
      setMessageType('error');
    }
  }

  async function submitSite(event) {
    event.preventDefault();
    if (!editingSiteId && (!selectedSector || !selectedLocation)) {
      setMessage('You should create your site inside a sector.');
      setMessageType('error');
      return;
    }
    const token = localStorage.getItem('auth_token');
    try {
      const isEditing = Boolean(editingSiteId);
      const response = await fetch(
        isEditing
          ? `http://localhost:3000/api/sites/${editingSiteId}`
          : 'http://localhost:3000/api/sites',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(isEditing
            ? { name: form.name, address: form.address, sector: selectedSector?._id, location: selectedLocation }
            : {
                name: form.name,
                address: form.address,
                sector: selectedSector._id,
                location: selectedLocation
              })
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to save site');
      setForm({ name: '', address: '' });
      setSelectedSector(null);
      setSelectedLocation(null);
      setEditingSiteId(null);
      setMessage(isEditing ? 'Site updated successfully' : 'Site created successfully');
      setMessageType('success');
      await loadSites();
    } catch (err) {
      setMessage(err.message);
      setMessageType('error');
    }
  }
  function startEditing(site) {
    setEditingSiteId(site._id);
    setForm({ name: site.name, address: site.address });
    setSelectedSector(site.sector);
    setSelectedLocation(site.location);
    setMessage('Edit the site name');
    setMessageType('success');
  }
  async function deleteSite(siteId) {
    const token = localStorage.getItem('auth_token');

    try {
      const response = await fetch(`http://localhost:3000/api/sites/${siteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to delete site');

      setEditingSiteId(null);
      setMessage('Site deleted successfully');
      setMessageType('success');
      await loadSites();
    } catch (err) {
      setMessage(err.message);
      setMessageType('error');
    }
  }
  return (
    <AppLayout>
      <div className="site-page-grid">
        <section className="dashboard-map-card">
          <div className="dashboard-map-header">
            <div>
              <p>LOCATION</p>
              <h2>Choose a sector</h2>
            </div>
          </div>
          <Map onSectorSelect={handleSectorSelection} sites={sites} />
        </section>
        <section className="site-form-card">
          <p className="auth-kicker">{editingSiteId ? 'UPDATE SITE' : 'NEW SITE'}</p>
          <h2>{editingSiteId ? 'Edit site' : 'Create site'}</h2>

          {selectedSector && (
            <div className="selected-sector">
              <span>Sector</span>
              <strong>{selectedSector.name}</strong>
            </div>
          )}
          {message && (
            <div className={messageType === 'success' ? 'success-message' : 'auth-error'}>
              {message}
            </div>
          )}
          <form onSubmit={submitSite} className="site-form">
            <label>
              Name
              <input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
            </label>
            <div className="site-address-display">
              <span>Address</span>
              <p>
                {addressLoading
                  ? 'Loading address...'
                  : form.address || 'Select a sector on the map'}
              </p>
            </div>
            <button className="auth-button" type="submit">
              {editingSiteId ? 'Update site' : 'Create site'}
            </button>
          </form>
        </section>
      </div>
      <section className="site-list-card">
        <h2>My sites</h2>
        {sites.length === 0 ? (
          <p className="site-empty">No sites created yet.</p>
        ) : sites.map(site => (
          <article key={site._id}>
            <div className="site-field">
              <span>Name</span>
              <strong>{site.name}</strong>
            </div>
            <div className="site-field">
              <span>Address</span>
              <strong>{site.address}</strong>
            </div>
            <div className="site-field">
              <span>Sector</span>
              <strong>{site.sector?.name || 'No sector'}</strong>
            </div>
            <div className="site-actions">
              <button type="button" onClick={() => startEditing(site)}>Edit</button>
              <button type="button" className="delete-button" onClick={() => deleteSite(site._id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </AppLayout>
  );
}
