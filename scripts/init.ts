import "dotenv/config";
import { initDefaults } from "@/lib/config";

(async () => {
  await initDefaults();
  console.log("Defaults initialized.");
})();
