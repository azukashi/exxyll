module.exports = {
    apps: [
        {
            name: 'exxyll',
            script: './dist/src/index.js',
            exec_mode: 'fork',
            exp_backoff_restart_delay: 100,
            watch: false,
        },
    ],
};
