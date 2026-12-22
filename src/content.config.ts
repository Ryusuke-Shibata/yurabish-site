import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // 記事の公開日・更新日・タグ（任意）
        pubDate: z.coerce.date().optional(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string()).optional(),
      }),
    }),
  }),
};
