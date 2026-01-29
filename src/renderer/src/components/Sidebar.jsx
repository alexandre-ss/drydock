import React, { useState } from 'react';
import { Activity, Server, Plus, Trash2, Box, Disc, HardDrive, Globe } from 'lucide-react';
import { useHostStore, useConnectionStore } from '../store/hostStore';
import clsx from 'clsx';

export function Sidebar({ onAddHost }) {
    const { hosts, removeHost } = useHostStore();
    const { activeHostId, setActiveHost, status } = useConnectionStore();

    return (
        <aside className="w-[250px] bg-secondary border-r border-border p-4 flex flex-col h-full"
            style={{ width: '250px', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)', padding: '1rem', display: 'flex', flexDirection: 'column' }}>

            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '32px', height: '32px', background: 'var(--accent-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Activity size={20} color="white" />
                </div>
                <h1 style={{ fontWeight: 700, fontSize: '1.25rem' }}>Drydock</h1>
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
                <h3 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600 }}>Hosts</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {hosts.map(host => (
                        <div key={host.id}>
                            <div
                                onClick={() => setActiveHost(host.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.5rem',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    background: activeHostId === host.id ? 'var(--bg-tertiary)' : 'transparent',
                                    border: activeHostId === host.id ? '1px solid var(--border-color)' : '1px solid transparent',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Server size={18} color={activeHostId === host.id ? 'var(--accent-primary)' : 'var(--text-secondary)'} />
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <p style={{ fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{host.name}</p>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{host.ip}</p>
                                </div>
                                <button
                                    onClick={(e) => { e.stopPropagation(); removeHost(host.id); }}
                                    style={{ opacity: 0.5, padding: '4px' }}
                                    className="hover:opacity-100"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>

                            {activeHostId === host.id && (
                                <div style={{ marginLeft: '1rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '0.5rem' }}>
                                    <NavButton icon={<Box size={14} />} label="Containers" active={activeView === 'containers'} onClick={() => setActiveView('containers')} />
                                    <NavButton icon={<Disc size={14} />} label="Images" active={activeView === 'images'} onClick={() => setActiveView('images')} />
                                    <NavButton icon={<HardDrive size={14} />} label="Volumes" active={activeView === 'volumes'} onClick={() => setActiveView('volumes')} />
                                    <NavButton icon={<Globe size={14} />} label="Networks" active={activeView === 'networks'} onClick={() => setActiveView('networks')} />
                                </div>
                            )}
                        </div>
                    ))}

                    <button
                        onClick={onAddHost}
                        style={{
                            width: '100%',
                            padding: '0.5rem',
                            background: 'transparent',
                            border: '1px dashed var(--border-color)',
                            borderRadius: '6px',
                            color: 'var(--text-secondary)',
                            fontSize: '0.875rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            marginTop: '0.5rem'
                        }}
                    >
                        <Plus size={16} /> Add Host
                    </button>
                </div>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    v1.0.0
                </div>
            </div>
        </aside>
    );
}

function NavButton({ icon, label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.25rem 0.5rem',
                fontSize: '0.8rem',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                background: active ? 'var(--bg-primary)' : 'transparent',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                textAlign: 'left',
                width: '100%'
            }}
            onMouseEnter={(e) => { if (!active) e.currentTarget.style.color = 'var(--text-primary)' }}
            onMouseLeave={(e) => { if (!active) e.currentTarget.style.color = 'var(--text-secondary)' }}
        >
            {icon} {label}
        </button>
    );
}
