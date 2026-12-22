import { allBlogs } from 'contentlayer/generated'
import { sortPosts } from 'pliny/utils/contentlayer'
import siteMetadata from '@/data/siteMetadata'

export const dynamic = 'force-static'

const toOneLine = (value: string) => value.replace(/\s+/g, ' ').trim()

const escapeLinkText = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/\[/g, '\\[').replace(/\]/g, '\\]')

const markdownLink = (title: string, url: string, detail?: string) => {
  const link = `- [${escapeLinkText(title)}](${url})`
  const note = detail ? toOneLine(detail) : ''
  return note ? `${link}: ${note}` : link
}

function buildLlmsTxt(): string {
  const siteUrl = siteMetadata.siteUrl.replace(/\/$/, '')
  const posts = sortPosts(allBlogs.filter((post) => !post.draft))

  const pages = [
    markdownLink('Home', `${siteUrl}/`, 'Latest posts and site introduction'),
    markdownLink('Blog', `${siteUrl}/blog`, 'All published articles'),
    markdownLink('Tags', `${siteUrl}/tags`, 'Articles grouped by topic'),
    markdownLink('About', `${siteUrl}/about`, 'About Ditectrev and the author'),
    markdownLink('RSS feed', `${siteUrl}/feed.xml`, 'Machine-readable feed of published posts'),
  ]

  const postLinks = posts.map((post) =>
    markdownLink(post.title, `${siteUrl}/${post.path}`, post.summary)
  )

  const optional = [
    markdownLink(
      'Ditectrev Education',
      'https://education.ditectrev.com',
      'Courses and learning resources'
    ),
    markdownLink('Ditectrev Shop', 'https://shop.ditectrev.com/', 'Books and products'),
    markdownLink(
      'CloudMaster Swift on the App Store',
      'https://apps.apple.com/app/cloudmaster-swift/id6503601139',
      'iOS app'
    ),
    markdownLink('Source repository', siteMetadata.siteRepo, 'Blog source on GitHub'),
    markdownLink('Ditectrev on Medium', siteMetadata.medium, 'Cross-posted articles'),
  ]

  return [
    `# ${siteMetadata.headerTitle}`,
    '',
    `> ${siteMetadata.description}`,
    '',
    'Ditectrev Blog publishes practical software-development guides covering JavaScript, CSS, web APIs, Node.js, Android, and related topics. This file lists important pages and published posts so language models and crawlers can find canonical article URLs.',
    '',
    `Base URL: ${siteUrl}/`,
    '',
    '## Pages',
    '',
    ...pages,
    '',
    '## Posts',
    '',
    ...postLinks,
    '',
    '## Optional',
    '',
    ...optional,
    '',
  ].join('\n')
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
