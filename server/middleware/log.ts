import { logger } from '~~/server/utils/logger';

export default defineEventHandler(async (event) => {
    const start = new Date();
    event.req.once('close', () => {
        const status = getResponseStatus(event);
        if (status < 400) {
            logger.info(`${event.method} ${getRequestURL(event).href} ${status} ${+new Date() - +start}ms`);
        }
        else {
            logger.error(`${event.method} ${getRequestURL(event).href} ${status} ${+new Date() - +start}ms`);
        }
    });
});
