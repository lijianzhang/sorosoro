import { ofetch } from 'ofetch';
import { DownloadManager } from './base';
import parseTorrent, { toMagnetURI } from 'parse-torrent';
import FormData from 'form-data';

export class YiyiwuDownload implements DownloadManager {
  token: string;

  ofetch: ReturnType<typeof ofetch.create>;

  constructor(token: string) {
    this.token = token;
    this.ofetch = ofetch.create({
      baseURL: 'https://proapi.115.com/',
      onRequest(req) {
        req.options.headers.set('Authorization', `Bearer ${token}`);
      },
    });
  }

  async addTorrents(torrents: Buffer[], dir: string): Promise<void> {
    const infos = await Promise.all(torrents.map(torrent => parseTorrent(torrent)));
    const magnets = infos.map(info => toMagnetURI(info));
    return this.addMagnets(magnets, dir);
  }


  async addMagnets(magnets: string[], dir: string): Promise<void> {
      const formData = new FormData();
      formData.append('urls', magnets.join('\n'));
      formData.append('wp_path_id', '0');

      await this.ofetch('/torrents/add', {
        method: 'POST',
        body: formData,
        headers: {
          ...formData.getHeaders(),
        }
      });
  }
}