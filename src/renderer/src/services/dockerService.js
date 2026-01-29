
export const DockerService = {
    async listContainers() {
        try {
            // Use --no-trunc to get full IDs and names if needed, and json format for easy parsing
            const output = await window.api.execDockerCommand('docker ps -a --format "{{json .}}"');

            if (!output || !output.trim()) return [];

            // Output is Newline Delimited JSON
            const containers = output
                .trim()
                .split('\n')
                .map(line => {
                    try {
                        const raw = JSON.parse(line);
                        // Normalize keys to lowercase/camelCase if Docker returns different casing depending on version
                        // Standard keys: ID, Image, Command, CreatedAt, RunningFor, Ports, Status, Names
                        return {
                            id: raw.ID,
                            image: raw.Image,
                            name: raw.Names,
                            status: raw.Status,
                            state: raw.State, // running, exited, etc. usually exposed in newer docker versions or inferred
                            ports: raw.Ports,
                            created: raw.CreatedAt
                        };
                    } catch (e) {
                        console.warn('Failed to parse Docker output line:', line, e);
                        return null;
                    }
                })
                .filter(Boolean);

            return containers;
        } catch (error) {
            console.error('Failed to list containers:', error);
            throw error;
        }
    },

    async startContainer(id) {
        return window.api.execDockerCommand(`docker start ${id}`);
    },

    async stopContainer(id) {
        return window.api.execDockerCommand(`docker stop ${id}`);
    },

    async restartContainer(id) {
        return window.api.execDockerCommand(`docker restart ${id}`);
    },

    async getStats() {
        try {
            // docker stats --no-stream --format "{{json .}}"
            const output = await window.api.execDockerCommand('docker stats --no-stream --format "{{json .}}"');
            if (!output || !output.trim()) return {};

            const statsMap = {};
            output.trim().split('\n').forEach(line => {
                try {
                    const raw = JSON.parse(line);
                    // Map generic keys usually returned: Container, Name, CPUPerc, MemUsage
                    statsMap[raw.ID || raw.Container] = {
                        cpu: raw.CPUPerc,
                        memory: raw.MemUsage
                    };
                } catch (e) { }
            });
            return statsMap;
        } catch (error) {
            console.error('Failed to get stats:', error);
            return {};
        }
    },

    async getImages() {
        return this._executeAndParseList('docker images --format "{{json .}}"');
    },

    async getVolumes() {
        return this._executeAndParseList('docker volume ls --format "{{json .}}"');
    },

    async getNetworks() {
        return this._executeAndParseList('docker network ls --format "{{json .}}"');
    },

    async getLogs(id) {
        return window.api.execDockerCommand(`docker logs --tail 2000 ${id}`);
    },

    async pruneSystem() {
        return window.api.execDockerCommand('docker system prune -f');
    },

    async _executeAndParseList(command) {
        try {
            const output = await window.api.execDockerCommand(command);
            if (!output || !output.trim()) return [];

            return output.trim().split('\n').map(line => {
                try {
                    return JSON.parse(line);
                } catch (e) { return null; }
            }).filter(Boolean);
        } catch (error) {
            console.error(`Command failed: ${command}`, error);
            return [];
        }
    }
};
