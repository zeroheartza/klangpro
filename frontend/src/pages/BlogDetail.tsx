import { Link, useParams } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { ErrorBox, Spinner } from '../components/States'
import { useApi } from '../hooks/useApi'
import { formatDate } from '../lib/format'
import type { Article, Item } from '../lib/types'

export default function BlogDetail() {
  const { slug } = useParams()
  const { data, loading, error } = useApi<Item<Article>>(`/articles/${slug}`)

  if (loading) return <Spinner />
  if (error || !data) {
    return (
      <div className="container-page py-20">
        <ErrorBox message={error ?? 'ไม่พบบทความ'} />
      </div>
    )
  }

  const a = data.data
  return (
    <>
      <PageHeader
        title={a.title}
        subtitle={`${formatDate(a.published_at)} · โดย ${a.author}`}
        crumbs={[{ to: '/blog', label: 'บทความ' }, { label: a.title }]}
      />
      <article className="container-page max-w-3xl py-14">
        <p className="text-lg font-medium text-slate-700 dark:text-slate-300">{a.excerpt}</p>
        {/* แสดงเป็นข้อความธรรมดา (React escape ให้) ไม่ใช้ dangerouslySetInnerHTML กัน XSS */}
        <div className="mt-8 space-y-5 leading-relaxed text-slate-700 dark:text-slate-300">
          {a.body?.split(/\n{2,}/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-12 border-t border-slate-200 pt-6 dark:border-brand-800">
          <Link to="/blog" className="btn-outline">
            ← บทความทั้งหมด
          </Link>
        </div>
      </article>
    </>
  )
}
