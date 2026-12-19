"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, Edit3, Star, ThumbsUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface ReviewItem {
  id: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  viewerVotedHelpful: boolean;
  createdAt: string;
  userId: string;
  user: { id: string; name: string | null; image: string | null };
}

export function ProductReviews({
  productId,
  initialAvg,
  initialCount,
}: {
  productId: string;
  initialAvg: number;
  initialCount: number;
}) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const [page, setPage] = React.useState(1);
  const [rating, setRating] = React.useState(5);
  const [title, setTitle] = React.useState("");
  const [comment, setComment] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", productId, page],
    queryFn: async () => {
      const res = await fetch(
        `/api/reviews?productId=${encodeURIComponent(productId)}&page=${page}&limit=5`
      );
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json() as Promise<{
        data: {
          reviews: ReviewItem[];
          breakdown: Record<number, number>;
          canReview: boolean;
          existingReviewId: string | null;
        };
        meta: { page: number; total: number; totalPages: number };
      }>;
    },
  });

  const reviews = data?.data?.reviews ?? [];
  const breakdown = data?.data?.breakdown ?? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const totalReviews = data?.meta?.total ?? initialCount;
  const totalPages = data?.meta?.totalPages ?? 1;
  const canReview = data?.data?.canReview ?? false;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingId
            ? { id: editingId, rating, title, comment }
            : { productId, rating, title, comment }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Failed to submit review");
        return;
      }
      toast.success(editingId ? "Review updated!" : "Review posted!");
      setEditingId(null);
      setTitle("");
      setComment("");
      setRating(5);
      await queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Review deleted");
      await queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    }
  }

  async function handleHelpful(id: string) {
    if (!session?.user) {
      toast.info("Please sign in to vote reviews helpful");
      return;
    }
    const res = await fetch(`/api/reviews/${id}/helpful`, { method: "POST" });
    if (res.ok) {
      await queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    }
  }

  return (
    <div className="space-y-8 rounded-3xl border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        {/* Rating Summary & Breakdown */}
        <div className="space-y-4 lg:w-1/3">
          <h2 className="text-2xl font-bold tracking-tight">Customer Reviews</h2>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold">{initialAvg.toFixed(1)}</span>
            <div>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= Math.round(initialAvg)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Based on {totalReviews} review{totalReviews === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = breakdown[stars] ?? 0;
              const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
              return (
                <div key={stars} className="flex items-center gap-2.5 text-xs">
                  <span className="w-7 font-medium">{stars} ★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-muted-foreground">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Review Form + Review List */}
        <div className="flex-1 space-y-6">
          {(canReview || editingId) && (
            <Card className="border-indigo-200/70 bg-muted/30 dark:border-indigo-900/50">
              <CardContent className="p-5">
                <h3 className="mb-3 text-base font-semibold">
                  {editingId ? "Edit Your Review" : "Write a Verified Review"}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Your Rating</Label>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          aria-label={`${s} stars`}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              s <= rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rev-title">Headline</Label>
                    <Input
                      id="rev-title"
                      required
                      placeholder="Summarize your experience"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rev-comment">Review</Label>
                    <Textarea
                      id="rev-comment"
                      required
                      placeholder="Share what you liked or didn't like..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" variant="gradient" disabled={submitting}>
                      {submitting
                        ? "Saving..."
                        : editingId
                          ? "Update Review"
                          : "Submit Review"}
                    </Button>
                    {editingId && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setEditingId(null);
                          setTitle("");
                          setComment("");
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {!canReview && !editingId && (
            <p className="rounded-xl border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
              {session?.user
                ? data?.data?.existingReviewId
                  ? "You have reviewed this product. You can edit or delete your review below."
                  : "Verified customers who have purchased this item can leave a review."
                : "Sign in with an account that purchased this item to write a verified review."}
            </p>
          )}

          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reviews yet.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => {
                const isOwner = session?.user?.id === rev.userId;
                return (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-border bg-background/50 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">
                          {rev.user.name ?? "Shopora Customer"}
                        </span>
                        {rev.isVerifiedPurchase && (
                          <Badge variant="success" className="gap-1 text-[11px]">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified Purchase
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm font-semibold">{rev.title}</p>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {rev.comment}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => handleHelpful(rev.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          rev.viewerVotedHelpful
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Helpful ({rev.helpfulCount})
                      </button>

                      {isOwner && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingId(rev.id);
                              setRating(rev.rating);
                              setTitle(rev.title);
                              setComment(rev.comment);
                            }}
                          >
                            <Edit3 className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => handleDelete(rev.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Delete
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

