import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@geoshop/lib/supabaseClient";
import { toast } from "sonner";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export default function HireRequestDialog({
  open,
  onOpenChange,
  products,
  defaultName = "",
  defaultEmail = "",
  defaultPhone = "",
}) {
  const [form, setForm] = useState(emptyForm);
  const [selectedEquipment, setSelectedEquipment] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const equipment = useMemo(
    () =>
      products
        .map((product, index) => ({
          id: String(product.id ?? `${product.name ?? "equipment"}-${index}`),
          name: String(product.name ?? "").trim(),
          category: String(product.category ?? "").trim(),
        }))
        .filter((item) => item.name),
    [products],
  );

  useEffect(() => {
    if (!open) return;
    setForm({
      name: defaultName,
      email: defaultEmail,
      phone: defaultPhone,
      message: "",
    });
    setSelectedEquipment([]);
    setErrorMessage("");
  }, [open, defaultName, defaultEmail, defaultPhone]);

  const updateForm = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    const selectedItems = equipment.filter((item) =>
      selectedEquipment.includes(item.id),
    );
    if (!selectedItems.length) {
      setErrorMessage("Select at least one piece of equipment.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("hire-request", {
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
          equipment: selectedItems.map((item) => item.name),
        },
      });

      if (error) {
        console.error("Failed to send GeoShop hire request:", error);
        setErrorMessage("We could not send your request. Please try again later.");
        toast.error("Your hire request could not be sent.");
        return;
      }

      toast.success("Your hire request has been sent.");
      setForm(emptyForm);
      setSelectedEquipment([]);
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to send GeoShop hire request:", error);
      setErrorMessage("We could not send your request. Please try again later.");
      toast.error("Your hire request could not be sent.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Request equipment hire</DialogTitle>
          <DialogDescription>
            Choose the equipment you need and leave your contact details. Our
            team will get back to you about availability and hire rates.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">
              Equipment you would like to hire
            </legend>
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border p-3">
              {equipment.length ? (
                equipment.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-3 rounded px-2 py-2 hover:bg-muted"
                  >
                    <input
                      type="checkbox"
                      value={item.id}
                      checked={selectedEquipment.includes(item.id)}
                      onChange={(event) => {
                        setSelectedEquipment((current) =>
                          event.target.checked
                            ? [...current, item.id]
                            : current.filter((id) => id !== item.id),
                        );
                      }}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <span className="text-sm">
                      {item.name}
                      {item.category && (
                        <span className="ml-2 text-muted-foreground">
                          {item.category}
                        </span>
                      )}
                    </span>
                  </label>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  The equipment list is not available right now. Please try again
                  later.
                </p>
              )}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              Your name
              <input
                autoComplete="name"
                required
                maxLength={120}
                value={form.name}
                onChange={updateForm("name")}
                className="h-10 w-full rounded-md border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              Email address
              <input
                autoComplete="email"
                required
                type="email"
                maxLength={254}
                value={form.email}
                onChange={updateForm("email")}
                className="h-10 w-full rounded-md border bg-background px-3 font-normal"
              />
            </label>
            <label className="space-y-1 text-sm font-medium sm:col-span-2">
              Phone number
              <input
                autoComplete="tel"
                required
                type="tel"
                maxLength={40}
                value={form.phone}
                onChange={updateForm("phone")}
                className="h-10 w-full rounded-md border bg-background px-3 font-normal"
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm font-medium">
            Additional message
            <textarea
              maxLength={2000}
              rows={4}
              value={form.message}
              onChange={updateForm("message")}
              placeholder="Include dates, project location, or other details that will help us."
              className="w-full rounded-md border bg-background px-3 py-2 font-normal"
            />
          </label>

          {errorMessage && (
            <p className="text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || !equipment.length}>
              {submitting ? "Sending request..." : "Send hire request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
