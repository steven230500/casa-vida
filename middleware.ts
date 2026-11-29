import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE, resolveSession, type SessionPayload } from '@/lib/auth'
import { siteUrl } from '@/lib/seo'

export const runtime = 'nodejs'

// Logging out must work regardless of role or even an already-invalid
// session - otherwise non-admin roles get 403'd by the role check below
// before the route handler ever runs, and their cookie never actually
// gets cleared (this was a real bug: admin could log out fine since it
// bypasses the role check entirely, pastor/servidor could not).
const PUBLIC_ADMIN_PATHS = ['/admin/login', '/api/admin/login', '/api/admin/logout']

// admin-only sections - eventos/horarios stay a single-owner concern.
const ADMIN_ONLY = [
  '/admin/eventos',
  '/api/admin/events',
  '/admin/horarios',
  '/api/admin/service-times',
  '/admin/usuarios',
  '/api/admin/users',
  '/admin/enlaces',
  '/api/admin/links',
]

// servidor: read-only on Personas, no other admin section.
const SERVIDOR_ALLOWED_PREFIXES = ['/admin/personas', '/api/admin/people']

// pastor: Agenda (their own availability/appointments - the actual
// per-pastor row scoping happens in the route handlers, not here) plus
// full access to Personas, unlike servidor's read-only scope.
const PASTOR_ALLOWED_PREFIXES = [
  '/admin/agenda',
  '/api/admin/availability',
  '/api/admin/appointments',
  '/admin/personas',
  '/api/admin/people',
]

function denied(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }
  // Send them somewhere their role can actually see instead of a dead end.
  return NextResponse.redirect(new URL('/admin', request.url))
}

function checkRoleAccess(
  request: NextRequest,
  session: SessionPayload,
): NextResponse | null {
  const { pathname } = request.nextUrl
  if (session.role === 'admin') return null

  // The bare index just internally redirects to whatever the role can
  // actually see - exempt it, or a non-admin lands in a redirect loop.
  if (pathname === '/admin') return null

  if (ADMIN_ONLY.some((p) => pathname.startsWith(p))) return denied(request)

  if (session.role === 'servidor') {
    const allowed = SERVIDOR_ALLOWED_PREFIXES.some((p) => pathname.startsWith(p))
    if (!allowed) return denied(request)
    // Read-only: any write to /api/admin/people is admin-only.
    if (pathname.startsWith('/api/admin/people') && request.method !== 'GET') {
      return denied(request)
    }
  }

  if (session.role === 'pastor') {
    const allowed = PASTOR_ALLOWED_PREFIXES.some((p) => pathname.startsWith(p))
    if (!allowed) return denied(request)
  }

  return null
}

// Admin pages must never be served from the browser's back/forward cache -
// otherwise hitting "back" after logging out can show a fully rendered
// previous session's page straight from memory, without a request ever
// reaching this middleware to catch it.
function withNoStore(response: NextResponse) {
  response.headers.set('Cache-Control', 'no-store, must-revalidate')
  return response
}

// The admin panel lives on its own hostname so Google never sees it on the
// public site. Search Console kept flagging /admin/login as "Excluida por
// noindex" - correct, but noise in the report - because the public host
// served it. Public hosts now 404 every admin route (404s age out of the
// index; a redirect would keep Google following it to the admin host), and
// the admin host redirects public pages back to the main site so it never
// becomes a second copy of it. Any other host (localhost, previews) keeps
// serving both, so local dev is unchanged.
const PUBLIC_HOSTS = new Set(['casavidactg.com', 'www.casavidactg.com'])
const ADMIN_HOST = 'admin.casavidactg.com'

function isAdminPath(pathname: string) {
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/')
  )
}

function requestHost(request: NextRequest) {
  return (request.headers.get('host') ?? '').split(':')[0].toLowerCase()
}

function noIndex(response: NextResponse) {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  return response
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const host = requestHost(request)

  if (PUBLIC_HOSTS.has(host) && isAdminPath(pathname)) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
    }
    // Rewriting to a route that doesn't exist renders the normal 404 page
    // with a real 404 status.
    return NextResponse.rewrite(new URL('/_not-found', request.url))
  }

  if (host === ADMIN_HOST) {
    if (pathname === '/robots.txt') {
      return new NextResponse('User-Agent: *\nDisallow: /\n', {
        headers: { 'Content-Type': 'text/plain' },
      })
    }
    if (pathname === '/') {
      return noIndex(NextResponse.redirect(new URL('/admin', request.url)))
    }
    // Public pages go back to the main site; static files and the public
    // APIs the admin pages call are served as-is.
    const isPage = !pathname.startsWith('/api/') && !pathname.includes('.')
    if (isPage && !isAdminPath(pathname)) {
      return NextResponse.redirect(`${siteUrl}${pathname}${search}`, 308)
    }
    if (!isAdminPath(pathname)) return noIndex(NextResponse.next())
    return noIndex(await adminGate(request))
  }

  if (!isAdminPath(pathname)) return NextResponse.next()
  return adminGate(request)
}

async function adminGate(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (PUBLIC_ADMIN_PATHS.includes(pathname)) {
    return withNoStore(NextResponse.next())
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value
  const session = await resolveSession(token)

  if (!session) {
    const response = pathname.startsWith('/api/admin')
      ? NextResponse.json({ error: 'No autorizado' }, { status: 401 })
      : NextResponse.redirect(new URL('/admin/login', request.url))
    // A cookie we just rejected (expired, or its user was deleted) is dead
    // weight - drop it so the browser stops sending it.
    if (token) response.cookies.delete(SESSION_COOKIE)
    return withNoStore(response)
  }

  const roleCheck = checkRoleAccess(request, session)
  if (roleCheck) return withNoStore(roleCheck)

  return withNoStore(NextResponse.next())
}

export const config = {
  // Every request except Next's own build assets: the admin host has to see
  // public paths (and robots.txt) too, not just /admin.
  matcher: ['/((?!_next/static|_next/image).*)'],
}
