import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from '../lib/api'

interface State<T> {
  data: T | null
  error: string | null
  loading: boolean
}

/**
 * GET แบบมี loading/error state และยกเลิก request เก่าเมื่อ url เปลี่ยน
 * const { data, loading, error, reload } = useApi<Paginated<Product>>('/products', { page })
 */
export function useApi<T>(url: string | null, params?: Record<string, unknown>) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: url !== null })
  const [tick, setTick] = useState(0)
  const paramsKey = JSON.stringify(params ?? {})

  useEffect(() => {
    if (url === null) return
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))

    api
      .get<T>(url, { params: JSON.parse(paramsKey), signal: controller.signal })
      .then((res) => setState({ data: res.data, error: null, loading: false }))
      .catch((err) => {
        if (controller.signal.aborted) return
        setState((s) => ({ ...s, error: errorMessage(err), loading: false }))
      })

    return () => controller.abort()
  }, [url, paramsKey, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  const setData = useCallback((updater: (prev: T | null) => T | null) => {
    setState((s) => ({ ...s, data: updater(s.data) }))
  }, [])

  return { ...state, reload, setData }
}
