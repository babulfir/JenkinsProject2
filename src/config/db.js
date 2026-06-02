let config = new Object();

config = {
  app: {
    port: process.env.APP_PORT ? parseInt(process.env.APP_PORT, 10) : 5000,
  },
   dataBase: {
  },

};

module.exports = config;