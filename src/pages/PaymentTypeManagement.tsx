import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Plus, Pencil } from "lucide-react";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

interface PaymentType {
  id: number;
  type: string;
  createdAt?: string;
  updatedAt?: string;
  active?: boolean;
}

const PaymentTypeManagement = () => {
  const [types, setTypes] = useState<PaymentType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [typeName, setTypeName] = useState("");

  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchTypes = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await axios.get("http://localhost:9001/api/paymenttype", { headers });
      // backend returns array of { id, type, ... }
      setTypes(res.data || []);
    } catch (error: any) {
      console.error("Error fetching payment types:", error);
      toast.error(error?.response?.data?.message || "Failed to load payment types");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!typeName.trim()) {
      toast.error("Please enter a payment type name");
      return;
    }

    try {
      const token = localStorage.getItem("jwt_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const payload = { type: typeName.trim() }; // backend expects { type: "..." }

      if (editMode && editingId) {
        await axios.put(`http://localhost:9001/api/paymenttype/${editingId}`, payload, { headers });
        toast.success("Payment type updated!");
      } else {
        await axios.post("http://localhost:9001/api/paymenttype", payload, { headers });
        toast.success("Payment type added!");
      }

      setIsModalOpen(false);
      setTypeName("");
      setEditMode(false);
      setEditingId(null);
      fetchTypes();
    } catch (error: any) {
      console.error("Error saving payment type:", error);
      toast.error(error?.response?.data?.message || "Failed to save payment type");
    }
  };

  // NOTE: backend currently exposes GET / POST / PUT — no DELETE.
  // If/when backend adds DELETE, we can re-enable a delete flow.
  const openEditModal = (item: PaymentType) => {
    setEditMode(true);
    setEditingId(item.id);
    setTypeName(item.type);
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setEditMode(false);
    setEditingId(null);
    setTypeName("");
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Payment Type Management</h1>
            <p className="text-muted-foreground">Manage all available payment methods for your expenses</p>
          </div>
          <Button className="gap-2" onClick={openAddModal}>
            <Plus className="h-4 w-4" /> Add Payment Type
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))
          ) : types.length === 0 ? (
            <p className="text-center text-muted-foreground col-span-full">
              No payment types found. Add one to get started.
            </p>
          ) : (
            types.map((item) => (
              <Card key={item.id} className="p-4 flex justify-between items-start animate-fade-in">
                <div>
                  <h3 className="font-semibold text-foreground">{item.type}</h3>
                  {/* optionally show small meta */}
                  <p className="text-xs text-muted-foreground mt-1">ID: {item.id}</p>
                </div>

                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openEditModal(item)}>
                    <Pencil className="h-4 w-4 text-primary" />
                  </Button>
                  {/* Delete disabled — backend currently has no DELETE endpoint.
                      If you want to remove items, implement delete on the backend
                      and we can add the button back with axios.delete. */}
                </div>
              </Card>
            ))
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editMode ? "Edit Payment Type" : "Add New Payment Type"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>Name</Label>
              <Input
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                placeholder="e.g. UPI, Card, Cash"
              />
            </div>
          </div>
          <DialogFooter className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{editMode ? "Update" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PaymentTypeManagement;
