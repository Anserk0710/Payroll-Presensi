import { createParamDecorator, ExecutionContext } from '@nestjs/common'

import type { AuthenticatedUser } from '../authenticated-user.js'

type AuthenticatedRequest = {
  user?: AuthenticatedUser
}

export const CurrentUser = createParamDecorator<
  keyof AuthenticatedUser | undefined,
  AuthenticatedUser[keyof AuthenticatedUser] | AuthenticatedUser | undefined
>((data, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>()
  const user = request.user

  if (!user) {
    return undefined
  }

  if (data) {
    return user[data]
  }

  return user
})
