import type { MetadataRoute } from 'next';
import { SITE_URL } from './lib/answers';

// One group for every crawler (search, assistant and AI bots alike), so no bot skips the Disallows
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
