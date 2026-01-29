import React, { useState } from 'react';
import { X, Save } from 'lucide-react';

export function AddHostModal({ isOpen, onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: '',
        ip: '',
        port: '22',
        username: '',
        authType: 'password', // or 'key'
        password: '',
        privateKey: ''
    });

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        onClose();
        setFormData({ name: '', ip: '', port: '22', username: '', authType: 'password', password: '', privateKey: '' });
    };

    return (
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(4px)',
            zIndex: 50
        }}>
            <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                width: '450px',
                padding: '1.5rem',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Connect New Host</h2>
                    <button onClick={onClose}><X size={20} color="var(--text-secondary)" /></button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Friendly Name</label>
                        <input
                            style={{ width: '100%' }}
                            placeholder="e.g. Production Server"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>IP Address / Hostname</label>
                            <input
                                style={{ width: '100%' }}
                                placeholder="192.168.1.10"
                                value={formData.ip}
                                onChange={e => setFormData({ ...formData, ip: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Port</label>
                            <input
                                style={{ width: '100%' }}
                                value={formData.port}
                                onChange={e => setFormData({ ...formData, port: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Username</label>
                        <input
                            style={{ width: '100%' }}
                            placeholder="root"
                            value={formData.username}
                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Authentication</label>
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem' }}>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, authType: 'password' })}
                                style={{
                                    flex: 1, padding: '0.5rem', borderRadius: '6px',
                                    background: formData.authType === 'password' ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                                    color: formData.authType === 'password' ? 'white' : 'var(--text-secondary)'
                                }}
                            >Password</button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, authType: 'key' })}
                                style={{
                                    flex: 1, padding: '0.5rem', borderRadius: '6px',
                                    background: formData.authType === 'key' ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                                    color: formData.authType === 'key' ? 'white' : 'var(--text-secondary)'
                                }}
                            >Private Key</button>
                        </div>

                        {formData.authType === 'password' ? (
                            <input
                                type="password"
                                style={{ width: '100%' }}
                                placeholder="Password"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                        ) : (
                            <input
                                style={{ width: '100%' }}
                                placeholder="/path/to/private/key"
                                value={formData.privateKey}
                                onChange={e => setFormData({ ...formData, privateKey: e.target.value })}
                            />
                        )}
                    </div>

                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{ padding: '0.5rem 1rem', background: 'transparent', color: 'var(--text-secondary)' }}
                        >Cancel</button>
                        <button
                            type="submit"
                            style={{
                                padding: '0.5rem 1rem',
                                background: 'var(--accent-primary)',
                                color: 'white',
                                borderRadius: '6px',
                                display: 'flex', alignItems: 'center', gap: '0.5rem'
                            }}
                        >
                            <Save size={16} /> Save & Connect
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
