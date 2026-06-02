const cron = require("node-cron"); 

exports.setupCronJobs = () => {
   console.log(" Cron service started...");
  cron.schedule(
    "30 9 * * *",
    async () => {
      console.log("⏰ Cron running at 9:00 PM IST (03:30 UTC)");
      try {
         
      } catch (err) {
        console.error("Cron job failed:", err.message || err);
      }
    }
  );

  cron.schedule(
    "30 12 * * *",
    async () => {
      console.log("⏰ Cron running at 10:00 PM IST (04:30 UTC)");
      try {
         
      } catch (err) {
        console.error("Cron job failed:", err.message || err);
      }
    }
  );
}