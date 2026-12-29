'use client'

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, User, Tag } from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import ReactMarkdown from 'react-markdown'

interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  category: string | null
  tags: string | null
  published: boolean
  authorName: string | null
  createdAt: string
  coverImage: string | null
}

interface BlogArticlePageProps {
  post: BlogPost
}

export default function BlogArticlePage({ post }: BlogArticlePageProps) {
  const router = useRouter()
  const { theme } = useTheme()
  const { t, lang } = useT()
  const isLight = theme === 'light'
  const handleBack = () => {
    router.push(buildLocalizedPath('/blog', lang))
  }

  const parsedTags = post.tags ? JSON.parse(post.tags) as string[] : []

  return (
    <div className="min-h-screen py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Button onClick={handleBack} variant="ghost" className="text-muted-foreground hover:text-brand mb-8 -ms-4">
          <ArrowLeft className="w-4 h-4 me-2" /> {t('blog.backToBlog')}
        </Button>

        <div className="mb-8">
          {post.category && (
            <Badge variant="outline" className="border-brand/30 text-brand text-xs mb-4">{post.category}</Badge>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold font-[family-name:var(--font-heading)] text-foreground mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-muted-foreground text-sm">
            {post.authorName && <span className="flex items-center gap-1"><User className="w-4 h-4" />{post.authorName}</span>}
            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
          {parsedTags.length > 0 && (
            <div className="flex gap-2 mt-4">
              {parsedTags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-[10px] border-border/50">
                  <Tag className="w-2.5 h-2.5 me-1" />{tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="section-divider mb-8" />

        {post.content ? (
          <article className={`prose ${isLight ? '' : 'prose-invert'} prose-sm max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-brand prose-strong:text-foreground prose-code:text-brand`}>
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </article>
        ) : (
          <p className="text-muted-foreground">{post.excerpt || t('blog.noContent')}</p>
        )}
      </motion.div>
    </div>
  )
}
