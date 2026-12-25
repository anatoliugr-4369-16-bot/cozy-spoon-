"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getMenu, getMenuAdmin, updateMenuItem, createMenuItem, deleteMenuItem, logout } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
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
import { Pencil, Trash2, Plus } from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import ProtectedRoute from "@/components/protected-route";

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image?: string;
  available: boolean;
}

const CATEGORIES = ["Ethiopian", "International", "Drinks", "Fasting", "Other"];

function MenuContent() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "Ethiopian",
    description: "",
    image: "",
    available: true,
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    price: "",
    category: "Ethiopian",
    description: "",
    image: "",
    available: true,
  });

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const items = await getMenuAdmin();
      console.log("Menu items fetched:", items);
      setMenuItems(items || []);
    } catch (error: any) {
      console.error("Error fetching menu items:", error);
      if (error.message === "Unauthorized") {
        localStorage.removeItem("admin_token");
        router.push("/login");
      } else {
        toast.error(`Failed to load menu items: ${error.message || "Unknown error"}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditSelectChange = (name: string, value: string) => {
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("admin_token");
      if (!token) {
        router.push("/login");
        return;
      }

      const newItem = {
        ...formData,
        price: parseFloat(formData.price),
      };

      const createdItem = await createMenuItem(newItem);
      setMenuItems(prev => [createdItem, ...prev]);
      toast.success("Menu item added successfully");

      // Reset form
      setFormData({
        name: "",
        price: "",
        category: "Ethiopian",
        description: "",
        image: "",
        available: true,
      });
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Failed to add menu item");
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setEditFormData({
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      description: item.description,
      image: item.image || "",
      available: item.available,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const token = localStorage.getItem("admin_token");
      if (!token) {
        router.push("/login");
        return;
      }

      const updatedItem = {
        ...editFormData,
        price: parseFloat(editFormData.price),
      };

      await updateMenuItem(editingItem._id, updatedItem);
      setMenuItems(prev => prev.map(item => item._id === editingItem._id ? { ...item, ...updatedItem } : item));
      toast.success("Menu item updated successfully");
      setEditingItem(null);
      setIsEditDialogOpen(false);
    } catch (error) {
      toast.error("Failed to update menu item");
    }
  };

  const handleDelete = async () => {
    if (!deleteItemId) return;

    try {
      const token = localStorage.getItem("admin_token");
      if (!token) {
        router.push("/login");
        return;
      }

      await deleteMenuItem(deleteItemId);
      setMenuItems(prev => prev.filter(item => item._id !== deleteItemId));
      toast.success("Menu item deleted successfully");
      setDeleteItemId(null);
    } catch (error) {
      toast.error("Failed to delete menu item");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />

      <div className="min-h-screen bg-black p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white">Menu Management</h1>
              <p className="text-zinc-400 mt-1">
                Manage your restaurant menu items
              </p>
            </div>
            <div className="flex gap-3">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-amber-600 hover:bg-amber-700 gap-2">
                    <Plus size={18} />
                    Add New Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Menu Item</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Item Name *</Label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="bg-zinc-900 border-zinc-700"
                          placeholder="Enter item name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="price">Price (ETB) *</Label>
                        <Input
                          id="price"
                          name="price"
                          type="number"
                          step="0.01"
                          value={formData.price}
                          onChange={handleInputChange}
                          className="bg-zinc-900 border-zinc-700"
                          placeholder="0.00"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) =>
                          handleSelectChange("category", value)
                        }
                      >
                        <SelectTrigger className="bg-zinc-900 border-zinc-700">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-700">
                          {CATEGORIES.map((cat) => (
                            <SelectItem
                              key={cat}
                              value={cat}
                              className="hover:bg-zinc-800 text-white"
                            >
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        className="bg-zinc-900 border-zinc-700 min-h-[100px]"
                        placeholder="Enter item description"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="image">Image URL (Optional)</Label>
                      <Input
                        id="image"
                        name="image"
                        value={formData.image}
                        onChange={handleInputChange}
                        className="bg-zinc-900 border-zinc-700"
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <DialogClose asChild>
                        <Button
                          type="button"
                          variant="outline"
                          className="border-zinc-700"
                        >
                          Cancel
                        </Button>
                      </DialogClose>
                      <Button
                        type="submit"
                        className="bg-amber-600 hover:bg-amber-700"
                      >
                        Add Item
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>

              <Button
                variant="outline"
                onClick={handleLogout}
                className="border-zinc-700"
              >
                Logout
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-400">Total Items</p>
                    <p className="text-2xl font-bold text-white mt-1">
                      {menuItems.length}
                    </p>
                  </div>
                  <div className="bg-amber-600/20 p-3 rounded-lg">
                    <Plus className="h-6 w-6 text-amber-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-400">Active Items</p>
                    <p className="text-2xl font-bold text-white mt-1">
                      {menuItems.filter((item) => item.available).length}
                    </p>
                  </div>
                  <div className="bg-green-600/20 p-3 rounded-lg">
                    <span className="text-green-500 font-bold">✓</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-400">Categories</p>
                    <p className="text-2xl font-bold text-white mt-1">
                      {new Set(menuItems.map((item) => item.category)).size}
                    </p>
                  </div>
                  <div className="bg-blue-600/20 p-3 rounded-lg">
                    <span className="text-blue-500 font-bold">#</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-400">Avg Price</p>
                    <p className="text-2xl font-bold text-white mt-1">
                      {menuItems.length > 0
                        ? `ETB ${(menuItems.reduce((sum, item) => sum + item.price, 0) / menuItems.length).toFixed(2)}`
                        : "ETB 0.00"}
                    </p>
                  </div>
                  <div className="bg-purple-600/20 p-3 rounded-lg">
                    <span className="text-purple-500 font-bold">₦</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Menu Table */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardContent className="p-0">
              {menuItems.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-zinc-400 mb-4">No menu items found</div>
                  <Button
                    onClick={() => setIsDialogOpen(true)}
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    Add Your First Item
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                        <TableHead className="text-white">Name</TableHead>
                        <TableHead className="text-white">Price</TableHead>
                        <TableHead className="text-white">Category</TableHead>
                        <TableHead className="text-white">Status</TableHead>
                        <TableHead className="text-white">
                          Description
                        </TableHead>
                        <TableHead className="text-right text-white">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {menuItems.map((item) => (
                        <TableRow
                          key={item._id}
                          className="border-zinc-800 hover:bg-zinc-900/50"
                        >
                          <TableCell className="font-medium text-white">
                            {item.name}
                          </TableCell>
                          <TableCell className="text-amber-500 font-bold">
                            {item.price.toFixed(2)} ETB
                          </TableCell>
                          <TableCell>
                            <span className="px-3 py-1 rounded-full text-xs bg-zinc-800 text-zinc-300">
                              {item.category}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span
                              className={`px-3 py-1 rounded-full text-xs ${item.available ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400"}`}
                            >
                              {item.available ? "Available" : "Unavailable"}
                            </span>
                          </TableCell>
                          <TableCell className="text-zinc-400 max-w-xs truncate">
                            {item.description || "No description"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEdit(item)}
                                className="border-zinc-700 hover:bg-zinc-800"
                              >
                                <Pencil size={14} className="mr-1" />
                                Edit
                              </Button>

                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => setDeleteItemId(item._id)}
                                    className="bg-red-900/30 hover:bg-red-900/50 text-red-400 border-red-800"
                                  >
                                    <Trash2 size={14} className="mr-1" />
                                    Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="bg-zinc-950 border-zinc-800 text-white">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Delete Menu Item
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-zinc-400">
                                      Are you sure you want to delete "
                                      {item.name}"? This action cannot be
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
                            </div>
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
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
          </DialogHeader>
          {editingItem && (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Item Name *</Label>
                  <Input
                    id="edit-name"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditInputChange}
                    className="bg-zinc-900 border-zinc-700"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-price">Price (ETB) *</Label>
                  <Input
                    id="edit-price"
                    name="price"
                    type="number"
                    step="0.01"
                    value={editFormData.price}
                    onChange={handleEditInputChange}
                    className="bg-zinc-900 border-zinc-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-category">Category</Label>
                <Select
                  value={editFormData.category}
                  onValueChange={(value) =>
                    handleEditSelectChange("category", value)
                  }
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-700">
                    {CATEGORIES.map((cat) => (
                      <SelectItem
                        key={cat}
                        value={cat}
                        className="hover:bg-zinc-800 text-white"
                      >
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditInputChange}
                  className="bg-zinc-900 border-zinc-700 min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-image">Image URL</Label>
                <Input
                  id="edit-image"
                  name="image"
                  value={editFormData.image}
                  onChange={handleEditInputChange}
                  className="bg-zinc-900 border-zinc-700"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Label htmlFor="edit-available" className="text-sm">
                  Available
                </Label>
                <input
                  type="checkbox"
                  id="edit-available"
                  checked={editFormData.available}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      available: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  className="border-zinc-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  Update Item
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function MenuPage() {
  return <MenuContent />;
}
