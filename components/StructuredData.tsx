import React from 'react';
import { SITE_URL, BRAND_NAME } from '../utils/seoConfig';

interface OrganizationSchemaProps {
  type: 'organization';
}

interface WebsiteSchemaProps {
  type: 'website';
  searchUrl?: string;
}

interface ArticleSchemaProps {
  type: 'article';
  title: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  authorName: string;
  url: string;
}

interface NewsArticleSchemaProps {
  type: 'newsArticle';
  headline: string;
  description: string;
  image: string;
  authorName: string;
  datePublished: string;
  dateModified: string;
  mainEntityOfPage: string;
}

interface BookSchemaProps {
  type: 'book';
  name: string;
  author: string;
  isbn?: string;
  image: string;
  description: string;
  genre?: string[];
  aggregateRating?: {
    ratingValue: number;
    reviewCount: number;
  };
}

interface BreadcrumbSchemaProps {
  type: 'breadcrumb';
  items: Array<{
    name: string;
    url: string;
  }>;
}

interface WebApplicationSchemaProps {
  type: 'webApplication';
  name: string;
  description: string;
  url: string;
  inLanguage?: 'en' | 'ar';
  applicationCategory?: string;
  dateModified?: string;
  featureList?: string[];
}

interface FaqPageSchemaProps {
  type: 'faqPage';
  faqs: Array<{
    question: string;
    answer: string;
  }>;
}

type StructuredDataProps = 
  | OrganizationSchemaProps 
  | WebsiteSchemaProps 
  | ArticleSchemaProps 
  | NewsArticleSchemaProps
  | BookSchemaProps
  | BreadcrumbSchemaProps
  | WebApplicationSchemaProps
  | FaqPageSchemaProps;

const StructuredData: React.FC<StructuredDataProps> = (props) => {
  const baseUrl = SITE_URL;

  const getSchema = () => {
    switch (props.type) {
      case 'organization':
        return {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: BRAND_NAME,
          url: baseUrl,
          logo: `${baseUrl}/favicon/ta7leel.png`,
          description: 'Transform your learning with powerful book summaries. Get key insights from the world\'s greatest minds.',
          sameAs: [
            'https://x.com/Ta7leel007',
            'https://www.instagram.com/ta7leel007',
            'https://www.youtube.com/@ta7leeel',
            'https://www.pinterest.com/Ta7leelPro',
            'https://t.me/MadMarkets',
          ],
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'Customer Service',
            email: 'support@ta7leel.pro',
          },
        };

      case 'website':
        return {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: BRAND_NAME,
          url: baseUrl,
          description: 'Discover book summaries, key insights, and learning resources from top business and self-help books.',
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${baseUrl}/summaries?search={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        };

      case 'article':
        return {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: props.title,
          description: props.description,
          image: props.image.startsWith('http') ? props.image : `${baseUrl}${props.image}`,
          datePublished: props.datePublished,
          dateModified: props.dateModified || props.datePublished,
          author: {
            '@type': 'Person',
            name: props.authorName,
          },
          publisher: {
            '@type': 'Organization',
            name: BRAND_NAME,
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}/favicon/ta7leel.png`,
            },
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': props.url,
          },
        };

      case 'newsArticle':
        return {
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: props.headline,
          description: props.description,
          image: props.image,
          author: {
            '@type': 'Person',
            name: props.authorName,
          },
          datePublished: props.datePublished,
          dateModified: props.dateModified,
          inLanguage: 'en',
          publisher: {
            '@type': 'Organization',
            name: BRAND_NAME,
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}/favicon/ta7leel.png`,
            },
          },
          mainEntityOfPage: props.mainEntityOfPage,
        };

      case 'book':
        return {
          '@context': 'https://schema.org',
          '@type': 'Book',
          name: props.name,
          author: {
            '@type': 'Person',
            name: props.author,
          },
          image: props.image.startsWith('http') ? props.image : `${baseUrl}${props.image}`,
          description: props.description,
          ...(props.isbn && { isbn: props.isbn }),
          ...(props.genre && { genre: props.genre }),
          ...(props.aggregateRating && {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: props.aggregateRating.ratingValue,
              reviewCount: props.aggregateRating.reviewCount,
            },
          }),
        };

      case 'breadcrumb':
        return {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: props.items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.url.startsWith('http') ? item.url : `${baseUrl}${item.url}`,
          })),
        };

      case 'webApplication':
        return {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: props.name,
          applicationCategory: props.applicationCategory || 'FinanceApplication',
          operatingSystem: 'Any',
          url: props.url.startsWith('http') ? props.url : `${baseUrl}${props.url}`,
          description: props.description,
          ...(props.inLanguage && { inLanguage: props.inLanguage }),
          ...(props.dateModified && { dateModified: props.dateModified }),
          ...(props.featureList?.length && { featureList: props.featureList }),
          author: {
            '@type': 'Organization',
            name: BRAND_NAME,
            url: baseUrl,
          },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        };

      case 'faqPage':
        return {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: props.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        };

      default:
        return null;
    }
  };

  const schema = getSchema();

  if (!schema) return null;

  return (
    <script type="application/ld+json">
      {JSON.stringify(schema)}
    </script>
  );
};

export default StructuredData;
