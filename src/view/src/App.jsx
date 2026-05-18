import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadLoading, setUploadLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const API_BASE_URL = 'http://localhost:5000/api/images'

  // Fetch all images
  const fetchImages = async () => {
    try {
      setLoading(true)
      const response = await fetch(API_BASE_URL)
      const data = await response.json()
      if (data.success) {
        setImages(data.data)
        setError('')
      } else {
        setError(data.message || 'Failed to fetch images')
      }
    } catch (err) {
      setError('Error connecting to server: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Load images on mount
  useEffect(() => {
    fetchImages()
  }, [])

  // Handle file upload
  const handleUpload = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const file = formData.get('image')
    const name = formData.get('name')

    if (!file || !name) {
      setError('Please provide both image and name')
      return
    }

    try {
      setUploadLoading(true)
      setError('')

      const uploadFormData = new FormData()
      uploadFormData.append('image', file)
      uploadFormData.append('name', name)

      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: uploadFormData
      })

      const data = await response.json()

      if (data.success) {
        setSuccess('Image uploaded successfully!')
        e.target.reset()
        fetchImages()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Upload failed')
      }
    } catch (err) {
      setError('Upload error: ' + err.message)
    } finally {
      setUploadLoading(false)
    }
  }

  // Handle delete
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (data.success) {
        setSuccess('Image deleted successfully!')
        fetchImages()
        setDeleteConfirm(null)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Delete failed')
      }
    } catch (err) {
      setError('Delete error: ' + err.message)
    }
  }

  // Handle update
  const handleUpdate = async (id) => {
    if (!editingName.trim()) {
      setError('Image name cannot be empty')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: editingName })
      })

      const data = await response.json()

      if (data.success) {
        setSuccess('Image updated successfully!')
        fetchImages()
        setEditingId(null)
        setEditingName('')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Update failed')
      }
    } catch (err) {
      setError('Update error: ' + err.message)
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📸 Image Gallery Manager</h1>
        <p>Upload, manage, and organize your images</p>
      </header>

      {/* Alert Messages */}
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <main className="app-main">
        {/* Upload Form */}
        <section className="upload-section">
          <h2>Upload New Image</h2>
          <form onSubmit={handleUpload} className="upload-form">
            <div className="form-group">
              <label htmlFor="name">Image Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter image name"
                required
                disabled={uploadLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="image">Select Image *</label>
              <input
                type="file"
                id="image"
                name="image"
                accept="image/*"
                required
                disabled={uploadLoading}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={uploadLoading}
            >
              {uploadLoading ? 'Uploading...' : 'Upload Image'}
            </button>
          </form>
        </section>

        {/* Images Gallery */}
        <section className="gallery-section">
          <h2>
            Image Gallery
            {!loading && images.length > 0 && <span className="badge">{images.length}</span>}
          </h2>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading images...</p>
            </div>
          ) : images.length === 0 ? (
            <div className="empty-state">
              <p>📷 No images yet. Upload your first image!</p>
            </div>
          ) : (
            <div className="images-grid">
              {images.map((image) => (
                <div key={image._id} className="image-card">
                  <div className="image-wrapper">
                    <img src={image.imageUrl} alt={image.name} />
                  </div>

                  {editingId === image._id ? (
                    <div className="edit-mode">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="edit-input"
                      />
                      <div className="edit-actions">
                        <button
                          onClick={() => handleUpdate(image._id)}
                          className="btn btn-small btn-success"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null)
                            setEditingName('')
                          }}
                          className="btn btn-small btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="image-info">
                        <h3>{image.name}</h3>
                        <p className="image-date">
                          {new Date(image.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="image-actions">
                        <button
                          onClick={() => {
                            setEditingId(image._id)
                            setEditingName(image.name)
                          }}
                          className="btn btn-small btn-edit"
                          title="Edit name"
                        >
                          ✎ Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(image._id)}
                          className="btn btn-small btn-danger"
                          title="Delete image"
                        >
                          🗑 Delete
                        </button>
                      </div>

                      {/* Delete Confirmation */}
                      {deleteConfirm === image._id && (
                        <div className="delete-confirm">
                          <p>Delete this image?</p>
                          <div className="confirm-actions">
                            <button
                              onClick={() => handleDelete(image._id)}
                              className="btn btn-small btn-danger"
                            >
                              Yes, Delete
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="btn btn-small btn-secondary"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
