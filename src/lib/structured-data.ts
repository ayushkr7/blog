import { about } from '../data/about';
import { site } from '../data/site';
import { postUrl, type Post } from './posts';
import { withBase } from './url';

/**
 * JSON-LD (schema.org) for search engines. BaseLayout renders whatever a page passes as `jsonLd`.
 * Entities link to each other by `@id`, so the Person is described once and referenced everywhere.
 */

type Schema = Record<string, unknown>;

const absolute = (path: string, origin: URL | undefined) => new URL(withBase(path), origin).href;

const personId = (origin: URL | undefined) => `${absolute('/', origin)}#person`;
const websiteId = (origin: URL | undefined) => `${absolute('/', origin)}#website`;

export function personSchema(origin: URL | undefined): Schema {
  const sameAs = Object.values(about.social).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId(origin),
    name: about.name,
    url: absolute('/about/', origin),
    jobTitle: about.role,
    ...(sameAs.length > 0 && { sameAs }),
  };
}

export function websiteSchema(origin: URL | undefined): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId(origin),
    name: site.name,
    alternateName: site.title,
    description: site.description,
    url: absolute('/', origin),
    inLanguage: 'en',
    author: { '@id': personId(origin) },
    publisher: { '@id': personId(origin) },
  };
}

export function blogPostingSchema(post: Post, origin: URL | undefined): Schema {
  const { title, description, pubDate, updatedDate, tags } = post.data;
  const url = new URL(postUrl(post), origin).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    datePublished: pubDate.toISOString(),
    dateModified: (updatedDate ?? pubDate).toISOString(),
    inLanguage: 'en',
    ...(tags.length > 0 && { keywords: tags.join(', ') }),
    author: { '@type': 'Person', '@id': personId(origin), name: about.name, url: absolute('/about/', origin) },
    publisher: { '@id': personId(origin) },
    isPartOf: { '@id': websiteId(origin) },
  };
}

/** A tag page: a collection of posts, listed in order. */
export function tagPageSchema(tag: string, posts: Post[], origin: URL | undefined): Schema {
  const url = absolute(`/blog/tag/${encodeURIComponent(tag)}/`, origin);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#page`,
    name: `Posts tagged #${tag}`,
    url,
    inLanguage: 'en',
    about: tag,
    isPartOf: { '@id': websiteId(origin) },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: posts.map((post, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: new URL(postUrl(post), origin).href,
        name: post.data.title,
      })),
    },
  };
}
