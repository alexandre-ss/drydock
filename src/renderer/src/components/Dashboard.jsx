
import React, { useEffect, useState } from 'react';
import { useConnectionStore, useHostStore } from '../store/hostStore';
import { DockerService } from '../services/dockerService';
import { Terminal, Activity, AlertCircle, Play, Square, RotateCw, RefreshCcw, Box, FileText, X } from 'lucide-react';

export function Dashboard() {
    const { activeHostId, status, setStatus, setError, error } = useConnectionStore();
    const { hosts } = useHostStore();
    const [containers, setContainers] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(false);
    const [logsModal, setLogsModal] = useState({ open: false, containerId: null, content: '', title: '' });

    const host = hosts.find(h => h.id === activeHostId);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [containerList, statsData] = await Promise.all([
                DockerService.listContainers(),
                DockerService.getStats()
            ]);
            setContainers(containerList);
            setStats(statsData);
        } catch (err) {
            console.error('Failed to fetch data', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            if (action === 'start') await DockerService.startContainer(id);
            if (action === 'stop') await DockerService.stopContainer(id);
            if (action === 'restart') await DockerService.restartContainer(id);
            fetchData();
        } catch (err) {
            console.error(`Failed to ${action} container`, err);
        }
    };

    const handleViewLogs = async (container) => {
        setLogsModal({ open: true, containerId: container.id, content: 'Loading logs...', title: container.name });
        try {
            const logs = await DockerService.getLogs(container.id);
            setLogsModal({ open: true, containerId: container.id, content: logs || 'No logs available.', title: container.name });
        } catch (err) {
            setLogsModal(prev => ({ ...prev, content: 'Failed to fetch logs: ' + err.message }));
        }
    };

    useEffect(() => {
        if (!host) return;

        const connect = async () => {
            if (status === 'connected') {
                fetchData();
                return;
            }

            setStatus('connecting');
            try {
                await window.api.connectSSH({
                    host: host.ip,
                    port: parseInt(host.port),
                    username: host.username,
                    password: host.password || undefined,
                    privateKeyPath: host.privateKey || undefined
                });

                setStatus('connected');
                fetchData();
            } catch (err) {
                console.error('Connection failed:', err);
                setError(err.message || 'Failed to connect');
                setStatus('error');
            }
        };

        connect();

        return () => {
            // We don't auto disconnect here to allow quick switching
        };
    }, [host]);

    if (!host) return null;

    return (
        <div style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Box size={24} /> Containers
                </h2>
                <button
                    onClick={fetchData}
                    disabled={loading}
                    style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </header>

            {status === 'connecting' && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '400px', gap: '1rem' }}>
                    <Activity className="animate-pulse" size={48} color="var(--accent-primary)" />
                    <p>Connecting to {host.name}...</p>
                </div>
            )}

            {status === 'error' && (
                <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--error)', borderRadius: '8px', color: 'var(--error)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <AlertCircle size={20} />
                        <span style={{ fontWeight: 600 }}>Connection Failed</span>
                    </div>
                    <p>{error}</p>
                </div>
            )}

            {status === 'connected' && (
                <div style={{ background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)', overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ overflowX: 'auto', overflowY: 'auto', flex: 1 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                            <thead style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0 }}>
                                <tr>
                                    <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Name</th>
                                    <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Image</th>
                                    <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Status</th>
                                    <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Ports</th>
                                    <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>CPU / Mem</th>
                                    <th style={{ padding: '1rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {containers.map(c => {
                                    const s = stats[c.id] || { cpu: '--', memory: '--' };
                                    return (
                                        <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '1rem', fontWeight: 500 }}>{c.name}</td>
                                            <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{c.image}</td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600,
                                                    background: c.status.includes('Up') ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                    color: c.status.includes('Up') ? '#4ade80' : '#f87171',
                                                    border: `1px solid ${c.status.includes('Up') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                                                }}>
                                                    {c.state || (c.status.includes('Up') ? 'running' : 'exited')}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {c.ports}
                                            </td>
                                            <td style={{ padding: '1rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>
                                                <div style={{ color: 'var(--text-primary)' }}>{s.cpu}</div>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{s.memory}</div>
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                    <button onClick={() => handleViewLogs(c)} title="Logs" style={{ padding: '6px', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                                                        <FileText size={16} />
                                                    </button>
                                                    <button onClick={() => handleAction(c.id, 'start')} title="Start" style={{ padding: '6px', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', color: 'var(--success)' }}>
                                                        <Play size={16} />
                                                    </button>
                                                    <button onClick={() => handleAction(c.id, 'stop')} title="Stop" style={{ padding: '6px', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', color: 'var(--error)' }}>
                                                        <Square size={16} />
                                                    </button>
                                                    <button onClick={() => handleAction(c.id, 'restart')} title="Restart" style={{ padding: '6px', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', color: 'var(--accent-primary)' }}>
                                                        <RotateCw size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {containers.length === 0 && !loading && (
                                    <tr>
                                        <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                            No containers found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {logsModal.open && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div style={{ width: '80%', height: '80%', background: 'var(--bg-secondary)', borderRadius: '8px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}>
                        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Logs: {logsModal.title}</h3>
                            <button onClick={() => setLogsModal({ ...logsModal, open: false })} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={24} /></button>
                        </div>
                        <div style={{ flex: 1, padding: '1rem', background: '#0d1117', overflow: 'auto', fontFamily: 'monospace', fontSize: '0.9rem', color: '#e6edf3', whiteSpace: 'pre-wrap' }}>
                            {logsModal.content}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
