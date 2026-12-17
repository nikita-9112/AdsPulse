
import cloudinary from "../config/cloudinary.js";

export function uploadReport(
  buffer: Buffer,
  publicId: string,
  format: "csv" | "pdf"
): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        folder: "adspulse/reports",
        resource_type: "raw",
        type: "authenticated",
        format,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(new Error("Cloudinary upload failed"));
        }

        resolve(result.public_id);
      }
    );

    uploadStream.end(buffer);
  });
}


export function getReportDownloadUrl(
  publicId: string,
  format: "csv" | "pdf"
): string {
  return cloudinary.utils.private_download_url(
    publicId,
    format,
    {
      resource_type: "raw",
      type: "authenticated",
      attachment: true,
      expires_at: Math.floor(Date.now() / 1000) + 60,
    }
  );
}