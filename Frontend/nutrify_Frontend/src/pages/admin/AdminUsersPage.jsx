import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { getAllUsers } from '../../services/authService';
import '../AppPages.css';

const PAGE_SIZE = 10;
const NAME_COLLATOR = new Intl.Collator(undefined, { sensitivity: 'base' });

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const loadUsers = useCallback(() => {
    setIsLoading(true);
    setError('');
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    getAllUsers()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load users.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesQuery =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return NAME_COLLATOR.compare(a.name || '', b.name || '');
      if (sortBy === 'age-asc') return (a.age || 0) - (b.age || 0);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [users, search, roleFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">User Management</h1>
          <p className="page-head__subtitle">
            Search, filter, and inspect registered Nutrify accounts ({users.length} total).
          </p>
        </div>

        <button
          type="button"
          className="page-btn page-btn--secondary"
          onClick={loadUsers}
        >
          <RefreshCw size={15} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="foods-toolbar">
        <div className="foods-search">
          <input
            type="search"
            className="foods-search__input"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Search users"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by role">
          {['all', 'user', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              className={`filter-pill${roleFilter === r ? ' filter-pill--active' : ''}`}
              onClick={() => {
                setRoleFilter(r);
                setPage(1);
              }}
              style={{ textTransform: 'capitalize' }}
            >
              {r === 'all' ? 'All Roles' : r}
            </button>
          ))}
        </div>

        <select
          className="foods-sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort users"
        >
          <option value="newest">Sort: Newest</option>
          <option value="name-asc">Sort: Name (A–Z)</option>
          <option value="age-asc">Sort: Age (Low → High)</option>
        </select>
      </div>

      <section className="panel">
        {isLoading ? (
          <div className="state-box">
            <p className="state-box__title">Loading users...</p>
          </div>
        ) : error ? (
          <div className="state-box state-box--error" role="alert">
            <p className="state-box__title">Unable to load users</p>
            <p className="state-box__desc">{error}</p>
            <button type="button" className="page-btn" onClick={loadUsers}>
              Retry
            </button>
          </div>
        ) : pagedUsers.length === 0 ? (
          <div className="state-box">
            <p className="state-box__title">No matching users found</p>
          </div>
        ) : (
          <>
            <div className="users-table-wrap">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Height</th>
                    <th>Weight</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedUsers.map((u) => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>{u.age}</td>
                      <td>{u.height} cm</td>
                      <td>{u.weight} kg</td>
                      <td>
                        <span className="macro-chip">{u.role}</span>
                      </td>
                      <td>
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString()
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="table-pagination">
                <span className="table-pagination__info">
                  Page {currentPage} of {totalPages} ({filteredUsers.length} results)
                </span>
                <div className="table-pagination__btns">
                  <button
                    type="button"
                    className="icon-btn"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default AdminUsersPage;
