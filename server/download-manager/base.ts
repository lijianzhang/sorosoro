export interface DownloadManager {
    addMagnets(magnets: string[], dir: string): Promise<void>;

    addTorrents(torrents:  Buffer[], dir: string): Promise<void>;
}