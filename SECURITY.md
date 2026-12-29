# Security operations

## Admin password

The admin password is read only from `ADMIN_PASSWORD` in the process environment.
In production, both `ADMIN_PASSWORD` and `NEXTAUTH_SECRET` must contain at least
32 UTF-8 bytes; use independently generated random values for each.
The repository ignores `.env`; never commit environment files or paste their values
into source code, logs, or support messages. Set a unique password with at least
32 UTF-8 bytes before starting the application. To generate and store a fresh
256-bit value in the project-root `.env` without printing it, run:

```sh
npm run admin:password
```

Restart/redeploy the application after changing environment variables. Admin JWTs
are bound to a fingerprint of `ADMIN_PASSWORD`, so old admin sessions lose their
role after a password change and redeploy. Rotate `NEXTAUTH_SECRET` as well when
responding to a suspected session or signing-secret compromise.

## Proxy and request limits

The development server binds to `127.0.0.1`. In production, put the app behind a
maintained HTTPS reverse proxy. On Vercel, the application reads Vercel's
`x-vercel-forwarded-for` header when `VERCEL=1`; Vercel documents this as its
forwarded client IP header. For a different proxy, configure
`TRUSTED_PROXY_HEADER` only when that proxy strips client supplied values and
rewrites the selected header; set `TRUSTED_PROXY_HOPS` to the number of trusted
proxy hops. Unconfigured forwarding headers are ignored.

Production request limits use a shared Upstash Redis store. Connect Redis through
the Vercel Marketplace and enable its environment variables for Production and
Preview. The application accepts either `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN`, or the Marketplace names `KV_REST_API_URL` and
`KV_REST_API_TOKEN`. Do not paste Redis credentials into source code or support messages.
Local development and tests use a bounded in-process limiter. Production
requests fail closed if Redis is missing or unavailable; configure the integration
before enabling a production deployment.

If another proxy sits in front of Vercel, do not trust its client-IP header until
the proxy/header chain is verified. See
[Vercel request headers](https://vercel.com/docs/headers/request-headers).

## Database credentials

Keep `DATABASE_URL`, `NEXTAUTH_SECRET`, and `ADMIN_PASSWORD` in the deployment
secret manager or ignored local environment file. Use a database account limited
to the permissions required by the application, and rotate its credentials in
the database provider when they are exposed.
