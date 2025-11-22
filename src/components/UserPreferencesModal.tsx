import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { userApi } from "@/api/user";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  open: boolean;
  onClose: () => void;
}

export const UserPreferencesModal = ({ open, onClose }: Props) => {
  const { user, refreshUser } = useAuth();
  const [day, setDay] = useState<number>(user?.monthStartDay || 1);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (day < 1 || day > 28) {
      toast.error("Month start day must be between 1 and 28.");
      return;
    }
    try {
      setLoading(true);
      await userApi.updateMonthStartDay(day);
      await refreshUser();
      toast.success(`Financial month start updated to day ${day}`);
      onClose();
    } catch (err: any) {
      console.error("Error updating preferences:", err);
      toast.error("Failed to update preferences. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Financial Preferences</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div>
            <Label htmlFor="monthStartDay">Month Start Day</Label>
            <Input
              id="monthStartDay"
              type="number"
              min={1}
              max={28}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
            />
            <p className="text-sm text-muted-foreground mt-2">
              This defines when your financial month begins (1–28).
            </p>
          </div>
        </div>

        <DialogFooter className="mt-6 flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
