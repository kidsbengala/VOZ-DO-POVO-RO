import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class UploadService {
  constructor(private config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.get('CLOUDINARY_API_KEY'),
      api_secret: this.config.get('CLOUDINARY_API_SECRET'),
    });
  }

  async uploadImage(file: Express.Multer.File, folder = 'vozdopovo'): Promise<{ url: string; publicId: string }> {
    if (!file) throw new BadRequestException('Arquivo não enviado');
    if (file.size > 10 * 1024 * 1024) throw new BadRequestException('Arquivo muito grande (máx 10MB)');

    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder,
            transformation: [{ quality: 'auto', fetch_format: 'auto' }, { width: 1200, crop: 'limit' }],
          },
          (error, result) => {
            if (error) return reject(new BadRequestException(error.message));
            resolve({ url: result.secure_url, publicId: result.public_id });
          },
        )
        .end(file.buffer);
    });
  }

  async deleteImage(publicId: string) {
    return cloudinary.uploader.destroy(publicId);
  }
}
