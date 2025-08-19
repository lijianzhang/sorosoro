import { procedure, z, zodFile } from "~~/server/utils/event";


// filter optional	string	Filter torrent list by state. Allowed state filters: all, downloading, seeding, completed, paused, active, inactive, resumed, stalled, stalled_uploading, stalled_downloading, errored
// category optional	string	Get torrents with the given category (empty string means "without category"; no "category" parameter means "any category"). Remember to URL-encode the category name. For example, My category becomes My%20category
// tag optional since 2.8.3	string	Get torrents with the given tag (empty string means "without tag"; no "tag" parameter means "any tag". Remember to URL-encode the category name. For example, My tag becomes My%20tag
// sort optional	string	Sort torrents by given key. They can be sorted using any field of the response's JSON array (which are documented below) as the sort key.
// reverse optional	bool	Enable reverse sorting. Defaults to false
// limit optional	integer	Limit the number of torrents returned
// offset optional	integer	Set offset (if less than 0, offset from end)
// hashes optional	string	Filter by hashes. Can contain multiple hashes separated by 
export default procedure.input(z.object({
    filter: z.string().optional(),
    category: z.string().optional(),
    tag: z.string().optional(),
    sort: z.string().optional(),
    reverse: z.boolean().optional(),
    limit: z.number().int().optional(),
    offset: z.number().int().optional(),
    hashes: z.string().optional(),
})).handle((opts) => {
    console.log(opts.input)

    return []
})