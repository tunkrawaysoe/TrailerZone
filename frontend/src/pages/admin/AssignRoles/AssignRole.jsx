import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { fetchUsers, getUsers } from "../../../redux/userSlice";
import { getAccessToken } from "../../../redux/authSlice";
import { roleDescriptions } from "../../../lib/util";
import api from "../../../lib/axios";
import "./AssignRole.css";

const AssignRole = () => {
  const accessToken = useSelector(getAccessToken);
  const users = useSelector(getUsers);
  const dispatch = useDispatch();

  const [roles, setRoles] = useState([]);
  const [userId, setUserId] = useState("");
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!accessToken) return;

    dispatch(fetchUsers());

    async function fetchRoles() {
      try {
        const response = await api.get("/admin/roles", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        setRoles(response.data);
      } catch (error) {
        console.error(error.response?.data?.message || error.message);
      }
    }

    fetchRoles();
  }, [accessToken, dispatch]);

  const handleUserChange = async (e) => {
    const id = e.target.value;

    setUserId(id);
    setSelectedRoles([]);

    if (!id) return;

    try {
      const response = await api.get(`/admin/users/${id}/roles`);

      setSelectedRoles(response.data.map((role) => role.id));
    } catch (error) {
      console.error(error.response?.data?.message || error.message);
    }
  };

  const handleRoleChange = (roleId) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      alert("Please select a user.");
      return;
    }

    if (selectedRoles.length === 0) {
      alert("Please select at least one role.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.patch(`/admin/users/${userId}/roles`, {
        roleIds: selectedRoles,
      });

      alert(response.data.message);
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="assign-role-page">
      <div className="assign-role-container">
        <div className="assign-role-header">
          <h1>Assign Roles</h1>
          <p>Manage user permissions and access levels.</p>
        </div>

        <form className="assign-role-form" onSubmit={handleSubmit}>
          <div className="assign-role-user">
            <label htmlFor="user">Select User</label>

            <select id="user" value={userId} onChange={handleUserChange}>
              <option value="">Choose a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.username} - {user.email}
                </option>
              ))}
            </select>
          </div>

          <div className="assign-role-section">
            <h2>Available Roles</h2>

            <div className="assign-role-list">
              {roles.map((role) => (
                <label key={role.id} className="assign-role-item">
                  <div className="assign-role-item-info">
                    <p>{role.name}</p>
                    <span>
                      <span>
                        {roleDescriptions[role.name] ||
                          "No description available"}
                      </span>
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(role.id)}
                    onChange={() => handleRoleChange(role.id)}
                    disabled={!userId}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="assign-role-selected">
            <p>Selected roles: {selectedRoles.length}</p>

            <div className="assign-role-badges">
              {roles
                .filter((role) => selectedRoles.includes(role.id))
                .map((role) => (
                  <span key={role.id} className="assign-role-badge">
                    {role.name}
                  </span>
                ))}
            </div>
          </div>

          <button
            type="submit"
            className="assign-role-submit"
            disabled={loading || !userId || selectedRoles.length === 0}
          >
            {loading ? "Assigning..." : "Assign Roles"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AssignRole;
