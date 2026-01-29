import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'

export const useHostStore = create(
    persist(
        (set) => ({
            hosts: [],
            addHost: (host) => set((state) => ({
                hosts: [...state.hosts, { ...host, id: uuidv4(), createdAt: new Date().toISOString() }]
            })),
            removeHost: (id) => set((state) => ({
                hosts: state.hosts.filter((h) => h.id !== id)
            })),
            updateHost: (id, data) => set((state) => ({
                hosts: state.hosts.map((h) => h.id === id ? { ...h, ...data } : h)
            })),
        }),
        {
            name: 'drydock-hosts-storage',
        }
    )
)

export const useConnectionStore = create((set) => ({
    activeHostId: null,
    activeView: 'containers',
    status: 'disconnected', // disconnected, connecting, connected, error
    error: null,
    setActiveHost: (id) => set({ activeHostId: id, activeView: 'containers' }),
    setActiveView: (view) => set({ activeView: view }),
    setStatus: (status) => set({ status }),
    setError: (error) => set({ error, status: 'error' }),
    reset: () => set({ status: 'disconnected', error: null, activeHostId: null, activeView: 'containers' })
}))
