const { z } = require('zod');

const locationSchema = z.object({
  address: z.string().min(5),
  cityId: z.string(),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});

const facilitySchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string().optional(),
});

const imageSchema = z.object({
  url: z.string().url(),
  isPrimary: z.boolean().default(false),
});

const turfCreateSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(10),
  location: locationSchema,
  facilities: z.array(facilitySchema).min(1),
  images: z.array(imageSchema).min(1),
  rules: z.array(z.string()).optional(),
  basePricePerHour: z.number().positive(),
  isActive: z.boolean().default(true),
});

const turfUpdateSchema = turfCreateSchema.partial();

const searchQuerySchema = z.object({
  cityId: z.string().optional(),
  sportId: z.string().optional(), // In MVP we assume general turfs, but filtering can be added
  lat: z.string().optional(),
  lng: z.string().optional(),
  radiusKm: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

module.exports = {
  turfCreateSchema,
  turfUpdateSchema,
  searchQuerySchema,
};
