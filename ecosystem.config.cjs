// pm2 process file for the VPS. Start or reload with:
//   pm2 startOrReload ecosystem.config.cjs --update-env && pm2 save
module.exports = {
  apps: [
    {
      name: "book-store",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      cwd: __dirname,
      env: { NODE_ENV: "production" },
      max_memory_restart: "700M",
    },
  ],
};
