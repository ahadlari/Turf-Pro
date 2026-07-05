const { z } = require('zod');

const addFavoriteSchema = z.object({
  turfId: z.string(),
});

module.exports = {
  addFavoriteSchema,
};
