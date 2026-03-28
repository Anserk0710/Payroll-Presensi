import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'

import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js'
import type { AuthenticatedUser } from '../types/authenticated-user.js'

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    )

    if (!requiredPermissions?.length) {
      return true
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>()
    const permissionCodes = request.user?.permissionCodes ?? []

    return requiredPermissions.every((permission) =>
      permissionCodes.includes(permission),
    )
  }
}
