import { useSearchParams } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { Empty, ErrorBox, Spinner } from '../components/States'
import { useApi } from '../hooks/useApi'
import type { Article, Paginated } from '../lib/types'
import { ArticleCard } from './Home'

export default function Blog() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page') ?? 1)
  const { data, loading, error, reload } = useApi<Paginated<Article>>('/articles', { page })

  return (
    <>
      <PageHeader title="ข่าวสารและบทความ" subtitle="ความรู้ด้านโลจิสติกส์ คลังสินค้า และความปลอดภัย" crumbs={[{ label: 'บทความ' }]} />
      <div className="container-page py-14">
        {loading && <Spinner />}
        {error && <ErrorBox message={error} onRetry={reload} />}
        {data?.data.length === 0 && <Empty>ยังไม่มีบทความ</Empty>}
        {data && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.data.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
            <div className="mt-10">
              <Pagination meta={data.meta} onChange={(p) => setParams({ page: String(p) })} />
            </div>
          </>
        )}
      </div>
    </>
  )
}
