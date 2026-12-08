import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { iconNames } from './lib/icons';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/, 'lowercase letters, digits and dashes only'),
    tagline: z.string(),
    status: z.enum(['live', 'done', 'wip']),
    /** Full URL of the deployed app, e.g. https://timemesh.bleedcode.space */
    url: z.url().optional(),
    /** GitHub "owner/name". */
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'use owner/name').optional(),
    stack: z.array(z.string()).min(1),
    kind: z.enum(['personal', 'academic']),
    /** Show this project on the site at all (default true). */
    visible: z.boolean().default(true),
    /** One of the projects on the home page (2 are shown, by `order`). */
    home: z.boolean().default(false),
    /** Hide the project if its GitHub repo no longer exists (default true). */
    checkRepo: z.boolean().default(true),
    order: z.number().int(),
    /** Pixel icon from src/lib/icons.ts, used when there is no logo. */
    icon: z.enum(iconNames),
    /** Public path to a square logo, e.g. /logos/meium.svg */
    logo: z.string().optional(),
    /** 3–4 short points for the project page. */
    features: z.array(z.string()).max(4).default([]),
  }),
});

export const collections = { projects };
