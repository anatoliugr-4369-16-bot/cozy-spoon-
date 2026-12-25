"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAllReviews, deleteReview } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Star, Trash2, Loader2 } from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

interface Review {
  _id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export default function ReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteReviewId, setDeleteReviewId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchReviews();
  }, [router]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await getAllReviews();
      setReviews(data);
    } catch (error: any) {
      if (error.message === "Unauthorized") {
        localStorage.removeItem("admin_token");
        router.push("/login");
      } else {
        toast.error("Failed to load reviews");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteReviewId) return;

    try {
      await deleteReview(deleteReviewId);
      toast.success("Review deleted successfully");
      setDeleteReviewId(null);
      fetchReviews();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete review");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const stats = {
    total: reviews.length,
    averageRating:
      reviews.length > 0
        ? (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        : "0.0",
    fiveStar: reviews.filter((r) => r.rating === 5).length,
    fourStar: reviews.filter((r) => r.rating === 4).length,
    threeStar: reviews.filter((r) => r.rating === 3).length,
    twoStar: reviews.filter((r) => r.rating === 2).length,
    oneStar: reviews.filter((r) => r.rating === 1).length,
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-12 w-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Reviews Management</h1>
          <p className="text-zinc-400">View and manage customer reviews</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Total Reviews</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
                </div>
                <Star className="h-8 w-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Average Rating</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-2xl font-bold text-amber-500">{stats.averageRating}</p>
                    <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                  </div>
                </div>
                <div className="bg-amber-900/20 p-3 rounded-lg">
                  <span className="text-amber-500 font-bold">⭐</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">5 Star Reviews</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">{stats.fiveStar}</p>
                </div>
                <div className="bg-green-900/20 p-3 rounded-lg">
                  <span className="text-green-500 font-bold">⭐⭐⭐⭐⭐</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">1-3 Star Reviews</p>
                  <p className="text-2xl font-bold text-red-400 mt-1">
                    {stats.oneStar + stats.twoStar + stats.threeStar}
                  </p>
                </div>
                <div className="bg-red-900/20 p-3 rounded-lg">
                  <span className="text-red-500 font-bold">⚠️</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reviews Table */}
        <Card className="bg-zinc-950 border-zinc-800">
          <CardContent className="p-0">
            {reviews.length === 0 ? (
              <div className="text-center py-12">
                <Star className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
                <p className="text-zinc-400">No reviews found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                      <TableHead className="text-white">Customer</TableHead>
                      <TableHead className="text-white">Rating</TableHead>
                      <TableHead className="text-white">Comment</TableHead>
                      <TableHead className="text-white">Date</TableHead>
                      <TableHead className="text-right text-white">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((review) => (
                      <TableRow
                        key={review._id}
                        className="border-zinc-800 hover:bg-zinc-900/50"
                      >
                        <TableCell className="text-white font-medium">
                          {review.customerName}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={16}
                                className={
                                  i < review.rating
                                    ? "text-amber-500 fill-amber-500"
                                    : "text-zinc-600"
                                }
                              />
                            ))}
                            <span className="ml-2 text-zinc-400 text-sm">
                              ({review.rating}/5)
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-zinc-300 max-w-md">
                          <p className="line-clamp-2">{review.comment}</p>
                        </TableCell>
                        <TableCell className="text-zinc-400 text-sm">
                          {formatDate(review.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setDeleteReviewId(review._id)}
                                className="bg-red-900/30 hover:bg-red-900/50 text-red-400 border-red-800"
                              >
                                <Trash2 size={14} className="mr-1" />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-zinc-950 border-zinc-800 text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Review</AlertDialogTitle>
                                <AlertDialogDescription className="text-zinc-400">
                                  Are you sure you want to delete this review from{" "}
                                  <strong>{review.customerName}</strong>? This action cannot be
                                  undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="border-zinc-700">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={handleDelete}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
