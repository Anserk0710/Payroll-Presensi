import 'dotenv/config';

import { Injectable } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

function getRequiredEnv(name: string): string {
    const value = process.env[name]

    if (!value || value.trim() === '') {
        throw new Error(`Environment variable ${name} is required.`)
    }

    return value
}

@Injectable()
export class PrismaService extends PrismaClient {
    constructor() {
        const adapter = new PrismaPg({
            connectionString: getRequiredEnv('DATABASE_URL'),
        })
        super({ adapter })
    }

    async onModuleInit() {
        await this.$connect()
    }
}
