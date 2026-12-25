"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAllContacts } from "@/lib/api";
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
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mail, Phone, User, Eye, Loader2 } from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

interface Contact {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export default function MessagesPage() {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchContacts();
  }, [router]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const data = await getAllContacts();
      setContacts(data);
    } catch (error: any) {
      if (error.message === "Unauthorized") {
        localStorage.removeItem("admin_token");
        router.push("/login");
      } else {
        toast.error("Failed to load messages");
      }
    } finally {
      setLoading(false);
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
    total: contacts.length,
    today: contacts.filter((c) => {
      const today = new Date();
      const contactDate = new Date(c.createdAt);
      return (
        contactDate.getDate() === today.getDate() &&
        contactDate.getMonth() === today.getMonth() &&
        contactDate.getFullYear() === today.getFullYear()
      );
    }).length,
    thisWeek: contacts.filter((c) => {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(c.createdAt) >= weekAgo;
    }).length,
    withPhone: contacts.filter((c) => c.phone && c.phone.trim() !== "").length,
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
          <h1 className="text-3xl font-bold text-white mb-2">Messages</h1>
          <p className="text-zinc-400">View customer contact form submissions</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Total Messages</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
                </div>
                <MessageSquare className="h-8 w-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Today</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">{stats.today}</p>
                </div>
                <div className="bg-blue-900/20 p-3 rounded-lg">
                  <span className="text-blue-500 font-bold">📅</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">This Week</p>
                  <p className="text-2xl font-bold text-purple-400 mt-1">{stats.thisWeek}</p>
                </div>
                <div className="bg-purple-900/20 p-3 rounded-lg">
                  <span className="text-purple-500 font-bold">📆</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">With Phone</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">{stats.withPhone}</p>
                </div>
                <div className="bg-green-900/20 p-3 rounded-lg">
                  <Phone className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Messages Table */}
        <Card className="bg-zinc-950 border-zinc-800">
          <CardContent className="p-0">
            {contacts.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
                <p className="text-zinc-400">No messages found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-zinc-800 hover:bg-zinc-900/50">
                      <TableHead className="text-white">Name</TableHead>
                      <TableHead className="text-white">Email</TableHead>
                      <TableHead className="text-white">Phone</TableHead>
                      <TableHead className="text-white">Message</TableHead>
                      <TableHead className="text-white">Date</TableHead>
                      <TableHead className="text-white">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contacts.map((contact) => (
                      <TableRow
                        key={contact._id}
                        className="border-zinc-800 hover:bg-zinc-900/50"
                      >
                        <TableCell className="text-white font-medium">
                          <div className="flex items-center gap-2">
                            <User size={16} className="text-zinc-500" />
                            {contact.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Mail size={16} className="text-zinc-500" />
                            <a
                              href={`mailto:${contact.email}`}
                              className="text-blue-400 hover:text-blue-300 hover:underline"
                            >
                              {contact.email}
                            </a>
                          </div>
                        </TableCell>
                        <TableCell>
                          {contact.phone ? (
                            <div className="flex items-center gap-2">
                              <Phone size={16} className="text-zinc-500" />
                              <a
                                href={`tel:${contact.phone}`}
                                className="text-green-400 hover:text-green-300 hover:underline"
                              >
                                {contact.phone}
                              </a>
                            </div>
                          ) : (
                            <span className="text-zinc-600">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-zinc-300 max-w-md">
                          <p className="line-clamp-2">{contact.message}</p>
                        </TableCell>
                        <TableCell className="text-zinc-400 text-sm">
                          {formatDate(contact.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <button
                                onClick={() => setSelectedContact(contact)}
                                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-md text-sm text-white transition-colors flex items-center gap-1"
                              >
                                <Eye size={14} />
                                View
                              </button>
                            </DialogTrigger>
                            <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Message Details</DialogTitle>
                              </DialogHeader>
                              {selectedContact && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm text-zinc-400 mb-1">Name</p>
                                      <div className="flex items-center gap-2">
                                        <User size={16} className="text-zinc-500" />
                                        <p className="text-white font-medium">
                                          {selectedContact.name}
                                        </p>
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-sm text-zinc-400 mb-1">Email</p>
                                      <div className="flex items-center gap-2">
                                        <Mail size={16} className="text-zinc-500" />
                                        <a
                                          href={`mailto:${selectedContact.email}`}
                                          className="text-blue-400 hover:text-blue-300 hover:underline"
                                        >
                                          {selectedContact.email}
                                        </a>
                                      </div>
                                    </div>
                                    {selectedContact.phone && (
                                      <div>
                                        <p className="text-sm text-zinc-400 mb-1">Phone</p>
                                        <div className="flex items-center gap-2">
                                          <Phone size={16} className="text-zinc-500" />
                                          <a
                                            href={`tel:${selectedContact.phone}`}
                                            className="text-green-400 hover:text-green-300 hover:underline"
                                          >
                                            {selectedContact.phone}
                                          </a>
                                        </div>
                                      </div>
                                    )}
                                    <div>
                                      <p className="text-sm text-zinc-400 mb-1">Date</p>
                                      <p className="text-white">
                                        {formatDate(selectedContact.createdAt)}
                                      </p>
                                    </div>
                                  </div>

                                  <div>
                                    <p className="text-sm text-zinc-400 mb-2">Message</p>
                                    <div className="p-4 bg-zinc-900 rounded-lg">
                                      <p className="text-white whitespace-pre-wrap">
                                        {selectedContact.message}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex gap-2">
                                    <a
                                      href={`mailto:${selectedContact.email}`}
                                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm transition-colors flex items-center gap-2"
                                    >
                                      <Mail size={16} />
                                      Reply via Email
                                    </a>
                                    {selectedContact.phone && (
                                      <a
                                        href={`tel:${selectedContact.phone}`}
                                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm transition-colors flex items-center gap-2"
                                      >
                                        <Phone size={16} />
                                        Call
                                      </a>
                                    )}
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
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
