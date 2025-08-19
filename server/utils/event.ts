import type { Buffer } from 'node:buffer';
import { type H3Event, createError, defineEventHandler, getQuery, getRequestHeader, getRouterParams, readBody, readMultipartFormData } from 'h3';
import zod from 'zod';

export const z = zod;

export { createError } from 'h3';
type Middleware<C> = (opts: { event: H3Event; ctx: C }) => C | Promise<C>;

type GetMiddlewaresContext<T extends readonly unknown[]> =
    T extends readonly [...infer L, Middleware<infer C>] ? (C & GetMiddlewaresContext<L>) : T extends readonly [Middleware<infer C>] ? C : unknown;

function createProcedure() {
    function createNewProcedure<MM extends readonly Middleware<any>[]>(middlewares: MM) {
        function use<M extends Middleware<any>>(middleware: M) {
            return createNewProcedure([...middlewares, middleware] as const);
        }

        function input<S extends zod.ZodType<any, any>>(type?: S) {
            const schema = type;

            function handle<T>(fn: (opts: { event: H3Event; ctx: GetMiddlewaresContext<MM>; input: zod.TypeOf<S> }) => T) {
                return defineEventHandler(async (event: H3Event) => {
                    const body = Object.assign({}, getQuery(event), getRouterParams(event));
                    if (/POST|PUT|PATCH/.test(event.method)) {
                        const contentType = getRequestHeader(event, 'content-type');
                        if (contentType && contentType.startsWith('multipart/form-data')) {
                            const formData = await readMultipartFormData(event);
                            if (!formData) {
                                throw createError({ statusCode: 400, message: 'Invalid form data' });
                            }
                            Object.assign(body, formData.reduce((obj, item) => {
                                obj[item.name!] = item;
                                return obj;
                            }, {} as Record<string, any>));
                        }
                        else {
                            Object.assign(body, await readBody(event));
                        }
                    }
                    // const body = ['GET', 'DELETE', 'OPTIONS'].includes(event.method) ? getQuery(event) : await readBody(event);

                    const data = schema && !(schema instanceof zod.ZodVoid) ? await (schema as any).safeParseAsync(body) : { success: true, data: null };

                    const ctx: any = {};

                    for (const middleware of middlewares) {
                        const data = await middleware({ ctx, event });
                        Object.assign(ctx, data || {});
                    }
                    if (data.success || data === null) {
                        try {
                            const res = await fn({ event, input: data?.data, ctx });
                            return res;
                        }
                        catch (error: any) {
                            if (error.status) {
                                throw createError({ status: error.status, message: error.message, statusMessage: error.code });
                            }
                            console.error(error);
                            throw error;
                        }
                    }
                    else {
                        throw createError({ message: `参数[${data.error.errors?.[0].path.join('.')}]错误: ${data.error.errors?.[0]?.message}`, statusCode: 400 });
                    }
                });
            }

            return {
                handle,
            };
        }

        return {
            use,
            input,
        };
    }

    return createNewProcedure([]);
}

export const procedure = createProcedure();

export function zodFile(config: { min?: number; max?: number; type?: string } = {}) {
    return zod.custom<{
        filename: string;
        type: string;
        data: Buffer;
    }>()
        .refine((val) => {
            if (config.min && val.data.byteLength < config.min) {
                return false;
            }
            return true;
        }, { message: `文件不能小于${config.min}` })
        .refine((val) => {
            if (config.max && val.data.byteLength > config.max) {
                return false;
            }
            return true;
        }, { message: `文件不能大于${config.min}` })
        .refine((val) => {
            if (config.type && !new RegExp(config.type).test(val.type)) {
                return false;
            }
            return true;
        }, { message: `文件格式不正确` });
}
