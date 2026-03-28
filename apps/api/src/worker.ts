import { Worker } from 'bullmq'

const connection = {
    host: process.env.REDIS_HOST ?? '127.0.0.1',
    port: Number(process.env.REDIS_PORT ?? 6379),
}

const worker = new Worker(
    'system',
    (job) => {
        console.log(`Menjalankan job: ${job.name}`)
        console.log('Payload job:', job.data)

        return Promise.resolve({ ok: true })
    },
    { connection }
)

worker.on('completed', (job) => {
    console.log(`Job ${job.id} selesai`)
})

worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} gagal:`, err)
})
