import React, { useState, useRef } from 'react';
import { Upload, X, Star, Loader2, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function ImageUploader({ mainImage, additionalImages = [], onMainImageChange, onImagesChange }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
      await uploadFiles(files);
    }
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      await uploadFiles(files);
    }
    e.target.value = '';
  };

  const uploadFiles = async (files) => {
    setUploading(true);
    try {
      const uploadPromises = files.map(file => base44.integrations.Core.UploadFile({ file }));
      const results = await Promise.all(uploadPromises);
      const urls = results.map(r => r.file_url);
      
      // If no main image, set first uploaded as main
      if (!mainImage && urls.length > 0) {
        onMainImageChange(urls[0]);
        if (urls.length > 1) {
          onImagesChange([...additionalImages, ...urls.slice(1)]);
        }
      } else {
        onImagesChange([...additionalImages, ...urls]);
      }
      toast.success(`${urls.length} image(s) uploaded`);
    } catch (error) {
      toast.error('Failed to upload images');
    }
    setUploading(false);
  };

  const setAsMain = (url) => {
    // Current main goes to additional, selected becomes main
    const newAdditional = additionalImages.filter(img => img !== url);
    if (mainImage) {
      newAdditional.unshift(mainImage);
    }
    onMainImageChange(url);
    onImagesChange(newAdditional);
  };

  const removeImage = (url, isMain = false) => {
    if (isMain) {
      // If removing main, promote first additional to main
      if (additionalImages.length > 0) {
        onMainImageChange(additionalImages[0]);
        onImagesChange(additionalImages.slice(1));
      } else {
        onMainImageChange('');
      }
    } else {
      onImagesChange(additionalImages.filter(img => img !== url));
    }
  };

  const allImages = mainImage ? [{ url: mainImage, isMain: true }, ...additionalImages.map(url => ({ url, isMain: false }))] : additionalImages.map(url => ({ url, isMain: false }));

  return (
    <div className="space-y-3">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
          isDragging ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
        {uploading ? (
          <div className="flex items-center justify-center gap-2 py-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#003A70]" />
            <span className="text-sm text-[#6B6B6B]">Uploading...</span>
          </div>
        ) : (
          <div className="py-2">
            <Upload className="w-6 h-6 mx-auto text-[#6B6B6B] mb-1" />
            <p className="text-sm text-[#6B6B6B]">
              Drag & drop images or <span className="text-[#003A70] font-medium">browse</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB each</p>
          </div>
        )}
      </div>

      {/* Image Previews */}
      {allImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {allImages.map((img, index) => (
            <div
              key={img.url}
              className={`relative group rounded-lg overflow-hidden border-2 ${
                img.isMain ? 'border-[#FFD100]' : 'border-gray-200'
              }`}
            >
              <div className="aspect-square bg-gray-100">
                <img
                  src={img.url}
                  alt={`Product ${index + 1}`}
                  className="w-full h-full object-contain"
                />
              </div>
              
              {/* Main Badge */}
              {img.isMain && (
                <div className="absolute top-1 left-1 bg-[#FFD100] text-[#003A70] text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-current" />
                  Main
                </div>
              )}

              {/* Hover Actions */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {!img.isMain && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-7 text-xs px-2"
                    onClick={(e) => { e.stopPropagation(); setAsMain(img.url); }}
                  >
                    <Star className="w-3 h-3 mr-1" />
                    Main
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  className="h-7 w-7 p-0"
                  onClick={(e) => { e.stopPropagation(); removeImage(img.url, img.isMain); }}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {allImages.length > 0 && (
        <p className="text-xs text-[#6B6B6B]">
          {allImages.length} image(s) • Click ★ to set as main product image
        </p>
      )}
    </div>
  );
}