import { next } from '@vercel/functions'
import { authorizeMemberAsset, fixedCredentials, handleSession, memberAssetsPath, privateHeaders, sessionPath } from './libraryAccess.js'

export default function libraryProxy(request) {
  const { pathname } = new URL(request.url)
  if (pathname === sessionPath || pathname === `${sessionPath}/`) {
    return handleSession(request, fixedCredentials)
  }
  if (pathname.startsWith(memberAssetsPath)) {
    return authorizeMemberAsset(request, fixedCredentials) ?? next({ headers: privateHeaders })
  }
  return next()
}
