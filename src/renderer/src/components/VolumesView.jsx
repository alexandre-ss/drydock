
import React, { useEffect, useState } from 'react';
import { DockerService } from '../services/dockerService';
import { RefreshCcw, Trash2, Database } from 'lucide-react';

export function VolumesView() {
    const [volumes, setVolumes] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchVolumes = async () => {
        setLoading(true);
        try {
            const data = await DockerService.getVolumes();
            setVolumes(data);
        } catch (err) {
            console.error('Failed to fetch volumes', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVolumes();
    }, []);

    const handleDelete = async (name) => {
        if (!confirm('Are you sure you want to delete this volume?')) return;
        try {
            await window.api.execDockerCommand(`docker volume rm ${name}`);
            fetchVolumes();
        } catch (err) {
            alert('Failed to delete volume: ' + err.message);
        }
    };

    return (
        <div style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Database size={24} /> Volumes
                </h2>
                <button
                    onClick={fetchVolumes}
                    disabled={loading}
                    style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </header>

            <div style={{ background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)', overflow: 'hidden', flex: 1 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                        <tr>
                            <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Name</th>
                            <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Driver</th>
                            <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Mountpoint</th>
                            <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {volumes.map(vol => (
                            <tr key={vol.Name} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '1rem', fontSize: '0.9rem', fontWeight: 500 }}>{vol.Name}</td>
                                <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{vol.Driver}</td>
                                <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{vol.Mountpoint}</td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <button
                                        onClick={() => handleDelete(vol.Name)}
                                        style={{ padding: '4px', color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', opacity: 0.8 }}
                                        title="Remove Volume"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {volumes.length === 0 && !loading && (
                            <tr>
                                <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No volumes found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
