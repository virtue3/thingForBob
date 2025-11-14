import { useEffect, useState, type FormEvent } from 'react';

type Health = {
  status: string;
};

type User = {
  id: number;
  name: string;
  email: string;
};

function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // health check
    fetch('/api/health')
      .then((res) => res.json())
      .then(setHealth)
      .catch((err) => console.error('Health error', err));

    // load users
    fetch('/api/users')
      .then((res) => res.json())
      .then(setUsers)
      .catch((err) => console.error('Users error', err));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !email) {
      setError('Name and email are required');
      return;
    }

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Unknown error');
        return;
      }

      setUsers((prev) => [...prev, data as User]);
      setName('');
      setEmail('');
    } catch (err) {
      console.error('Create user error', err);
      setError('Network error');
    }
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>Vite + Node + Postgres (TypeScript)</h1>

      <section>
        <h2>Health</h2>
        <pre>{JSON.stringify(health, null, 2)}</pre>
      </section>

      <section>
        <h2>Create user</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </section>

      <section>
        <h2>Users</h2>
        <ul>
          {users.map((u) => (
            <li key={u.id}>
              {u.name} – {u.email}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default App;
