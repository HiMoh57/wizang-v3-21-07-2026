import { useState, useRef, useEffect } from "react";
import { Search, Mic, Paperclip, Send, X } from "lucide-react";
import { toast } from "sonner";

interface UploadedFile {
  file: File;
  previewUrl: string;
}

interface ChatInterfaceProps {
  onSearch: (query: string, files?: File[]) => void;
  isLoading?: boolean;
  hasResults?: boolean;
  disabled?: boolean;
}

export const ChatInterface = ({ onSearch, isLoading = false, hasResults = false, disabled = false }: ChatInterfaceProps) => {
  const [query, setQuery] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Revoke all object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      uploadedFiles.forEach(uf => URL.revokeObjectURL(uf.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    if (query.trim() || uploadedFiles.length > 0) {
      onSearch(query, uploadedFiles.map(uf => uf.file));
      setQuery("");
      // Revoke all preview URLs before clearing
      uploadedFiles.forEach(uf => URL.revokeObjectURL(uf.previewUrl));
      setUploadedFiles([]);
    }
  };

  const handleMicClick = async () => {
    if (disabled) return;
    
    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          // Convert to text (you can implement speech-to-text here)
          toast.success("Voice recording saved! (Speech-to-text coming soon)");
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
        toast.info("Recording started...");
      } catch (error) {
        toast.error("Failed to access microphone");
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newUploadedFiles = files.map(file => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setUploadedFiles(prev => [...prev, ...newUploadedFiles]);
      toast.success(`${files.length} file(s) uploaded`);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => {
      // Revoke the object URL for the removed file
      URL.revokeObjectURL(prev[index].previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Main Content Area */}
      {!hasResults && (
        <div className="flex-1 flex items-center justify-center px-4 md:px-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl md:text-5xl font-bold text-foreground">Hi there!</h1>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground">How can I help you?</h2>
          </div>
        </div>
      )}

      {/* Search Input Area */}
      <div className="p-4 md:p-8 pb-6 md:pb-12">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-3">
          {/* Uploaded Files Preview */}
          {uploadedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {uploadedFiles.map((uploadedFile, index) => {
                const isImage = uploadedFile.file.type.startsWith('image/');
                
                return (
                  <div
                    key={index}
                    className="relative group bg-secondary/50 rounded-lg p-2"
                  >
                    {isImage ? (
                      <div className="flex flex-col gap-1">
                        <img
                          src={uploadedFile.previewUrl}
                          alt={uploadedFile.file.name}
                          className="w-24 h-24 object-cover rounded"
                        />
                        <span className="text-xs truncate max-w-[96px]">{uploadedFile.file.name}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-2 py-1">
                        <Paperclip className="w-4 h-4" />
                        <span className="text-sm truncate max-w-[150px]">{uploadedFile.file.name}</span>
                      </div>
                    )}
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 p-3 md:p-4 rounded-2xl border border-border/50 bg-background shadow-lg">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask me anything..."
              disabled={disabled}
              className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            />

            <button
              type="button"
              onClick={handleMicClick}
              disabled={disabled}
              className="p-2 hover:bg-secondary/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Mic className={`w-5 h-5 ${isRecording ? "text-destructive animate-pulse" : "text-muted-foreground"}`} />
            </button>

            <label className={`p-2 hover:bg-secondary/50 rounded-lg transition-colors ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>
              <Paperclip className="w-5 h-5 text-muted-foreground" />
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                disabled={disabled}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={disabled || isLoading || (!query.trim() && uploadedFiles.length === 0)}
              className="p-2 bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5 text-primary-foreground" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
