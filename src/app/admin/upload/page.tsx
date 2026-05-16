import { VideoUploader } from "./VideoUploader";

export const metadata = { title: "Upload Video" };

export default function AdminUploadPage() {
  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Upload Video</h1>
        <p className="text-text-muted text-sm mt-1">
          Direct multipart upload to R2, then automatic HLS transcoding via the background worker.
        </p>
      </div>
      <VideoUploader />
    </div>
  );
}
