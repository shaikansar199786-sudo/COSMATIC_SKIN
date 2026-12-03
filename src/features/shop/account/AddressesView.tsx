"use client";

import React, { useState, useEffect } from "react";
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Star,
  Check,
  Phone,
  User as UserIcon,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export function AddressesView() {
  const { user, refreshUser, ensureFullProfile } = useAuth();
  const { success, error: toastError } = useToast();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  // Pincode auto-fill state
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeSuccess, setPincodeSuccess] = useState(false);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/addresses", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAddresses(data.addresses || []);
      }
    } catch (err) {
      console.error("Fetch addresses error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.addresses === undefined) {
        ensureFullProfile();
      }
      fetchAddresses();
    }
  }, [user, ensureFullProfile]);

  // Handle Pincode Auto-Fill (400ms debounced, 6 digits only)
  const pincodeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPostalCode(val);
    setPincodeSuccess(false);

    if (pincodeTimerRef.current) {
      clearTimeout(pincodeTimerRef.current);
      pincodeTimerRef.current = null;
    }

    if (val.length === 6) {
      pincodeTimerRef.current = setTimeout(async () => {
        setPincodeLoading(true);
        try {
          const res = await fetch(`/api/pincode/${val}`);
          if (res.ok) {
            const data = await res.json();
            if (data.city) setCity(data.city);
            if (data.state) setState(data.state);
            setPincodeSuccess(true);
          }
        } catch (err) {
          console.warn("Pincode lookup error:", err);
        } finally {
          setPincodeLoading(false);
        }
      }, 400);
    }
  };

  // Open Modal for Add
  const handleOpenAdd = () => {
    setEditingAddressId(null);
    setFullName(user?.name || "");
    setPhone(user?.phone ? user.phone.replace(/\D/g, "").slice(-10) : "");
    setStreet("");
    setPostalCode("");
    setCity("");
    setState("");
    setIsDefault(addresses.length === 0);
    setPincodeSuccess(false);
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (addr: Address) => {
    setEditingAddressId(addr.id);
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setStreet(addr.street);
    setPostalCode(addr.postalCode);
    setCity(addr.city);
    setState(addr.state);
    setIsDefault(addr.isDefault);
    setPincodeSuccess(true);
    setIsModalOpen(true);
  };

  // Save Address (Create or Update)
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (!fullName.trim() || cleanPhone.length !== 10 || !street.trim() || postalCode.length !== 6 || !city.trim() || !state.trim()) {
      toastError("Please complete all address fields with valid 10-digit mobile and 6-digit PIN code.");
      return;
    }

    try {
      setSaving(true);
      const method = editingAddressId ? "PUT" : "POST";
      const payload = {
        ...(editingAddressId && { id: editingAddressId }),
        fullName: fullName.trim(),
        phone: cleanPhone,
        street: street.trim(),
        postalCode: postalCode.trim(),
        city: city.trim(),
        state: state.trim(),
        isDefault,
      };

      const res = await fetch("/api/addresses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && (data.success || data.address)) {
        success(editingAddressId ? "Address updated successfully!" : "New address saved!");
        setIsModalOpen(false);
        fetchAddresses();
        refreshUser();
      } else {
        toastError(data.error || "Failed to save address.");
      }
    } catch (err) {
      toastError("Error saving address.");
    } finally {
      setSaving(false);
    }
  };

  // Set Address as Default
  const handleSetDefault = async (id: string) => {
    try {
      const res = await fetch("/api/addresses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isDefault: true }),
      });
      if (res.ok) {
        success("Default address updated!");
        fetchAddresses();
        refreshUser();
      } else {
        toastError("Failed to update default address.");
      }
    } catch (err) {
      toastError("Error updating default address.");
    }
  };

  // Delete Address
  const handleDeleteAddress = async (id: string) => {
    if (!confirm("Are you sure you want to remove this delivery address?")) return;
    try {
      const res = await fetch(`/api/addresses?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        success("Address removed.");
        fetchAddresses();
        refreshUser();
      } else {
        toastError("Failed to delete address.");
      }
    } catch (err) {
      toastError("Error removing address.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gold/20 pb-4">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
            <MapPin className="h-6 w-6 text-gold-dark" />
            Saved Delivery Addresses
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Manage primary and alternate shipping addresses for swift 1-click checkout.
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 self-start sm:self-auto bg-moss hover:bg-gold hover:text-ink text-xs font-bold uppercase tracking-wider shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Address</span>
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-gold/20 bg-white p-6 shadow-soft animate-pulse space-y-3"
            >
              <div className="h-4 bg-gold-surface rounded w-1/3" />
              <div className="h-10 bg-gold-surface/60 rounded" />
              <div className="h-8 bg-gold-surface rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : addresses.length === 0 ? (
        /* Empty State */
        <div className="rounded-3xl border border-gold/25 bg-white p-12 text-center shadow-soft space-y-4 max-w-lg mx-auto">
          <div className="mx-auto h-16 w-16 rounded-full bg-gold-surface/60 border border-gold/30 flex items-center justify-center text-moss">
            <MapPin className="h-8 w-8 text-gold-dark" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-heading text-lg font-bold text-ink">
              No Addresses Saved
            </h3>
            <p className="text-xs text-muted">
              You haven&apos;t saved any shipping addresses yet. Add your home or office address for seamless checkout.
            </p>
          </div>
          <Button
            onClick={handleOpenAdd}
            className="h-10 px-6 text-xs font-bold uppercase tracking-wider bg-moss hover:bg-gold hover:text-ink shadow-sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Address
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`rounded-2xl border bg-white p-5 sm:p-6 shadow-soft flex flex-col justify-between space-y-4 transition-all duration-300 ${
                addr.isDefault
                  ? "border-moss ring-1 ring-moss/30 bg-[#FAF8F5]/50"
                  : "border-gold/25 hover:border-gold"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-sm font-bold text-ink">
                    {addr.fullName}
                  </span>
                  {addr.isDefault ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-moss text-gold-light">
                      <Star className="h-3 w-3 fill-gold text-gold" />
                      Default
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-[11px] font-semibold text-moss hover:text-gold-dark hover:underline transition-colors"
                    >
                      Set as Default
                    </button>
                  )}
                </div>

                <p className="text-xs text-muted leading-relaxed">
                  {addr.street}
                </p>
                <p className="text-xs text-muted font-medium">
                  {addr.city}, {addr.state} - {addr.postalCode}
                </p>
                <p className="text-xs font-semibold text-ink flex items-center gap-1.5 pt-1">
                  <Phone className="h-3 w-3 text-gold-dark" />
                  <span>+91 {addr.phone}</span>
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gold/15">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(addr)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gold/30 bg-white text-xs font-bold text-ink hover:bg-gold-surface transition-colors"
                >
                  <Edit2 className="h-3 w-3 text-gold-dark" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-white text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: ADD / EDIT ADDRESS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-7 shadow-2xl border border-gold/30 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gold/20 pb-3">
              <h3 className="font-heading text-base sm:text-lg font-bold text-ink">
                {editingAddressId ? "Edit Delivery Address" : "Add New Delivery Address"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-ink text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Iyer"
                    className="w-full rounded-xl border border-gold/30 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-gold/30 bg-[#FAF8F5] pl-11 pr-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* PIN Code with Auto-fill */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-muted">
                    6-Digit PIN Code * (Auto-fills City & State)
                  </label>
                  {pincodeLoading && (
                    <span className="text-[10px] text-moss flex items-center gap-1 font-semibold">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Checking PIN...
                    </span>
                  )}
                  {pincodeSuccess && (
                    <span className="text-[10px] text-emerald-700 flex items-center gap-1 font-bold">
                      <CheckCircle2 className="h-3 w-3" />
                      Auto-filled
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={postalCode}
                  onChange={handlePincodeChange}
                  placeholder="e.g. 560001"
                  className="w-full rounded-xl border border-gold/30 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted block mb-1">
                  Flat, House No., Building, Street Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g. #402, Lotus Orchid, 8th Main, Indiranagar"
                  className="w-full rounded-xl border border-gold/30 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">
                    City / District *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full rounded-xl border border-gold/30 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Karnataka"
                    className="w-full rounded-xl border border-gold/30 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="addr-default"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded border-gold/40 text-moss focus:ring-moss"
                />
                <label htmlFor="addr-default" className="text-xs font-semibold text-ink cursor-pointer">
                  Set as default shipping address
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gold/20">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saving}
                  className="bg-moss hover:bg-gold hover:text-ink text-gold-light"
                >
                  {saving ? "Saving..." : editingAddressId ? "Update Address" : "Save Address"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

