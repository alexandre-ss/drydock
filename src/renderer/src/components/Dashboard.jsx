import React, { useEffect } from 'react';
import { useConnectionStore, useHostStore } from '../store/hostStore';
import { Terminal, Activity, AlertCircle } from 'lucide-react';

export function Dashboard() {
    const { activeHostId, status, setStatus, setError, error } = useConnectionStore();
    const { hosts } = useHostStore();

    const host = hosts.find(h => h.id === activeHostId);

    useEffect(() => {
        if (!host) return;

        const connect = async () => {
            setStatus('connecting');
            try {
                console.log('Connecting to', host.ip);
                // In a real app we would not send password back and forth blindly like this without encryption
                // But for this local-only MVP we pass the config to the main process
                const result = await window.api.connectSSH({
                    host: host.ip,
                    port: parseInt(host.port),
                    username: host.username,
                    password: host.password || undefined,
                    privateKeyPath: host.privateKey || undefined
                });

                console.log('Connection result:', result);
                setStatus('connected');
            } catch (err) {
                console.error('Connection failed:', err);
                setError(err.message || 'Failed to connect');
            }
        };

        connect();

        return () => {
            // Cleanup / disconnect if needed
        };
    }, [host, setStatus, setError]);

    if (!host) return null;

    return (
        <div style={{ padding: '2rem' }}>
            <header style={{ marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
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
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                    <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Terminal size={18} /> Docker Info
                        </h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Connected successfully. Docker integration pending implementation.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
