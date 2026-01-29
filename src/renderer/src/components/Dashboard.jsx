import React, { useEffect, useState } from 'react';
import { useConnectionStore, useHostStore } from '../store/hostStore';
import { DockerService } from '../services/dockerService';
import { Terminal, Activity, AlertCircle, Play, Square, RotateCw, RefreshCcw, Box } from 'lucide-react';

export function Dashboard() {
    const { activeHostId, status, setStatus, setError, error } = useConnectionStore();
    const { hosts } = useHostStore();
    const [containers, setContainers] = useState([]);
    const [loadingContainers, setLoadingContainers] = useState(false);

    const host = hosts.find(h => h.id === activeHostId);

    const fetchContainers = async () => {
        setLoadingContainers(true);
        try {
            const data = await DockerService.listContainers();
            setContainers(data);
        } catch (err) {
            console.error('Failed to fetch containers', err);
        } finally {
            setLoadingContainers(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            if (action === 'start') await DockerService.startContainer(id);
            if (action === 'stop') await DockerService.stopContainer(id);
            if (action === 'restart') await DockerService.restartContainer(id);
            fetchContainers();
        } catch (err) {
            console.error(`Failed to ${action} container`, err);
            // Optionally set functionality error state here
        }
    };

    useEffect(() => {
        if (!host) return;

        const connect = async () => {
            setStatus('connecting');
            try {
                console.log('Connecting to', host.ip);
                await window.api.connectSSH({
                    host: host.ip,
                    port: parseInt(host.port),
                    username: host.username,
                    password: host.password || undefined,
                    privateKeyPath: host.privateKey || undefined
                });

                setStatus('connected');
                fetchContainers();
            } catch (err) {
                console.error('Connection failed:', err);
                setError(err.message || 'Failed to connect');
                setStatus('error');
            }
        };

        // Only connect if we aren't already connected or if the host changed
        // For MVP, we'll re-connect on mount to ensure fresh session
        connect();

        return () => {
            window.api.disconnectSSH();
        };
    }, [host, setStatus, setError]);

    if (!host) return null;

    return (
        <div style={{ padding: '2rem' }}>
            <header style={{ marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>{host.name}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                        <span style={{
                            display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
                            background: status === 'connected' ? 'var(--success)' : status === 'connecting' ? 'yellow' : 'var(--error)'
                        }}></span>
                        <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                        <span>•</span>
                        <span>{host.username}@{host.ip}:{host.port}</span>
                    </div>
                </div>
                {status === 'connected' && (
                    <button
                        onClick={fetchContainers}
                        disabled={loadingContainers}
                        style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <RefreshCcw size={16} className={loadingContainers ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                )}
            </header>

            {status === 'connecting' && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '400px', gap: '1rem' }}>
                    <Activity className="animate-pulse" size={48} color="var(--accent-primary)" />
                    <p>Establishing secure connection...</p>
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
                <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Box size={18} /> Containers ({containers.length})
                    </h3>

                    {containers.length === 0 && !loadingContainers ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
                            No containers found.
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1rem' }}>
                            {containers.map(container => (
                                <div key={container.id} style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                        <div>
                                            <h4 style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{container.name}</h4>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{container.image}</div>
                                        </div>
                                        <div style={{
                                            padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
                                            background: container.status.includes('Up') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                            color: container.status.includes('Up') ? '#4ade80' : '#f87171'
                                        }}>
                                            {container.status}
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                        <button
                                            onClick={() => handleAction(container.id, 'start')}
                                            title="Start"
                                            style={{ flex: 1, padding: '0.5rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '4px', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}
                                        >
                                            <Play size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleAction(container.id, 'stop')}
                                            title="Stop"
                                            style={{ flex: 1, padding: '0.5rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '4px', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}
                                        >
                                            <Square size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleAction(container.id, 'restart')}
                                            title="Restart"
                                            style={{ flex: 1, padding: '0.5rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '4px', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}
                                        >
                                            <RotateCw size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
