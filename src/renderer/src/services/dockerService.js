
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
    }
};
