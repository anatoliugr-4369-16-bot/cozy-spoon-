"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAllOrders, updateOrderStatus } from "@/lib/api";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Package, Eye, Loader2 } from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

interface OrderItem {
  menuItem: {
    _id: string;
    name: string;
    price: number;
  };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "preparing" | "ready" | "delivered" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "bg-yellow-900/30 text-yellow-400" },
  { value: "preparing", label: "Preparing", color: "bg-blue-900/30 text-blue-400" },
  { value: "ready", label: "Ready", color: "bg-purple-900/30 text-purple-400" },
  { value: "delivered", label: "Delivered", color: "bg-green-900/30 text-green-400" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-900/30 text-red-400" },
];

// Pickup orders are saved with "Pickup" (plus optional notes) as the address
const getOrderType = (address: string) =>
  address === "Pickup" || address.startsWith("Pickup (Notes:") ? "Pickup" : "Delivery";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchOrders();
  }, [router]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await getAllOrders();
      setOrders(data);
    } catch (error: any) {
      if (error.message === "Unauthorized") {
        localStorage.removeItem("admin_token");
        router.push("/login");
      } else {
        toast.error("Failed to load orders");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success("Order status updated");
      fetchOrders();
    } catch (error: any) {
      toast.error(error.message || "Failed to update order status");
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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-ET", {
      style: "currency",
      currency: "ETB",
      minimumFractionDigits: 2,
    }).format(price);
  };

  const filteredOrders = orders.filter(
    (order) => statusFilter === "all" || order.status === statusFilter
  );

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    preparing: orders.filter((o) => o.status === "preparing").length,
    ready: orders.filter((o) => o.status === "ready").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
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
          <h1 className="text-3xl font-bold text-white mb-2">Orders Management</h1>
          <p className="text-zinc-400">Manage and track all customer orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Total Orders</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
                </div>
                <Package className="h-8 w-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Pending</p>
                  <p className="text-2xl font-bold text-yellow-400 mt-1">{stats.pending}</p>
                </div>
                <div className="bg-yellow-900/20 p-3 rounded-lg">
                  <span className="text-yellow-500 font-bold">⏳</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Preparing</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">{stats.preparing}</p>
                </div>
                <div className="bg-blue-900/20 p-3 rounded-lg">
                  <span className="text-blue-500 font-bold">👨‍🍳</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Ready</p>
                  <p className="text-2xl font-bold text-purple-400 mt-1">{stats.ready}</p>
                </div>
                <div className="bg-purple-900/20 p-3 rounded-lg">
                  <span className="text-purple-500 font-bold">✓</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Delivered</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">{stats.delivered}</p>
                </div>
                <div className="bg-green-900/20 p-3 rounded-lg">
                  <span className="text-green-500 font-bold">✓</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 bg-zinc-900 border-zinc-700">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700">
              <SelectItem value="all" className="hover:bg-zinc-800 text-white">
                All Orders
              </SelectItem>
              {STATUS_OPTIONS.map((status) => (
                <SelectItem
                  key={status.value}
                  value={status.value}
                  className="hover:bg-zinc-800 text-white"
                >
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Orders Table */}
        <Card className="bg-zinc-950 border-zinc-800">
          <CardContent className="p-0">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
                <p className="text-zinc-400">No orders found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                      <TableHead className="text-white">Order ID</TableHead>
                      <TableHead className="text-white">Customer</TableHead>
                      <TableHead className="text-white">Phone</TableHead>
                      <TableHead className="text-white">Type</TableHead>
                      <TableHead className="text-white">Items</TableHead>
                      <TableHead className="text-white">Total</TableHead>
                      <TableHead className="text-white">Status</TableHead>
                      <TableHead className="text-white">Date</TableHead>
                      <TableHead className="text-white">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => {
                      const statusConfig = STATUS_OPTIONS.find(
                        (s) => s.value === order.status
                      ) || STATUS_OPTIONS[0];

                      return (
                        <TableRow
                          key={order._id}
                          className="border-zinc-800 hover:bg-zinc-900/50"
                        >
                          <TableCell className="font-mono text-xs text-zinc-400">
                            {order._id.slice(-8)}
                          </TableCell>
                          <TableCell className="text-white font-medium">
                            {order.customerName}
                          </TableCell>
                          <TableCell className="text-zinc-400">{order.phone}</TableCell>
                          <TableCell>
                            <Badge className="bg-zinc-800 text-zinc-300">
                              {getOrderType(order.address)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-zinc-400">
                            {order.items.length} item(s)
                          </TableCell>
                          <TableCell className="text-amber-500 font-bold">
                            {formatPrice(order.totalAmount)}
                          </TableCell>
                          <TableCell>
                            <Badge className={statusConfig.color}>
                              {statusConfig.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-zinc-400 text-sm">
                            {formatDate(order.createdAt)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Select
                                value={order.status}
                                onValueChange={(value) =>
                                  handleStatusChange(order._id, value)
                                }
                              >
                                <SelectTrigger className="w-32 h-8 text-xs bg-zinc-900 border-zinc-700">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-zinc-900 border-zinc-700">
                                  {STATUS_OPTIONS.map((status) => (
                                    <SelectItem
                                      key={status.value}
                                      value={status.value}
                                      className="hover:bg-zinc-800 text-white"
                                    >
                                      {status.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSelectedOrder(order)}
                                    className="border-zinc-700 hover:bg-zinc-800"
                                  >
                                    <Eye size={14} className="mr-1" />
                                    View
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Order Details</DialogTitle>
                                  </DialogHeader>
                                  {selectedOrder && (
                                    <div className="space-y-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <p className="text-sm text-zinc-400">Customer Name</p>
                                          <p className="text-white font-medium">
                                            {selectedOrder.customerName}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-sm text-zinc-400">Phone</p>
                                          <p className="text-white font-medium">
                                            {selectedOrder.phone}
                                          </p>
                                        </div>
                                        <div className="col-span-2">
                                          <p className="text-sm text-zinc-400">Order Type</p>
                                          <p className="text-white font-medium">
                                            {getOrderType(selectedOrder.address)}
                                          </p>
                                        </div>
                                        <div className="col-span-2">
                                          <p className="text-sm text-zinc-400">Address</p>
                                          <p className="text-white font-medium">
                                            {selectedOrder.address}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-sm text-zinc-400">Status</p>
                                          <Badge className={statusConfig.color}>
                                            {statusConfig.label}
                                          </Badge>
                                        </div>
                                        <div>
                                          <p className="text-sm text-zinc-400">Total Amount</p>
                                          <p className="text-amber-500 font-bold text-lg">
                                            {formatPrice(selectedOrder.totalAmount)}
                                          </p>
                                        </div>
                                      </div>

                                      <div>
                                        <p className="text-sm text-zinc-400 mb-2">Order Items</p>
                                        <div className="space-y-2">
                                          {selectedOrder.items.map((item, index) => (
                                            <div
                                              key={index}
                                              className="flex justify-between items-center p-3 bg-zinc-900 rounded-lg"
                                            >
                                              <div>
                                                <p className="text-white font-medium">
                                                  {typeof item.menuItem === 'object' && item.menuItem?.name
                                                    ? item.menuItem.name
                                                    : typeof item.menuItem === 'string'
                                                    ? `Item ID: ${item.menuItem.slice(-8)}`
                                                    : "Unknown Item"}
                                                </p>
                                                <p className="text-sm text-zinc-400">
                                                  Quantity: {item.quantity} ×{" "}
                                                  {formatPrice(item.price)}
                                                </p>
                                              </div>
                                              <p className="text-amber-500 font-bold">
                                                {formatPrice(item.price * item.quantity)}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>

                                      <div className="text-sm text-zinc-400">
                                        <p>Order Date: {formatDate(selectedOrder.createdAt)}</p>
                                        {selectedOrder.updatedAt !== selectedOrder.createdAt && (
                                          <p>Last Updated: {formatDate(selectedOrder.updatedAt)}</p>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </DialogContent>
                              </Dialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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
