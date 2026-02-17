import { useRef, useState } from "react";
import { Camera, Upload, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FoodImageCaptureProps {
  onImageCapture: (imageBase64: string, file: File) => void;
  capturedImage: string | null;
  onClear: () => void;
  isAnalyzing: boolean;
}

export function FoodImageCapture({
  onImageCapture,
  capturedImage,
  onClear,
  isAnalyzing,
}: FoodImageCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      onImageCapture(base64, file);
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  if (capturedImage) {
    return (
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-lg animate-scale-in">
        <img
          src={capturedImage}
          alt="Captured food"
          className="w-full h-full object-cover"
        />
        {!isAnalyzing && (
          <button
            onClick={onClear}
            className="absolute top-3 right-3 p-2 bg-foreground/80 text-background rounded-full hover:bg-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-white font-medium">분석 중...</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className={cn(
          "w-full aspect-[4/3] rounded-2xl border-2 border-dashed transition-all duration-200 flex items-center justify-center cursor-pointer",
          isDragging
            ? "border-yellow-400 bg-accent"
            : "border-yellow-400 bg-card hover:border-yellow-500"
        )}
        onClick={() => cameraInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="flex flex-col items-center gap-3">
          <Plus className="w-12 h-12 text-yellow-400" strokeWidth={1.5} />
          <p className="text-muted-foreground text-sm text-center">
            음식 사진을 찍거나 업로드하고<br />광고를 시청해주세요
          </p>
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <Button
          variant="default"
          size="lg"
          className="gap-2 rounded-xl flex-1 h-14"
          onClick={() => cameraInputRef.current?.click()}
        >
          <Camera className="w-5 h-5" />
          카메라
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="gap-2 rounded-xl flex-1 h-14"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-5 h-5" />
          갤러리
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleInputChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
}
