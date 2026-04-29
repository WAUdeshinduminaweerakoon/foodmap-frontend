import { useRef, useState } from 'react';
import { FiUploadCloud, FiX, FiImage } from 'react-icons/fi';
import { validateFile } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ImageUpload({
  label = 'Upload Images',
  maxFiles = 1,
  maxMB = 3,
  value = [],         // array of { preview, file } or url strings
  onChange,
  className = ''
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const arr = Array.from(files);
    const remaining = maxFiles - value.length;
    if (remaining <= 0) { toast.error(`Max ${maxFiles} image${maxFiles > 1 ? 's' : ''} allowed`); return; }

    const valid = [];
    for (const f of arr.slice(0, remaining)) {
      const err = validateFile(f, maxMB);
      if (err) { toast.error(`${f.name}: ${err}`); continue; }
      valid.push({ file: f, preview: URL.createObjectURL(f) });
    }
    if (valid.length) onChange?.([...value, ...valid]);
  };

  const remove = (idx) => {
    const next = value.filter((_, i) => i !== idx);
    onChange?.(next);
  };

  const getPreview = (item) => (typeof item === 'string' ? item : item.preview);

  return (
    <div className={className}>
      {label && <label className="block text-sm font-semibold text-stone-700 mb-2">{label}</label>}

      {/* Drop zone */}
      {value.length < maxFiles && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all
            ${dragging ? 'border-saffron-400 bg-saffron-50' : 'border-stone-300 hover:border-saffron-300 hover:bg-amber-50'}`}>
          <FiUploadCloud className="mx-auto mb-2 text-3xl text-stone-400" />
          <p className="text-sm font-medium text-stone-600">Drop images here or <span className="text-saffron-600">browse</span></p>
          <p className="text-xs text-stone-400 mt-1">JPEG, PNG, WebP · Max {maxMB}MB each · {value.length}/{maxFiles}</p>
          <input ref={inputRef} type="file" accept="image/*" multiple hidden
            onChange={e => handleFiles(e.target.files)} />
        </div>
      )}

      {/* Previews */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mt-3">
          {value.map((item, i) => (
            <div key={i} className="relative group aspect-square rounded-xl overflow-hidden bg-stone-100">
              <img src={getPreview(item)} alt="" className="w-full h-full object-cover" />
              <button type="button" onClick={() => remove(i)}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow">
                <FiX size={12} />
              </button>
              {i === 0 && maxFiles > 1 && (
                <span className="absolute bottom-1.5 left-1.5 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded-full font-semibold">Cover</span>
              )}
            </div>
          ))}
          {/* Empty slots */}
          {value.length < maxFiles && Array.from({ length: Math.min(maxFiles - value.length, 3) }).map((_, i) => (
            <div key={`e-${i}`} onClick={() => inputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-stone-200 flex items-center justify-center cursor-pointer hover:border-saffron-300 transition-colors">
              <FiImage className="text-stone-300 text-2xl" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}