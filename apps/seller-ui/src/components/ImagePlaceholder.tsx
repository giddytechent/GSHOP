import { Pencil, WandSparkles, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function ImagePlaceholder({
  size,
  small,
  onImageChange,
  onRemove,
  pictureUploadingLoader,
  defaultImage = null,
  index = null,
  setSelectedImage,
  setOpenImageModel,
  images,
}: {
  size: string;
  small?: boolean;
  onImageChange: (file: File, index: number) => void;
  onRemove?: (index: number) => void;
  pictureUploadingLoader: boolean
  defaultImage?: string | null;
  setSelectedImage: (e: string) => void;
  index?: any;
  setOpenImageModel: (openImageModel: boolean) => void;
  images: any;
}) {
  const [imagePreview, setImagePreview] = useState<string | null>(defaultImage);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
      onImageChange(file, index!);
    }
  };
  return (
    <div
      className={`relative ${small ? "h-45" : "h-112.5"} w-full cursor-pointer bg-[#1e1e1e] border-gray-600 rounded-lg flex flex-col justify-center items-center`}
    >
      <input
        type="file"
        accept="image/*"
        className="hidden"
        id={`image-upload-${index}`}
        onChange={handleFileChange}
      />
      {imagePreview ? (
        <>
          <button
            type="button"
            disabled={pictureUploadingLoader}
            onClick={() => onRemove?.(index!)}
            className="absolute top-3 right-3 p-2 rounded! bg-red-600 shadow-lg "
          >
            <X size={16} />
          </button>
          <button
          disabled={pictureUploadingLoader}
            type="button"
            className="absolute top-3 right-17.5 p-2 rounded! bg-blue-500 shadow-lg cursor-pointer"
            onClick={() => {
              setOpenImageModel(true);
              setSelectedImage(images[index].file_Url);
            }}
          >
            <WandSparkles size={16} />
          </button>
        </>
      ) : (
        <label
          className="absolute top-3 right-3 p-2 rounded! bg-slate-700 shadow-lg cursor-pointer"
          htmlFor={`image-upload-${index}`}
        >
          <Pencil size={16} />
        </label>
      )}

      {imagePreview ? (
        <Image
          width={400}
          height={300}
          src={imagePreview}
          alt="Uploaded Image"
          className="object-cover w-full h-full rounded-lg"
        />
      ) : (
        <>
          <p
            className={`text-gray-400 ${
              small ? "tet-xl" : "text-4xl"
            } font-semibold`}
          >
            {size}
          </p>
          <p
            className={`text-gray-500 ${
              small ? "tet-sm" : "text-lg pt-2 text-center"
            } font-semibold`}
          >
            Please choose am image <br /> according to the expected ratio
          </p>
        </>
      )}
    </div>
  );
}
