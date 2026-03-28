import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

import type { AuthenticatedUser } from '../../common/types/authenticated-user.js'
import { AuthService } from './auth.service.js'

type JwtPayload = {
  sub: string
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly authService: AuthService) {
        const jwtSecret = process.env.JWT_ACCESS_SECRET

        if (!jwtSecret) {
            throw new Error('JWT_ACCESS_SECRET belum dikonfigurasi')
        }

        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: jwtSecret,
        })
    }

    async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
        const user = await this.authService.validateAccessUser(payload.sub)

        if (!user) {
            throw new UnauthorizedException('Sesion tidak valid')
        }

        return user
    }
}
