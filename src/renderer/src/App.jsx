import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { AddHostModal } from './components/AddHostModal';
import { Dashboard } from './components/Dashboard';
import { ImagesView } from './components/ImagesView';
import { VolumesView } from './components/VolumesView';
import { NetworksView } from './components/NetworksView';
import { useHostStore, useConnectionStore } from './store/hostStore';
import { Server } from 'lucide-react';
import './assets/base.css';

function App() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { addHost } = useHostStore();
    const { activeHostId, activeView } = useConnectionStore();

    const renderContent = () => {
        if (!activeHostId) {
            return (
                <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginTop: '8rem' }}>
                    <div style={{
                        width: '80px', height: '80px', background: 'var(--bg-secondary)', borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto'
                    }}>
                        <Server size={40} color="var(--text-secondary)" />
                    </div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Drydock Remote Manager</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Select a host from the sidebar or add a new one to get started.</p>
                </div>
            );
        }

        switch (activeView) {
            case 'images': return <ImagesView />;
            case 'volumes': return <VolumesView />;
            case 'networks': return <NetworksView />;
            default: return <Dashboard />;
        }
    };

    return (
        <div style={{ display: 'flex', height: '100%' }}>
            <Sidebar onAddHost={() => setIsModalOpen(true)} />

            <main style={{ flex: 1, background: 'var(--bg-primary)', overflowY: 'auto' }}>
                {renderContent()}
            </main>

            <AddHostModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={addHost}
            />
        </div>
    );
}

export default App;
