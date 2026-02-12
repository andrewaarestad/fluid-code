import {AmazonS3} from '../../interfaces/amazon-s3';
import {FirmwareFpgaImage} from '../../models/database/firmware-fpga-image';
import {FirmwareFpgaSrec} from '../../models/database/firmware-fpga-srec';

export interface IFirmwareDownloadLink {
  hostname: string,
  path: string,
  version: number,
  md5: string,
  numBytes: number
}

export interface IFirmwareDownloadLinks {
  image: IFirmwareDownloadLink
  srec: IFirmwareDownloadLink
}

interface IFirmwareRecords {
  image: FirmwareFpgaImage,
  srec: FirmwareFpgaSrec
}

export class FirmwareDownloadLinkService {

  public static getFirmwareDownloadLinks(): Promise<IFirmwareDownloadLinks> {

    let firmware: IFirmwareRecords;

    return this.getLatestFirmware()
    .then(f => {
      firmware = f;
      if (firmware.image && firmware.srec) {
        return Promise.all([
          AmazonS3.getDownloadLink(firmware.image.storageKey),
          AmazonS3.getDownloadLink(firmware.srec.storageKey)
        ]);
      } else {
        return Promise.reject({code: 500, error: 'Failed to load firmware'});
      }
    })
    .then(links => {
      return Promise.resolve({
        image: {
          hostname: this.extractHostname(links[0]),
          path: this.extractPath(links[0]),
          version: firmware.image.version,
          md5: firmware.image.md5,
          numBytes: firmware.image.numBytes
        },
        srec: {
          hostname: this.extractHostname(links[1]),
          path: this.extractPath(links[1]),
          version: firmware.srec.version,
          md5: firmware.srec.md5,
          numBytes: firmware.srec.numBytes
        }
      });
    });

  }

  private static extractHostname(link: string): string {
    return link.split('/')[2];
  }

  private static extractPath(link: string): string {
    return '/' + link.split('/').slice(3).join('/');
  }


  private static getLatestFirmware(): Promise<IFirmwareRecords> {
    return Promise.all([
      this.getLatestImage(),
      this.getLatestSrec()
    ])
    .then(results => {
      return Promise.resolve({
        image: results[0],
        srec: results[1]
      });
    });
  }

  private static getLatestImage(): Promise<FirmwareFpgaImage> {
    return new FirmwareFpgaImage({}).query(qb => {
      qb.limit(1);
      qb.orderBy('version', 'DESC');
      qb.where('released', true);
    }).fetchIgnoringReadAcl();
  }

  private static getLatestSrec(): Promise<FirmwareFpgaSrec> {
    return new FirmwareFpgaSrec({}).query(qb => {
      qb.limit(1);
      qb.orderBy('version', 'DESC');
      qb.where('released', true);
    }).fetchIgnoringReadAcl();
  }

}
