module.exports = {
  apps: [
    {
      name: 'downloader-backend',
      script: 'src/server.js',
      cwd: './',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'development',
        PORT: 4000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 4000
      },
      error_file: './storage/logs/backend-error.log',
      out_file: './storage/logs/backend-out.log',
      log_file: './storage/logs/backend-combined.log',
      time: true
    },
    {
      name: 'downloader-frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      cwd: '../frontend',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: '../backend/storage/logs/frontend-error.log',
      out_file: '../backend/storage/logs/frontend-out.log',
      log_file: '../backend/storage/logs/frontend-combined.log',
      time: true
    }
  ]
};
