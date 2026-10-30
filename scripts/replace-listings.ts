import { disconnectSeed, replaceSampleListings } from "../prisma/seed";

replaceSampleListings()
  .then(() => disconnectSeed())
  .catch(async (error) => {
    console.error(error);
    await disconnectSeed();
    process.exit(1);
  });
