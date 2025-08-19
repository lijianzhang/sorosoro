import { procedure, z, zodFile } from "~~/server/utils/event";
import { YiyiwuDownload } from "~~/server/download-manager/115";

// urls	细绳	URL 以换行符分隔
// torrents	生的	torrent文件的原始数据。torrents可以多次呈现。
// savepath 选修的	细绳	下载文件夹
// cookie 选修的	细绳	发送用于下载 .torrent 文件的 Cookie
// category 选修的	细绳	种子类别
// tags 选修的	细绳	种子标签，以“，”分隔
// skip_checking 选修的	细绳	跳过哈希检查。可能的值包括true, false（默认值）
// paused 选修的	细绳	添加处于暂停状态的种子。可能的值为true, false（默认）
// root_folder 选修的	细绳	创建根文件夹。可能的值为true、false、未设置（默认）
// rename 选修的	细绳	重命名 torrent
// upLimit 选修的	整数	设置种子上传速度限制，单位为字节/秒
// dlLimit 选修的	整数	设置种子下载速度限制，单位为字节/秒
// ratioLimit 自 2.8.1 起可选	漂浮	设置 torrent 共享比例限制
// seedingTimeLimit 自 2.8.1 起可选	整数	设置种子做种时间限制，单位为分钟
// autoTMM 选修的	布尔值	是否应使用自动 Torrent 管理
// sequentialDownload 选修的	细绳	启用顺序下载。可能的值包括true, false（默认）
// firstLastPiecePrio 选修的	细绳	优先下载第一个最后一个片段。可能的值包括true, false（默认）
export default procedure.input(z.object({
    urls: z.string().optional(),
    savepath: z.string().optional(),
    cookie: z.string().optional(),
    category: z.string().optional(),
    tags: z.string().optional(),
    skip_checking: z.string().optional(),
    paused: z.string().optional(),
    root_folder: z.string().optional(),
    rename: z.string().optional(),
    upLimit: z.number().int().optional(),
    dlLimit: z.number().int().optional(),
    ratioLimit: z.number().optional(),
    seedingTimeLimit: z.number().int().optional(),
    autoTMM: z.boolean().optional(),
    sequentialDownload: z.string().optional(),
    firstLastPiecePrio: z.string().optional(),
    torrents: zodFile().array().optional(),
})).handle((opts) => {
    console.log(opts.input)
    const downloadManager = new YiyiwuDownload(process.env.TOKEN || '');
    if (opts.input.urls) {
        const urls = opts.input.urls.split('\n').filter(url => url.trim() !== '');
        return downloadManager.addMagnets(urls, opts.input.savepath || '');
    }
    if (opts.input.torrents?.length) {
        downloadManager.addTorrents(opts.input.torrents?.map(t => t.data), opts.input.savepath || '0');
    }
})