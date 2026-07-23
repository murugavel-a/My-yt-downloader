'use client';

import React from 'react';

export default function JsonLdSchema() {
  const baseUrl = 'https://freevideodownloader.com';

  const softwareAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Free Video Downloader',
    operatingSystem: 'Windows, macOS, iOS, Android, Linux',
    applicationCategory: 'MultimediaApplication',
    url: baseUrl,
    image: `${baseUrl}/logo.png`,
    description: 'Free online video downloader for YouTube, Instagram, and Pinterest. Download 4K videos, Shorts, Reels, and 320kbps MP3 audio.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Free Video Downloader',
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/?url={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Free Video Downloader',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    sameAs: [],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Is Free Video Downloader completely free to use?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, Free Video Downloader is 100% free with no registration, subscriptions, or hidden fees.',
        },
      },
      {
        '@type': 'Question',
        name: 'What video resolutions and formats are supported?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'We support 4K 2160p, 1080p Full HD, 720p MP4/WEBM video formats, and high-bitrate 320kbps MP3 audio.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I download Instagram Reels and Pinterest Videos?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! You can download Instagram Reels, feed posts, carousels, and Pinterest video pins directly to your device.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
