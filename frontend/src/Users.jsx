import { useState, useEffect } from "react"

function Users({ user }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    password: "",
  })
  const [creatingUser, setCreatingUser] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/users", {
        credentials: "include",
      })

      if (!response.ok) {
        setError("Failed to fetch users")
        setLoading(false)
        return
      }

      const data = await response.json()
      setUsers(data.users || [])
    } catch (err) {
      setError("An error occurred")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleAdmin = async (userId, currentAdmin) => {
    try {
      const response = await fetch(`http://localhost:3000/api/users/${userId}/admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isAdmin: !currentAdmin }),
      })

      if (!response.ok) {
        const data = await response.json()
        alert(data.error || "Failed to update user")
        return
      }

      fetchUsers()
    } catch (err) {
      console.error(err)
      alert("An error occurred")
    }
  }

  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
        method: "DELETE",
        credentials: "include",
      })

      if (!response.ok) {
        const data = await response.json()
        alert(data.error || "Failed to delete user")
        return
      }

      fetchUsers()
    } catch (err) {
      console.error(err)
      alert("An error occurred")
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    setCreatingUser(true)

    try {
      const response = await fetch("http://localhost:3000/api/users/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        alert(data.error || "Failed to create user")
        setCreatingUser(false)
        return
      }

      alert("User created successfully!")
      setFormData({ fname: "", lname: "", email: "", password: "" })
      fetchUsers()
    } catch (err) {
      console.error(err)
      alert("An error occurred")
      setCreatingUser(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  if (loading) return <div className="text-center mt-5">Loading users...</div>

  return (
    <div className="container mt-5">
      <h1>Users Management</h1>

      {/* Create User Form */}
      {user.isAdmin && (
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title">Create New User</h5>
            <form onSubmit={handleCreateUser}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="First Name"
                    name="fname"
                    value={formData.fname}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Last Name"
                    name="lname"
                    value={formData.lname}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={creatingUser}>
                {creatingUser ? "Creating..." : "Create User"}
              </button>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Users Table */}
      <h2 className="mt-4">All Users</h2>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>
                {u.fname} {u.lname}
              </td>
              <td>{u.email}</td>
              <td>
                <span
                  className={`badge ${u.isOwner ? "bg-danger" : u.isAdmin ? "bg-warning" : "bg-secondary"}`}
                >
                  {u.isOwner ? "Owner" : u.isAdmin ? "Admin" : "User"}
                </span>
              </td>
              <td>
                {!u.isOwner && user.isAdmin && (
                  <>
                    <button
                      className={`btn btn-sm ${u.isAdmin ? "btn-danger" : "btn-success"}`}
                      onClick={() => toggleAdmin(u.id, u.isAdmin)}
                      title={u.isAdmin ? "Remove Admin" : "Make Admin"}
                    >
                      {u.isAdmin ? "Remove Admin" : "Make Admin"}
                    </button>
                    {u.id !== user.id && (
                      <button
                        className="btn btn-sm btn-outline-danger ms-2"
                        onClick={() => deleteUser(u.id)}
                        title="Delete User"
                      >
                        Delete
                      </button>
                    )}
                  </>
                )}
                {u.isOwner && <span className="text-muted">Owner - Cannot modify</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Users
