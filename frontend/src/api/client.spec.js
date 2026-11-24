import { afterEach, describe, expect, it, vi } from 'vitest'
import { authApi, editorialApi, mediaApi } from './client'

afterEach(() => vi.unstubAllGlobals())

describe('admin API client', () => {
  it('uploads multipart media without forcing a JSON content type', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { id: 1 }, error: null }) })
    vi.stubGlobal('fetch', fetch)
    const body = new FormData()
    body.set('alt_it', 'Museo')
    await mediaApi.upload(body, 'token')
    expect(fetch).toHaveBeenCalledWith('/api/v1/admin/media', expect.objectContaining({ method: 'POST', body, headers: { Accept: 'application/json', 'X-CSRF-Token': 'token' } }))
  })
  it('saves editorial content through the protected same-origin endpoint', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { id: 7 }, error: null }) })
    vi.stubGlobal('fetch', fetch)
    await editorialApi.save('pages', 7, { slug: 'museo' }, 'token')
    expect(fetch).toHaveBeenCalledWith('/api/v1/admin/pages/7', expect.objectContaining({
      method: 'PATCH', headers: expect.objectContaining({ 'X-CSRF-Token': 'token' }), body: '{"slug":"museo"}',
    }))
  })
  it('uses same-origin credentials and returns the data envelope', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { authenticated: false }, error: null }) })
    vi.stubGlobal('fetch', fetch)

    await expect(authApi.session()).resolves.toEqual({ authenticated: false })
    expect(fetch).toHaveBeenCalledWith('/api/v1/auth/session', expect.objectContaining({ credentials: 'same-origin' }))
  })

  it('sends login credentials as JSON', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { authenticated: true }, error: null }) })
    vi.stubGlobal('fetch', fetch)

    await authApi.login('admin@example.test', 'secret')

    expect(fetch.mock.calls[0][1]).toEqual(expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ email: 'admin@example.test', password: 'secret' }),
    }))
  })

  it('preserves safe server error codes for the interface', async () => {
    const fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ data: null, error: { code: 'rate_limited', message: 'Try later.' } }),
    })
    vi.stubGlobal('fetch', fetch)

    await expect(authApi.login('admin@example.test', 'secret')).rejects.toMatchObject({ code: 'rate_limited', status: 429 })
  })
})
