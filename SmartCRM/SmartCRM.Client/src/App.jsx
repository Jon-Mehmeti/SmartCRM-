
import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import './App.css'

const API_URL = 'http://localhost:5139'

const pages = {
  Businesses: {
    endpoint: '/api/Business',
    title: 'Bizneset',
    subtitle: 'Menaxhoni organizatat dhe klientët tuaj.'
  },
  Contacts: {
    endpoint: '/api/Contacts',
    title: 'Kontaktet',
    subtitle: 'Menaxhoni personat e lidhur me bizneset.'
  },
  Activities: {
    endpoint: '/api/Activities',
    title: 'Aktivitetet',
    subtitle: 'Organizoni telefonatat, takimet dhe detyrat.'
  },
  Grants: {
    endpoint: '/api/Grants',
    title: 'Grantet',
    subtitle: 'Ndiqni mundësitë e financimit.'
  }
}

const columnLabels = {
  id: 'ID',
  name: 'Emri',
  title: 'Titulli',
  fiscalNumber: 'Numri fiskal',
  municipality: 'Komuna',
  sector: 'Sektori',
  status: 'Statusi',
  firstName: 'Emri',
  lastName: 'Mbiemri',
  email: 'Email',
  phone: 'Telefoni',
  position: 'Pozita',
  type: 'Lloji',
  description: 'Përshkrimi',
  dueDate: 'Afati',
  amount: 'Shuma (€)',
  createdAt: 'Krijuar më',
  businessName: 'Biznesi',
  fundingOrganization: 'Organizata financuese',
  applicationDeadline: 'Afati i aplikimit'
}

const emptyBusiness = {
  name: '',
  fiscalNumber: '',
  municipality: '',
  sector: '',
  status: 'Potential'
}

const emptyContact = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  position: '',
  businessId: ''
}

const emptyActivity = {
  title: '',
  description: '',
  type: 'Task',
  status: 'Pending',
  dueDate: '',
  businessId: ''
}

const emptyGrant = {
  title: '',
  fundingOrganization: '',
  description: '',
  amount: '',
  applicationDeadline: '',
  status: 'Open'
}

const formatValue = (value) => {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}/.test(value)
  ) {
    const date = new Date(value)

    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString('sq-AL')
    }
  }

  const translations = {
    Pending: 'Në pritje',
    Completed: 'E përfunduar',
    Open: 'I hapur',
    Closed: 'I mbyllur',
    Potential: 'Potencial',
    Active: 'Aktiv',
    Inactive: 'Joaktiv',
    Task: 'Detyrë',
    Call: 'Telefonatë',
    Meeting: 'Takim'
  }

  return translations[value] ?? value.toString()
}

function DataTable({ name }) {
  const config = pages[name]

  const [rows, setRows] = useState([])
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [business, setBusiness] = useState(emptyBusiness)
  const [contact, setContact] = useState(emptyContact)
  const [activity, setActivity] = useState(emptyActivity)
  const [grant, setGrant] = useState(emptyGrant)

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [saving, setSaving] = useState(false)

  const isBusinesses = name === 'Businesses'
  const isContacts = name === 'Contacts'
  const isActivities = name === 'Activities'
  const isGrants = name === 'Grants'

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}${config.endpoint}`)

      if (!response.ok) {
        throw new Error('Nuk u arrit të merren të dhënat.')
      }

      const data = await response.json()
      setRows(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadBusinesses = async () => {
    try {
      const response = await fetch(`${API_URL}/api/Business`)

      if (!response.ok) {
        throw new Error('Bizneset nuk u ngarkuan.')
      }

      const data = await response.json()
      setBusinesses(data)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    loadData()

    if (isContacts || isActivities) {
      loadBusinesses()
    }
  }, [name])

  const filtered = rows.filter(row =>
    JSON.stringify(row).toLowerCase().includes(query.toLowerCase())
  )

  let columns = filtered.length
    ? Object.keys(filtered[0]).filter(
        key => key !== 'contacts' && key !== 'business'
      )
    : []

  if ((isContacts || isActivities) && filtered.length) {
    columns = columns.filter(key => key !== 'businessId')
    columns.push('businessName')
  }

  // Bizneset

  const openNewForm = () => {
    setBusiness(emptyBusiness)
    setEditingId(null)
    setMessage('')
    setShowForm(true)
  }

  const openEditForm = (item) => {
    setBusiness({
      name: item.name || '',
      fiscalNumber: item.fiscalNumber || '',
      municipality: item.municipality || '',
      sector: item.sector || '',
      status: item.status || 'Potential'
    })

    setEditingId(item.id)
    setMessage('')
    setShowForm(true)
  }

  const saveBusiness = async (event) => {
    event.preventDefault()

    if (!business.name.trim()) {
      setMessage('Ju lutem shkruani emrin e biznesit.')
      setMessageType('error')
      return
    }

    setSaving(true)
    setMessage('')

    const url = editingId
      ? `${API_URL}/api/Business/${editingId}`
      : `${API_URL}/api/Business`

    const data = editingId
      ? { id: editingId, ...business }
      : business

    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Ruajtja e biznesit dështoi.')
      }

      const wasEditing = editingId !== null

      setShowForm(false)
      setBusiness(emptyBusiness)
      setEditingId(null)
      setMessage(
        wasEditing
          ? 'Biznesi u ndryshua me sukses.'
          : 'Biznesi u regjistrua me sukses.'
      )
      setMessageType('success')

      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  const deleteBusiness = async (id) => {
    if (!window.confirm('A dëshironi ta fshini këtë biznes?')) return

    try {
      const response = await fetch(`${API_URL}/api/Business/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Fshirja e biznesit dështoi.')
      }

      setMessage('Biznesi u fshi me sukses.')
      setMessageType('success')
      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    }
  }

  // Kontaktet

  const openNewContact = () => {
    setContact(emptyContact)
    setEditingId(null)
    setMessage('')
    setShowForm(true)
  }

  const openEditContact = (item) => {
    setContact({
      firstName: item.firstName || '',
      lastName: item.lastName || '',
      email: item.email || '',
      phone: item.phone || '',
      position: item.position || '',
      businessId: item.businessId?.toString() || ''
    })

    setEditingId(item.id)
    setMessage('')
    setShowForm(true)
  }

  const saveContact = async (event) => {
    event.preventDefault()

    if (!contact.firstName.trim() || !contact.lastName.trim()) {
      setMessage('Ju lutem plotësoni emrin dhe mbiemrin.')
      setMessageType('error')
      return
    }

    if (!contact.businessId) {
      setMessage('Ju lutem zgjidhni biznesin.')
      setMessageType('error')
      return
    }

    setSaving(true)
    setMessage('')

    const data = {
      ...contact,
      businessId: Number(contact.businessId)
    }

    const url = editingId
      ? `${API_URL}/api/Contacts/${editingId}`
      : `${API_URL}/api/Contacts`

    if (editingId) {
      data.id = editingId
    }

    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Ruajtja e kontaktit dështoi.')
      }

      const wasEditing = editingId !== null

      setShowForm(false)
      setContact(emptyContact)
      setEditingId(null)
      setMessage(
        wasEditing
          ? 'Kontakti u ndryshua me sukses.'
          : 'Kontakti u regjistrua me sukses.'
      )
      setMessageType('success')

      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  const deleteContact = async (id) => {
    if (!window.confirm('A dëshironi ta fshini këtë kontakt?')) return

    try {
      const response = await fetch(`${API_URL}/api/Contacts/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Fshirja e kontaktit dështoi.')
      }

      setMessage('Kontakti u fshi me sukses.')
      setMessageType('success')
      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    }
  }

  // Aktivitetet

  const openNewActivity = () => {
    setActivity(emptyActivity)
    setEditingId(null)
    setMessage('')
    setShowForm(true)
  }

  const openEditActivity = (item) => {
    setActivity({
      title: item.title || '',
      description: item.description || '',
      type: item.type || 'Task',
      status: item.status || 'Pending',
      dueDate: item.dueDate ? item.dueDate.slice(0, 10) : '',
      businessId: item.businessId?.toString() || ''
    })

    setEditingId(item.id)
    setMessage('')
    setShowForm(true)
  }

  const saveActivity = async (event) => {
    event.preventDefault()

    if (!activity.title.trim() || !activity.dueDate) {
      setMessage('Ju lutem plotësoni titullin dhe afatin.')
      setMessageType('error')
      return
    }

    setSaving(true)
    setMessage('')

    const data = {
      ...activity,
      businessId: activity.businessId
        ? Number(activity.businessId)
        : null,
      dueDate: activity.dueDate
    }

    const url = editingId
      ? `${API_URL}/api/Activities/${editingId}`
      : `${API_URL}/api/Activities`

    if (editingId) {
      data.id = editingId
    }

    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Ruajtja e aktivitetit dështoi.')
      }

      const wasEditing = editingId !== null

      setShowForm(false)
      setActivity(emptyActivity)
      setEditingId(null)
      setMessage(
        wasEditing
          ? 'Aktiviteti u ndryshua me sukses.'
          : 'Aktiviteti u regjistrua me sukses.'
      )
      setMessageType('success')

      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  const deleteActivity = async (id) => {
    if (!window.confirm('A dëshironi ta fshini këtë aktivitet?')) return

    try {
      const response = await fetch(`${API_URL}/api/Activities/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Fshirja e aktivitetit dështoi.')
      }

      setMessage('Aktiviteti u fshi me sukses.')
      setMessageType('success')
      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    }
  }

  // Grantet

  const openNewGrant = () => {
    setGrant(emptyGrant)
    setEditingId(null)
    setMessage('')
    setShowForm(true)
  }

  const openEditGrant = (item) => {
    setGrant({
      title: item.title || '',
      fundingOrganization: item.fundingOrganization || '',
      description: item.description || '',
      amount: item.amount?.toString() || '',
      applicationDeadline: item.applicationDeadline
        ? item.applicationDeadline.slice(0, 10)
        : '',
      status: item.status || 'Open'
    })

    setEditingId(item.id)
    setMessage('')
    setShowForm(true)
  }

  const saveGrant = async (event) => {
    event.preventDefault()

    if (!grant.title.trim()) {
      setMessage('Ju lutem shkruani titullin e grantit.')
      setMessageType('error')
      return
    }

    setSaving(true)
    setMessage('')

    const data = {
      ...grant,
      amount: Number(grant.amount || 0),
      applicationDeadline: grant.applicationDeadline || null
    }

    const url = editingId
      ? `${API_URL}/api/Grants/${editingId}`
      : `${API_URL}/api/Grants`

    if (editingId) {
      data.id = editingId
    }

    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Ruajtja e grantit dështoi.')
      }

      const wasEditing = editingId !== null

      setShowForm(false)
      setGrant(emptyGrant)
      setEditingId(null)
      setMessage(
        wasEditing
          ? 'Granti u ndryshua me sukses.'
          : 'Granti u regjistrua me sukses.'
      )
      setMessageType('success')

      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  const deleteGrant = async (id) => {
    if (!window.confirm('A dëshironi ta fshini këtë grant?')) return

    try {
      const response = await fetch(`${API_URL}/api/Grants/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Fshirja e grantit dështoi.')
      }

      setMessage('Granti u fshi me sukses.')
      setMessageType('success')
      await loadData()
    } catch (err) {
      setMessage(err.message)
      setMessageType('error')
    }
  }

  return (
    <main className="dashboard-content">
      <header className="page-header">
        <div>
          <p className="breadcrumb">Punëtoria / {config.title}</p>
          <h1>{config.title}</h1>
          <p className="page-description">{config.subtitle}</p>
        </div>

        {(isBusinesses || isContacts || isActivities || isGrants) && (
          <button
            className="primary-button"
            type="button"
            onClick={
              isBusinesses
                ? openNewForm
                : isContacts
                  ? openNewContact
                  : isActivities
                    ? openNewActivity
                    : openNewGrant
            }
          >
            + Shto {
              isBusinesses
                ? 'biznes'
                : isContacts
                  ? 'kontakt'
                  : isActivities
                    ? 'aktivitet'
                    : 'grant'
            }
          </button>
        )}
      </header>

      {message && (
        <div className={`form-message ${messageType}`}>
          {message}
        </div>
      )}

      {/* Formulari i bizneseve */}

      {showForm && isBusinesses && (
        <section className="panel" style={{ marginBottom: '18px' }}>
          <div className="panel-heading">
            <div>
              <h3>
                {editingId ? 'Ndrysho biznesin' : 'Regjistro biznes të ri'}
              </h3>
              <p>Plotësoni të dhënat e biznesit.</p>
            </div>
          </div>

          <form className="business-form" onSubmit={saveBusiness}>
            <div className="form-group">
              <label>Emri i biznesit *</label>
              <input
                required
                value={business.name}
                onChange={e => setBusiness({
                  ...business,
                  name: e.target.value
                })}
                placeholder="Emri i biznesit"
              />
            </div>

            <div className="form-group">
              <label>Numri fiskal</label>
              <input
                value={business.fiscalNumber}
                onChange={e => setBusiness({
                  ...business,
                  fiscalNumber: e.target.value
                })}
                placeholder="Numri fiskal"
              />
            </div>

            <div className="form-group">
              <label>Komuna</label>
              <input
                value={business.municipality}
                onChange={e => setBusiness({
                  ...business,
                  municipality: e.target.value
                })}
                placeholder="Komuna"
              />
            </div>

            <div className="form-group">
              <label>Sektori</label>
              <input
                value={business.sector}
                onChange={e => setBusiness({
                  ...business,
                  sector: e.target.value
                })}
                placeholder="Sektori"
              />
            </div>

            <div className="form-group">
              <label>Statusi</label>
              <select
                value={business.status}
                onChange={e => setBusiness({
                  ...business,
                  status: e.target.value
                })}
              >
                <option value="Potential">Potencial</option>
                <option value="Active">Aktiv</option>
                <option value="Inactive">Joaktiv</option>
              </select>
            </div>

            <div className="form-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => setShowForm(false)}
              >
                Anulo
              </button>

              <button
                className="primary-button"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Duke ruajtur...' : 'Ruaj biznesin'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Formulari i kontakteve */}

      {showForm && isContacts && (
        <section className="panel" style={{ marginBottom: '18px' }}>
          <div className="panel-heading">
            <div>
              <h3>
                {editingId ? 'Ndrysho kontaktin' : 'Regjistro kontakt të ri'}
              </h3>
              <p>Plotësoni të dhënat e kontaktit.</p>
            </div>
          </div>

          <form className="business-form" onSubmit={saveContact}>
            <div className="form-group">
              <label>Emri *</label>
              <input
                required
                value={contact.firstName}
                onChange={e => setContact({
                  ...contact,
                  firstName: e.target.value
                })}
                placeholder="Emri"
              />
            </div>

            <div className="form-group">
              <label>Mbiemri *</label>
              <input
                required
                value={contact.lastName}
                onChange={e => setContact({
                  ...contact,
                  lastName: e.target.value
                })}
                placeholder="Mbiemri"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={contact.email}
                onChange={e => setContact({
                  ...contact,
                  email: e.target.value
                })}
                placeholder="email@example.com"
              />
            </div>

            <div className="form-group">
              <label>Telefoni</label>
              <input
                value={contact.phone}
                onChange={e => setContact({
                  ...contact,
                  phone: e.target.value
                })}
                placeholder="Numri i telefonit"
              />
            </div>

            <div className="form-group">
              <label>Pozita</label>
              <input
                value={contact.position}
                onChange={e => setContact({
                  ...contact,
                  position: e.target.value
                })}
                placeholder="Pozita në biznes"
              />
            </div>

            <div className="form-group">
              <label>Biznesi *</label>
              <select
                required
                value={contact.businessId}
                onChange={e => setContact({
                  ...contact,
                  businessId: e.target.value
                })}
              >
                <option value="">Zgjidh biznesin</option>

                {businesses.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => setShowForm(false)}
              >
                Anulo
              </button>

              <button
                className="primary-button"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Duke ruajtur...' : 'Ruaj kontaktin'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Formulari i aktiviteteve */}

      {showForm && isActivities && (
        <section className="panel" style={{ marginBottom: '18px' }}>
          <div className="panel-heading">
            <div>
              <h3>
                {editingId ? 'Ndrysho aktivitetin' : 'Regjistro aktivitet të ri'}
              </h3>
              <p>Plotësoni të dhënat e aktivitetit.</p>
            </div>
          </div>

          <form className="business-form" onSubmit={saveActivity}>
            <div className="form-group">
              <label>Titulli *</label>
              <input
                required
                value={activity.title}
                onChange={e => setActivity({
                  ...activity,
                  title: e.target.value
                })}
                placeholder="Titulli i aktivitetit"
              />
            </div>

            <div className="form-group">
              <label>Lloji</label>
              <select
                value={activity.type}
                onChange={e => setActivity({
                  ...activity,
                  type: e.target.value
                })}
              >
                <option value="Task">Detyrë</option>
                <option value="Call">Telefonatë</option>
                <option value="Meeting">Takim</option>
              </select>
            </div>

            <div className="form-group">
              <label>Statusi</label>
              <select
                value={activity.status}
                onChange={e => setActivity({
                  ...activity,
                  status: e.target.value
                })}
              >
                <option value="Pending">Në pritje</option>
                <option value="Completed">E përfunduar</option>
              </select>
            </div>

            <div className="form-group">
              <label>Afati *</label>
              <input
                type="date"
                required
                value={activity.dueDate}
                onChange={e => setActivity({
                  ...activity,
                  dueDate: e.target.value
                })}
              />
            </div>

            <div className="form-group">
              <label>Biznesi</label>
              <select
                value={activity.businessId}
                onChange={e => setActivity({
                  ...activity,
                  businessId: e.target.value
                })}
              >
                <option value="">Pa biznes të lidhur</option>

                {businesses.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Përshkrimi</label>
              <input
                value={activity.description}
                onChange={e => setActivity({
                  ...activity,
                  description: e.target.value
                })}
                placeholder="Përshkrimi i aktivitetit"
              />
            </div>

            <div className="form-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => setShowForm(false)}
              >
                Anulo
              </button>

              <button
                className="primary-button"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Duke ruajtur...' : 'Ruaj aktivitetin'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Formulari i granteve */}

      {showForm && isGrants && (
        <section className="panel" style={{ marginBottom: '18px' }}>
          <div className="panel-heading">
            <div>
              <h3>
                {editingId ? 'Ndrysho grantin' : 'Regjistro grant të ri'}
              </h3>
              <p>Plotësoni të dhënat e grantit.</p>
            </div>
          </div>

          <form className="business-form" onSubmit={saveGrant}>
            <div className="form-group">
              <label>Titulli i grantit *</label>
              <input
                required
                value={grant.title}
                onChange={e => setGrant({
                  ...grant,
                  title: e.target.value
                })}
                placeholder="Titulli i grantit"
              />
            </div>

            <div className="form-group">
              <label>Organizata financuese</label>
              <input
                value={grant.fundingOrganization}
                onChange={e => setGrant({
                  ...grant,
                  fundingOrganization: e.target.value
                })}
                placeholder="Emri i organizatës"
              />
            </div>

            <div className="form-group">
              <label>Shuma (€)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={grant.amount}
                onChange={e => setGrant({
                  ...grant,
                  amount: e.target.value
                })}
                placeholder="Shuma e grantit"
              />
            </div>

            <div className="form-group">
              <label>Afati i aplikimit</label>
              <input
                type="date"
                value={grant.applicationDeadline}
                onChange={e => setGrant({
                  ...grant,
                  applicationDeadline: e.target.value
                })}
              />
            </div>

            <div className="form-group">
              <label>Statusi</label>
              <select
                value={grant.status}
                onChange={e => setGrant({
                  ...grant,
                  status: e.target.value
                })}
              >
                <option value="Open">I hapur</option>
                <option value="Closed">I mbyllur</option>
                <option value="Pending">Në pritje</option>
              </select>
            </div>

            <div className="form-group">
              <label>Përshkrimi</label>
              <input
                value={grant.description}
                onChange={e => setGrant({
                  ...grant,
                  description: e.target.value
                })}
                placeholder="Përshkrimi i grantit"
              />
            </div>

            <div className="form-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => setShowForm(false)}
              >
                Anulo
              </button>

              <button
                className="primary-button"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Duke ruajtur...' : 'Ruaj grantin'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tabela e të dhënave */}

      <section className="panel data-panel">
        <div className="panel-heading">
          <div>
            <h3>{config.title}</h3>
            <p>
              {filtered.length}{' '}
              {filtered.length === 1 ? 'rekord' : 'rekorde'}
            </p>
          </div>

          <input
            className="search-input"
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Kërko..."
          />
        </div>

        {loading && (
          <div className="empty-state">
            <strong>Po ngarkohen të dhënat...</strong>
          </div>
        )}

        {error && (
          <div className="empty-state error-state">
            <strong>Të dhënat nuk u ngarkuan</strong>
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && (
          <div className="table-wrap">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <strong>Nuk u gjetën të dhëna</strong>
                <span>
                  Mund të shtoni një rekord të ri.
                </span>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    {columns.map(column => (
                      <th key={column}>
                        {columnLabels[column] ?? column}
                      </th>
                    ))}

                    <th>Veprimet</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map(row => (
                    <tr key={row.id}>
                      {columns.map(column => (
                        <td key={column}>
                          {column === 'businessName'
                            ? row.business?.name ?? '—'
                            : formatValue(row[column])}
                        </td>
                      ))}

                      <td>
                        <div className="business-actions">
                          {isBusinesses && (
                            <>
                              <button
                                className="edit-button"
                                type="button"
                                onClick={() => openEditForm(row)}
                              >
                                Ndrysho
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteBusiness(row.id)}
                              >
                                Fshi
                              </button>
                            </>
                          )}

                          {isContacts && (
                            <>
                              <button
                                className="edit-button"
                                type="button"
                                onClick={() => openEditContact(row)}
                              >
                                Ndrysho
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteContact(row.id)}
                              >
                                Fshi
                              </button>
                            </>
                          )}

                          {isActivities && (
                            <>
                              <button
                                className="edit-button"
                                type="button"
                                onClick={() => openEditActivity(row)}
                              >
                                Ndrysho
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteActivity(row.id)}
                              >
                                Fshi
                              </button>
                            </>
                          )}

                          {isGrants && (
                            <>
                              <button
                                className="edit-button"
                                type="button"
                                onClick={() => openEditGrant(row)}
                              >
                                Ndrysho
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteGrant(row.id)}
                              >
                                Fshi
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      {activePage === 'Dashboard'
        ? <Dashboard />
        : <DataTable name={activePage} />}
    </div>
  )
}

export default App
