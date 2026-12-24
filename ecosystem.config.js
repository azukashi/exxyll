module.exports = {
    apps: [
        {
            name: 'exxyll',
            script: './src/index.ts',
            interpreter: 'bun',
            exec_mode: 'fork',
            exp_backoff_restart_delay: 100,
            watch: false,
        },
    ],
};
