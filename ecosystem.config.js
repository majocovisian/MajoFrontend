module.exports = {
  apps: [
    {
      name: 'majo-frontend',
      script: 'npm',
      args: 'start',
      cwd: '/var/www/majo/MajoFrontend',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },
  ],
};
