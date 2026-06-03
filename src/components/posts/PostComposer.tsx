"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { usePostStore } from "@/store/usePostStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

interface PostComposerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

export function PostComposer({ open, onOpenChange, onSuccess }: PostComposerProps) {
  const { user } = useAuthStore();
  const { createPost } = usePostStore();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) return null;

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;
    setIsSubmitting(true);
    await createPost(user.id, content.trim());
    setContent("");
    setIsSubmitting(false);
    onSuccess?.();
  };

  if (open !== undefined) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Buat Post</DialogTitle>
          </DialogHeader>
          <div className="flex gap-3">
            <Avatar className="size-10 shrink-0">
              <AvatarImage src={user.avatar ?? undefined} />
              <AvatarFallback>{user.name[0]}</AvatarFallback>
            </Avatar>
            <Textarea
              placeholder="Apa yang sedang kamu pikirkan?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[120px]"
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSubmit} disabled={!content.trim() || isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin mr-2" />}
              Post
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-3">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={user.avatar ?? undefined} />
          <AvatarFallback>{user.name[0]}</AvatarFallback>
        </Avatar>
        <Textarea
          placeholder="Apa yang sedang kamu pikirkan?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-[80px]"
        />
      </CardHeader>
      <CardContent className="flex justify-end pb-3 pt-0">
        <Button onClick={handleSubmit} disabled={!content.trim() || isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin mr-2" />}
          Post
        </Button>
      </CardContent>
    </Card>
  );
}