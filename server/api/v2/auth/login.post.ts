import { procedure, z, zodFile } from "~~/server/utils/event";


// username	细绳	用于访问 WebUI 的用户名
// password	细绳	用于访问 WebUI 的密码
export default procedure.input(z.object({
    username: z.string(),
    password: z.string(),
})).handle((opts) => {
    console.log(opts.input)
    return {};
})